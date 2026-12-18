<script setup lang="ts" generic="K extends string">
// RecordEditor — the form body of a record editor: the fields of one record, a local draft, and a confirmation
// that returns only what changed. It never reads or writes a data source.
//
// Props:
//   draft — RecordDraft<K>, REQUIRED. From createRecordDraft(fields, values), made by the caller when the editor
//     opens. Pass a new draft to start again; a refresh of the caller's data must not make a new one.
//   label — string, REQUIRED. Accessible name of the <form>.
//   confirmLabel, cancelLabel — string. The two buttons' text; REQUIRED unless the `actions` slot is given.
//   busy — boolean, default false. While true the form ignores confirm and cancel, keeps focus where it is (the
//     buttons are aria-disabled, not disabled), and sets aria-busy.
//
// Events:
//   confirm — ({ kind: "done"; patch; base }). After a valid confirmation. An unchanged edit has an empty patch:
//     stage nothing.
//   invalid — ({ kind: "invalid"; first; errors }). After an invalid one; focus is already on the first invalid
//     control.
//   confirmWith — (result) => outcome | Promise<outcome>. Called after the confirm event; gives what became of the
//     confirmation, { saved?, errors?, formErrors? }. Until a promise settles the editor is busy, and `pending` says so
//     (v-model:pending). Nothing returned, nothing assumed.
//   cancel — (). After Cancel; the draft is back to its opening values.
//
// Slots:
//   custom — scoped, RecordEditorCustomField<K>. Draws `custom` and `list` fields (tags, an outline).
//   actions — scoped, RecordEditorActions. Replaces the two default buttons.
//   default — content after the fields, before the actions.
//   Attributes (class, id, data-*) fall through onto the <form>.
//
// Exposed: focusField(key), focusFirst(), reject(errors, formErrors?).
//
// Keyboard: Enter in a text field confirms (native form submission); Tab moves through the fields. The form handles
// no Escape: a nested widget handles its own first, and the surrounding dialog owns closing.
//
// Accessibility: each control has a <label for>, its hint and error linked with aria-describedby, and aria-invalid
// when in error. Errors are not live regions: an invalid confirmation moves focus to the first invalid control,
// which reads its error once.

import { computed, nextTick, ref, shallowRef, useId, useSlots, watch, watchEffect } from "vue";
import {
    controlOf,
    unreadInput,
    clearUnread,
    isPromise,
    settleOutcome,
    itemsOf,
    chosenOptions,
    valueOf,
    valueText,
    isInputKind,
    type RecordDraft,
    type RecordDraftResult,
    type RecordDraftSnapshot,
    type RecordEditorActions,
    type RecordEditorConfirmHandler,
    type RecordEditorOutcome,
    type RecordEditorCustomField,
    type RecordField,
} from "./record-draft";

const props = withDefaults(
    defineProps<{
        draft: RecordDraft<K>;
        label: string;
        confirmLabel?: string;
        cancelLabel?: string;
        busy?: boolean;
        confirmWith?: RecordEditorConfirmHandler<K>;
    }>(),
    { confirmLabel: undefined, cancelLabel: undefined, busy: false, confirmWith: undefined },
);

// True while a promise confirmWith returned has not settled; read it only, with v-model:pending.
const pending = defineModel<boolean>("pending", { default: false });

const emit = defineEmits<{
    confirm: [result: Extract<RecordDraftResult<K>, { kind: "done" }>];
    invalid: [result: Extract<RecordDraftResult<K>, { kind: "invalid" }>];
    cancel: [];
}>();

defineSlots<{
    custom?(props: RecordEditorCustomField<K>): unknown;
    actions?(props: RecordEditorActions): unknown;
    default?(): unknown;
}>();

const slots = useSlots();
const uid = useId();
const form = ref<HTMLFormElement>();

// A field drawn by the consumer needs the slot that draws it; rendering nothing would hide the field.
watchEffect(() => {
    const undrawn = props.draft.fields.find(
        (field) => (field.kind === "custom" || field.kind === "list") && !slots.custom,
    );
    const group = props.draft.fields.find((field) => field.kind === "group");
    if (group)
        throw new Error(
            `RecordEditor: field "${group.key}" is a group, which only the Svelte, React and Solid editors draw so far`,
        );
    if (undrawn)
        throw new Error(
            `RecordEditor: field "${undrawn.key}" is ${undrawn.kind} and no custom slot draws it`,
        );
    if (!slots.actions && (props.confirmLabel === undefined || props.cancelLabel === undefined))
        throw new Error(
            "RecordEditor: confirmLabel and cancelLabel are required without an actions slot",
        );
});

