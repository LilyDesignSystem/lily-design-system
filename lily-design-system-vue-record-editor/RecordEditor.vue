<script setup lang="ts" generic="K extends string">
// RecordEditor — the form body of a record editor: the fields of one record, a local draft, and a confirmation
// that returns only what changed. It never reads or writes a data source.
//
// Props:
//   draft — RecordDraft<K>, REQUIRED. From createRecordDraft(fields, values), made by the caller when the editor
//     opens. Pass a new draft to start again; a refresh of the caller's data must not make a new one.
//   label — string, REQUIRED. Accessible name of the <form>.
//   confirmLabel, cancelLabel — string. The two buttons' text; REQUIRED unless the `actions` slot is given
//     or the editor is `readOnly`.
//   requiredText, optionalText — string. Put after the label of each field with `required: true`, or of every other field
//     when given, in your words ("(required)", "(optional)").
//   errorPrefix — string. Put before each error, in its own span.
//   readOnly — boolean, default false. Every value as text, with no actions.
//   sections — RecordEditorSection<K>[]. Groups the fields under legends; every field once, in the draft's order.
//   busy — boolean, default false. While true the form ignores confirm and cancel, keeps focus where it is (the
//     buttons are aria-disabled, not disabled), and sets aria-busy.
//
// Events:
//   confirm — ({ kind: "done"; patch; base; intent? }). After a valid confirmation. An unchanged edit has an empty patch:
//     stage nothing.
//   invalid — ({ kind: "invalid"; first; errors; fieldIds; intent? }). After an invalid one; focus is already on the
//     first invalid control, or on your error summary.
//   confirmWith — (result) => outcome | Promise<outcome>. Called after the confirm event; gives what became of the
//     confirmation, { saved?, errors?, formErrors? }. Until a promise settles the editor is busy, and `pending` says so
//     (v-model:pending). Nothing returned, nothing assumed.
//   cancel — (). After Cancel; the draft is back to its opening values.
//
// Slots:
//   custom — scoped, RecordEditorCustomField<K>. Draws `custom` and `list` fields (tags, an outline).
//   adjacent — scoped, RecordEditorCustomField<K>. Drawn after each field's control (a Today button).
//   counter — scoped, RecordEditorCounter<K>. Draws the count of a field with `characterCount`, which requires it.
//   error-summary — scoped, { errors, formErrors }. Your error summary, focused instead of the first field.
//   actions — scoped, RecordEditorActions. Replaces the two default buttons; confirm(intent) names a secondary one.
//   default — content after the fields, before the actions.
//   Attributes (class, id, data-*) fall through onto the <form>.
//
// Exposed: focusField(key), focusFirst(), fieldId(key), reject(errors, formErrors?).
//
// Keyboard: Enter in a text field confirms (native form submission); Tab moves through the fields. The form handles
// no Escape: a nested widget handles its own first, and the surrounding dialog owns closing.
//
// Accessibility: each control has a <label for>, its hint and error linked with aria-describedby, and aria-invalid
// when in error. Errors are not live regions: an invalid confirmation moves focus to the first invalid control,
// which reads its error once.

import { computed, nextTick, ref, shallowRef, useId, useSlots, watchEffect } from "vue";
import {
    isPromise,
    settleOutcome,
    type RecordDraft,
    type RecordDraftResult,
    type RecordDraftSnapshot,
    type RecordEditorActions,
    type RecordEditorConfirmHandler,
    type RecordEditorDone,
    type RecordEditorErrorSummary,
    type RecordEditorInvalid,
    type RecordEditorOutcome,
    type RecordEditorSection,
} from "./record-draft";
import RecordEditorFields from "./RecordEditorFields.vue";
import type { RecordEditorFieldSlots } from "./record-editor-view";

const props = withDefaults(
    defineProps<{
        draft: RecordDraft<K>;
        label: string;
        confirmLabel?: string;
        cancelLabel?: string;
        busy?: boolean;
        confirmWith?: RecordEditorConfirmHandler<K>;
        errorPrefix?: string;
        requiredText?: string;
        optionalText?: string;
        readOnly?: boolean;
        sections?: readonly RecordEditorSection<K>[];
    }>(),
    {
        confirmLabel: undefined,
        cancelLabel: undefined,
        busy: false,
        confirmWith: undefined,
        errorPrefix: undefined,
        requiredText: undefined,
        optionalText: undefined,
        readOnly: false,
        sections: undefined,
    },
);

// True while a promise confirmWith returned has not settled; read it only, with v-model:pending.
const pending = defineModel<boolean>("pending", { default: false });

const emit = defineEmits<{
    confirm: [result: RecordEditorDone<K>];
    invalid: [result: RecordEditorInvalid<K>];
    cancel: [];
}>();

defineSlots<
    RecordEditorFieldSlots<K> & {
        "error-summary"?(props: RecordEditorErrorSummary<K>): unknown;
        actions?(props: RecordEditorActions): unknown;
        default?(): unknown;
    }
>();