// The draft is an external store: follow its snapshot, so the form shows draft.change() from anywhere and a new
// draft prop starts over.
const snap = shallowRef<RecordDraftSnapshot<K>>(props.draft.snapshot());
watchEffect((onCleanup) => {
    const draft = props.draft;
    snap.value = draft.snapshot();
    onCleanup(
        draft.subscribe(() => {
            snap.value = draft.snapshot();
        }),
    );
});

// The fields to draw: visibleWhen hides the rest, and the draft neither validates nor patches those.
const shown = computed(() =>
    props.draft.fields.filter((field) => !snap.value.hidden.includes(field.key)),
);

const idOf = (key: string) => `${uid}-${key}`;
const describedBy = (field: RecordField<K>) =>
    [
        field.hint ? `${idOf(field.key)}-hint` : "",
        snap.value.errors[field.key] ? `${idOf(field.key)}-error` : "",
    ]
        .filter(Boolean)
        .join(" ") || undefined;
const listed = (field: RecordField<K>, value: string) =>
    value === "" || (field.options ?? []).some((option) => option.value === value);

/** Moves focus to a field's control (the first of several), after the next render. */
async function focusField(key: K) {
    await nextTick();
    controlOf(form.value, key, idOf(key))?.focus();
}

/** Moves focus to the first field that is not fixed, as after "Add and start another". */
function focusFirst() {
    const first = props.draft.fields.find(
        (field) =>
            field.kind !== "fixed" && !field.readOnly && !props.draft.hidden.includes(field.key),
    );
    if (first) void focusField(first.key);
}

// After errors appear: an error of the form as a whole, else the first invalid field.
async function focusErrors(first: K | undefined) {
    if (props.draft.formErrors.length === 0) {
        if (first !== undefined) await focusField(first);
        return;
    }
    await nextTick();
    form.value?.querySelector<HTMLElement>(".record-editor-error-summary")?.focus();
}

/** Shows a refused write's errors (draft.reject), the form's own above the fields, and focuses them. */
function reject(
    errors: Partial<Record<K, string>>,
    formErrors?: string | readonly string[],
): K | undefined {
    const first = props.draft.reject(errors, formErrors);
    void focusErrors(first);
    return first;
}

defineExpose({ focusField, focusFirst, reject });

// The draft whose confirmation has not settled. Only that one is busy: a new draft in its place is not held up.
const waiting = shallowRef<RecordDraft<K>>();
const working = computed(() => props.busy || waiting.value === props.draft);
watchEffect(() => {
    pending.value = waiting.value === props.draft;
});

// After a cancel, a reset or a new draft, text the browser could not read (half a number) goes too.
watch(
    () => snap.value.start,
    () => clearUnread(form.value, props.draft, idOf),
    { flush: "post" },
);

// The outcome goes to the draft that was confirmed, even if another has replaced it since.
function settle(confirmed: RecordDraft<K>, outcome: RecordEditorOutcome<K> | void) {
    const refused = settleOutcome(confirmed, outcome);
    if (refused && confirmed === props.draft) void focusErrors(refused.first);
}

async function wait(confirmed: RecordDraft<K>, promise: Promise<RecordEditorOutcome<K> | void>) {
    waiting.value = confirmed;
    try {
        settle(confirmed, await promise);
    } finally {
        if (waiting.value === confirmed) waiting.value = undefined;
    }
}

function confirm() {
    if (working.value) return;
    const badInput = unreadInput(form.value, props.draft, idOf);
    const result = props.draft.confirm({ badInput });
    if (result.kind === "invalid") {
        void focusErrors(result.first);
        emit("invalid", result);
    } else {
        emit("confirm", result);
        const outcome = props.confirmWith?.(result);
        // Not awaited: a rejection stays unhandled here, so it reaches the page's own error reporting.
        if (isPromise(outcome)) void wait(props.draft, outcome);
        else settle(props.draft, outcome);
    }
}

function cancel() {
    if (working.value) return;
    props.draft.cancel();
    emit("cancel");
}

function toggle(field: RecordField<K>, item: string, checked: boolean) {
    const items = new Set(itemsOf(snap.value.draft[field.key]));
    if (checked) items.add(item);
    else items.delete(item);
    // Keep the options' order, so the value is stable whatever order the boxes were ticked in.
    const order = (field.options ?? []).map((option) => option.value);
    props.draft.change(
        field.key,
        valueOf([...items].sort((a, b) => order.indexOf(a) - order.indexOf(b))),
    );
}