const slots = useSlots();
const uid = useId();
const form = ref<HTMLFormElement>();
const inner = ref<{
    focusField(key: K): Promise<void>;
    focusFirst(): void;
    fieldId(key: K): string;
    badInput(): K[];
    openErrors(): void;
}>();

watchEffect(() => {
    if (
        !props.readOnly &&
        !slots.actions &&
        (props.confirmLabel === undefined || props.cancelLabel === undefined)
    )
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

const fieldId = (key: K) => inner.value?.fieldId(key) ?? `${uid}-${key}`;
// The errors for the summary, in field order.
const errors = computed(() =>
    props.draft.fields.flatMap(({ key, label }) => {
        const message = snap.value.errors[key];
        return message ? [{ key, label, message, id: fieldId(key) }] : [];
    }),
);

const focusField = async (key: K) => inner.value?.focusField(key);
const focusFirst = () => inner.value?.focusFirst();

// After errors appear and are drawn: the summary when there is one (the consumer's, or an error of the form as a
// whole), else the first invalid field.
async function focusErrors(first: K | undefined) {
    // Asked for before the wait, so focus moves as soon as the errors are drawn, not a render later.
    if (first !== undefined && !slots["error-summary"] && props.draft.formErrors.length === 0)
        void focusField(first);
    await nextTick();
    inner.value?.openErrors();
    form.value?.querySelector<HTMLElement>(".record-editor-error-summary")?.focus();
}

/** Shows a refused write's errors (draft.reject), the form's own above the fields, and focuses them. */
function reject(
    errors: Partial<Record<K, string>>,
    formErrors?: string | readonly string[],
): K | undefined {
    const first = props.draft.reject(errors, formErrors);
    if (first !== undefined || props.draft.formErrors.length > 0) void focusErrors(first);
    return first;
}

defineExpose({ focusField, focusFirst, fieldId, reject });

// The draft whose confirmation has not settled. Only that one is busy: a new draft in its place is not held up.
const waiting = shallowRef<RecordDraft<K>>();
const working = computed(() => props.busy || waiting.value === props.draft);
watchEffect(() => {
    pending.value = waiting.value === props.draft;
});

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

function confirm(given?: unknown) {
    if (props.readOnly || working.value) return;
    // From a submit or a click, confirm receives the event: that is no intent.
    const intent = typeof given === "string" ? { intent: given } : {};
    const result: RecordDraftResult<K> = props.draft.confirm({ badInput: inner.value?.badInput() });
    if (result.kind === "invalid") {
        void focusErrors(result.first);
        const fieldIds = Object.fromEntries(
            Object.keys(result.errors).map((key) => [key, fieldId(key as K)]),
        ) as Partial<Record<K, string>>;
        emit("invalid", { ...result, fieldIds, ...intent });
    } else {
        const done = { ...result, ...intent };
        emit("confirm", done);
        const outcome = props.confirmWith?.(done);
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
</script>

<!-- RecordEditor.vue -->
<template>
    <form
        ref="form"
        class="record-editor"
        :aria-label="label"
        :aria-busy="working ? 'true' : undefined"
        :data-read-only="readOnly ? '' : undefined"
        novalidate
        @submit.prevent="confirm"
    >
        <div
            v-if="
                !readOnly &&
                (snap.formErrors.length > 0 || ($slots['error-summary'] && errors.length > 0))
            "
            class="record-editor-error-summary"
            tabindex="-1"
        >
            <slot
                v-if="$slots['error-summary']"
                name="error-summary"
                :errors="errors"
                :form-errors="snap.formErrors"
            />
            <template v-else>
                <p
                    v-for="(message, index) in snap.formErrors"
                    :key="index"
                    class="field-error record-editor-error"
                >
                    <template v-if="errorPrefix"
                        ><span class="field-error-prefix record-editor-error-prefix">{{
                            errorPrefix
                        }}</span
                        >{{ " " }}</template
                    >{{ message }}
                </p>
            </template>
        </div>
        <RecordEditorFields
            ref="inner"
            :id-prefix="uid"
            :draft="draft"
            :error-prefix="errorPrefix"
            :required-text="requiredText"
            :optional-text="optionalText"
            :read-only="readOnly"
            :sections="sections"
        >
            <template
                v-if="$slots.custom"
                #custom="bound"
                ><slot
                    name="custom"
                    v-bind="bound"
            /></template>
            <template
                v-if="$slots.adjacent"
                #adjacent="bound"
                ><slot
                    name="adjacent"
                    v-bind="bound"
            /></template>
            <template
                v-if="$slots.counter"
                #counter="bound"
                ><slot
                    name="counter"
                    v-bind="bound"
            /></template>
            <slot />
        </RecordEditorFields>
        <!-- A read-only editor has no actions: the surrounding dialog's close button closes it. -->
        <slot
            v-if="!readOnly && $slots.actions"
            name="actions"
            :busy="working"
            :confirm="confirm"
            :cancel="cancel"
        />
        <div
            v-else-if="!readOnly"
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