// One object, so the slot's props keep their exact names (describedBy) whatever the template compiler does.
const customField = (field: RecordField<K>): RecordEditorCustomField<K> => ({
    field,
    value: snap.value.draft[field.key],
    change: (next: string) => props.draft.change(field.key, next),
    id: idOf(field.key),
    describedBy: describedBy(field),
    invalid: Boolean(snap.value.errors[field.key]),
    error: snap.value.errors[field.key],
    label: field.label,
    hint: field.hint,
    hintId: `${idOf(field.key)}-hint`,
    errorId: `${idOf(field.key)}-error`,
    errorPrefix: undefined,
    readOnly: Boolean(field.readOnly),
});

const valueOfEvent = (event: Event) =>
    (event.target as HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement).value;
</script>

<!-- RecordEditor.vue -->
<template>
    <form
        ref="form"
        class="record-editor"
        :aria-label="label"
        :aria-busy="working ? 'true' : undefined"
        novalidate
        @submit.prevent="confirm"
    >
        <div
            v-if="snap.formErrors.length > 0"
            class="record-editor-error-summary"
            tabindex="-1"
        >
            <p
                v-for="(message, index) in snap.formErrors"
                :key="index"
                class="field-error record-editor-error"
            >
                {{ message }}
            </p>
        </div>
        <div class="record-editor-fields">
            <template
                v-for="field in shown"
                :key="field.key"
            >
                <!-- This person may see the value but not change it: text, with no control. -->
                <div
                    v-if="field.readOnly"
                    class="field record-editor-field"
                    :data-key="field.key"
                    :data-kind="field.kind"
                    data-read-only=""
                >
                    <slot
                        v-if="field.kind === 'custom' || field.kind === 'list'"
                        name="custom"
                        v-bind="customField(field)"
                    />
                    <template v-else>
                        <span
                            class="field-label record-editor-label"
                            :id="`${idOf(field.key)}-label`"
                            >{{ field.label }}</span
                        >
                        <ul
                            v-if="field.kind === 'set'"
                            class="record-editor-value"
                            :id="idOf(field.key)"
                            :aria-labelledby="`${idOf(field.key)}-label`"
                        >
                            <li
                                v-for="option in chosenOptions(field, snap.draft[field.key])"
                                :key="option.value"
                                :lang="option.lang"
                            >
                                {{ option.label }}
                            </li>
                        </ul>
                        <span
                            v-else
                            class="record-editor-value"
                            :id="idOf(field.key)"
                            :aria-labelledby="`${idOf(field.key)}-label ${idOf(field.key)}`"
                            >{{ valueText(field, snap.draft[field.key]) }}</span
                        >
                        <p
                            v-if="field.hint"
                            class="field-description record-editor-hint"
                            :id="`${idOf(field.key)}-hint`"
                        >
                            {{ field.hint }}
                        </p>
                    </template>
                </div>
                <fieldset
                    v-else-if="field.kind === 'set'"
                    class="field record-editor-field"
                    :data-key="field.key"
                    :data-kind="field.kind"
                    :data-invalid="snap.errors[field.key] ? '' : undefined"
                    :aria-describedby="describedBy(field)"
                >
                    <legend class="field-label record-editor-label">{{ field.label }}</legend>
                    <p
                        v-if="field.hint"
                        class="field-description record-editor-hint"
                        :id="`${idOf(field.key)}-hint`"
                    >
                        {{ field.hint }}
                    </p>
                    <p
                        v-if="snap.errors[field.key]"
                        class="field-error record-editor-error"
                        :id="`${idOf(field.key)}-error`"
                    >
                        {{ snap.errors[field.key] }}
                    </p>
                    <label
                        v-for="(option, index) in field.options ?? []"
                        :key="option.value"
                        class="record-editor-option"
                    >
                        <input
                            type="checkbox"
                            :id="index === 0 ? idOf(field.key) : undefined"
                            :value="option.value"
                            :checked="itemsOf(snap.draft[field.key]).includes(option.value)"
                            :disabled="option.disabled"
                            @change="
                                toggle(
                                    field,
                                    option.value,
                                    ($event.target as HTMLInputElement).checked,
                                )
                            "
                        />
                        {{ option.label }}
                    </label>
                </fieldset>
                <div
                    v-else
                    class="field record-editor-field"
                    :data-key="field.key"
                    :data-kind="field.kind"
                    :data-invalid="snap.errors[field.key] ? '' : undefined"
                >
                    <template v-if="field.kind === 'fixed'">
                        <span
                            class="field-label record-editor-label"
                            :id="`${idOf(field.key)}-label`"
                            >{{ field.label }}</span
                        >
                        <span
                            class="record-editor-fixed"
                            :id="idOf(field.key)"
                            :aria-labelledby="`${idOf(field.key)}-label ${idOf(field.key)}`"
                            >{{ snap.draft[field.key] }}</span
                        >
                        <p
                            v-if="field.hint"
                            class="field-description record-editor-hint"
                            :id="`${idOf(field.key)}-hint`"
                        >
                            {{ field.hint }}
                        </p>
                    </template>
                    <template v-else>
                        <label
                            v-if="field.kind === 'checkbox'"
                            class="record-editor-option"
                        >
                            <input
                                type="checkbox"
                                :id="idOf(field.key)"
                                :checked="snap.draft[field.key] === 'true'"
                                :aria-describedby="describedBy(field)"
                                :aria-invalid="snap.errors[field.key] ? 'true' : undefined"
                                v-bind="field.attributes"
                                @change="
                                    draft.change(
                                        field.key,
                                        ($event.target as HTMLInputElement).checked ? 'true' : '',
                                    )
                                "
                            />
                            {{ field.label }}
                        </label>
                        <label
                            v-else
                            class="field-label record-editor-label"
                            :for="idOf(field.key)"
                            >{{ field.label }}</label
                        >
                        <p
                            v-if="field.hint"
                            class="field-description record-editor-hint"
                            :id="`${idOf(field.key)}-hint`"
                        >
                            {{ field.hint }}
                        </p>
                        <p
                            v-if="snap.errors[field.key]"
                            class="field-error record-editor-error"
                            :id="`${idOf(field.key)}-error`"
                        >
                            {{ snap.errors[field.key] }}
                        </p>
                        <input
                            v-if="isInputKind(field.kind)"
                            class="record-editor-input"
                            :type="field.kind"
                            :step="field.kind === 'number' ? 'any' : undefined"
                            :id="idOf(field.key)"
                            :value="snap.draft[field.key]"
                            :aria-describedby="describedBy(field)"
                            :aria-invalid="snap.errors[field.key] ? 'true' : undefined"
                            v-bind="field.attributes"
                            @input="draft.change(field.key, valueOfEvent($event))"
                        />
                        <textarea
                            v-else-if="field.kind === 'paragraph'"
                            class="record-editor-textarea"
                            :id="idOf(field.key)"
                            :value="snap.draft[field.key]"
                            :aria-describedby="describedBy(field)"
                            :aria-invalid="snap.errors[field.key] ? 'true' : undefined"
                            v-bind="field.attributes"
                            @input="draft.change(field.key, valueOfEvent($event))"
                        ></textarea>
                        <select
                            v-else-if="field.kind === 'choice'"
                            class="record-editor-select"
                            :id="idOf(field.key)"
                            :value="snap.draft[field.key]"
                            :aria-describedby="describedBy(field)"
                            :aria-invalid="snap.errors[field.key] ? 'true' : undefined"
                            v-bind="field.attributes"
                            @change="draft.change(field.key, valueOfEvent($event))"
                        >
                            <option
                                v-if="!listed(field, snap.draft[field.key])"
                                :value="snap.draft[field.key]"
                                data-unlisted=""
                            >
                                {{
                                    field.unlistedLabel?.(snap.draft[field.key]) ??
                                    snap.draft[field.key]
                                }}
                            </option>
                            <option
                                v-for="option in field.options ?? []"
                                :key="option.value"
                                :value="option.value"
                                :disabled="option.disabled"
                            >
                                {{ option.label }}
                            </option>
                        </select>
                        <template v-else>
                            <!-- Keyed, so starting over clears what the field holds but its value does not. -->
                            <template
                                v-for="start in [snap.start]"
                                :key="start"
                            >
                                <slot
                                    name="custom"
                                    v-bind="customField(field)"
                                />
                            </template>
                        </template>
                    </template>
                </div>
            </template>
            <slot />
        </div>
        <slot
            v-if="$slots.actions"
            name="actions"
            :busy="working"
            :confirm="confirm"
            :cancel="cancel"
        />
        <div
            v-else
            class="record-editor-actions"
        >
            <button
                class="record-editor-confirm"
                type="submit"
                :aria-disabled="working ? 'true' : undefined"
            >
                {{ confirmLabel }}
            </button>
            <button
                class="record-editor-cancel"
                type="button"
                :aria-disabled="working ? 'true' : undefined"
                @click="cancel"
            >
                {{ cancelLabel }}
            </button>
        </div>
    </form>
</template>
