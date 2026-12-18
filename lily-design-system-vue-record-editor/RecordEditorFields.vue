<script setup lang="ts" generic="K extends string">
// RecordEditorFields — a record draft's fields with no <form>, buttons or error summary, for a form the consumer already
// has (tasks.md P86-T6). RecordEditor draws its own fields with it, so the two never differ.
//
// Props:
//   draft — RecordDraft<K>, REQUIRED. From createRecordDraft. Several RecordEditorFields may share one draft: each shows
//     the same values and errors.
//   fields — readonly K[]. Only these fields of the draft, in the draft's order (one step or column of a form). Default:
//     all. A field that no RecordEditorFields draws is still validated: its error would be seen by nobody.
//   errorPrefix, requiredText, optionalText, readOnly, sections — as on RecordEditor.
//   idPrefix — string. The start of every control's id, `{idPrefix}-{key}`. Default: unique to this instance.
//   Attributes (class, data-*) fall through onto the root <div class="record-editor-fields">.
//
// Slots:
//   custom, adjacent, counter — as on RecordEditor.
//   default — content after the fields.
//
// Exposed:
//   confirm() — validates the draft, shows the errors, focuses the first, and returns the draft's result. Call it from
//     the form's submit handler. With several on one draft, pass every one's badInput() to draft.confirm instead.
//   badInput() — the fields here holding text their value does not have (a date half typed), for draft.confirm({ badInput }).
//   reject(errors, formErrors?) — shows a refused write's errors and focuses the first.
// An error of the form as a whole (draft.formErrors, or the result's) is the consumer's to show: it has no field here.
//   openErrors() — opens each closed section with an error, once drawn (after a nextTick()). focusField(key), focusFirst(),
//     fieldId(key).
//
// The controls have no `name`, so a native submission does not carry them: the patch comes from the draft.

import { computed, nextTick, ref, shallowRef, useId, useSlots, watch, watchEffect } from "vue";
import {
    checkSections,
    clearUnread,
    fieldMark,
    controlOf,
    unreadInput,
    type RecordDraft,
    type RecordDraftResult,
    type RecordDraftSnapshot,
    type RecordEditorCounter,
    type RecordEditorSection,
    type RecordField,
} from "./record-draft";
import { measureText } from "./text-length";
import RecordEditorRows from "./RecordEditorRows.vue";
import type { RecordEditorFieldSlots, RecordEditorView } from "./record-editor-view";

const props = withDefaults(
    defineProps<{
        draft: RecordDraft<K>;
        fields?: readonly K[];
        errorPrefix?: string;
        requiredText?: string;
        optionalText?: string;
        readOnly?: boolean;
        sections?: readonly RecordEditorSection<K>[];
        idPrefix?: string;
    }>(),
    {
        fields: undefined,
        errorPrefix: undefined,
        requiredText: undefined,
        optionalText: undefined,
        readOnly: false,
        sections: undefined,
        idPrefix: undefined,
    },
);
defineSlots<RecordEditorFieldSlots<K> & { default?(): unknown }>();
const slots = useSlots();
const uid = useId();
const root = ref<HTMLElement>();

// A field drawn by the consumer needs the slot that draws it; rendering nothing would hide the field.
const drawn = (field: RecordField<K>) => field.kind === "custom" || field.kind === "list";
watchEffect(() => {
    const { draft, fields, sections } = props;
    const unknown = fields?.find((key) => !draft.fields.some((field) => field.key === key));
    if (unknown !== undefined)
        throw new Error(`RecordEditor: fields names "${unknown}", which is not a field`);
    const part = draft.fields.find((field) => field.partOf && fields?.includes(field.key));
    if (part)
        throw new Error(
            `RecordEditor: fields names "${part.key}", a part of "${part.partOf}"; name the group`,
        );
    const here = draft.fields.filter(
        (field) => !fields || fields.includes(field.partOf ?? field.key),
    );
    if (sections)
        checkSections(
            here.filter((field) => field.partOf === undefined),
            sections,
        );
    const undrawn = here.find((field) => drawn(field) && !slots.custom);
    if (undrawn)
        throw new Error(
            `RecordEditor: field "${undrawn.key}" is ${undrawn.kind} and no custom slot draws it`,
        );
    const uncounted = props.readOnly
        ? undefined
        : here.find((field) => field.characterCount && !field.readOnly && !slots.counter);
    if (uncounted)
        throw new Error(
            `RecordEditor: field "${uncounted.key}" has characterCount and no counter slot draws it`,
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

// This instance's fields, whether or not visibleWhen shows them now. Followed through the snapshot: draft.relabel gives
// the same draft new fields.
const own = computed(() => {
    void snap.value;
    const { draft, fields } = props;
    return fields
        ? draft.fields.filter((field) => fields.includes(field.partOf ?? field.key))
        : draft.fields;
});
// The fields to draw: visibleWhen hides the rest, and the draft neither validates nor patches those.
const visible = computed(() => own.value.filter((field) => !snap.value.hidden.includes(field.key)));
// A group draws its own parts.
const shown = computed(() => visible.value.filter((field) => field.partOf === undefined));
const blocks = computed(() =>
    (props.sections ?? [])
        .map((section) => ({
            ...section,
            inside: shown.value.filter((field) => section.fields.includes(field.key)),
            invalid: visible.value.some(
                (field) =>
                    section.fields.includes(field.partOf ?? field.key) &&
                    snap.value.errors[field.key],
            ),
        }))
        .filter((section) => section.inside.length > 0),
);

const idOf = (key: string) => `${props.idPrefix ?? uid}-${key}`;
// An error between a group's parts is each part's error too: focus goes to a part, which must say what is wrong.
const inError = (field: RecordField<K>) =>
    Boolean(snap.value.errors[field.key] ?? (field.partOf && snap.value.errors[field.partOf]));
const describedBy = (field: RecordField<K>) =>
    [
        field.hint ? `${idOf(field.key)}-hint` : "",
        field.characterCount ? `${idOf(field.key)}-counter` : "",
        snap.value.errors[field.key] ? `${idOf(field.key)}-error` : "",
        field.partOf && snap.value.errors[field.partOf] ? `${idOf(field.partOf)}-error` : "",
    ]
        .filter(Boolean)
        .join(" ") || undefined;

const view: RecordEditorView<K> = {
    get draft() {
        return props.draft;
    },
    get snap() {
        return snap.value;
    },
    get errorPrefix() {
        return props.errorPrefix;
    },
    get readOnly() {
        return props.readOnly;
    },
    idOf,
    describedBy,
    mark: (field) => fieldMark(field, props),
    inError,
    // One object, so the slot's props keep their exact names (describedBy) whatever the template compiler does.
    customField: (field) => ({
        field,
        value: snap.value.draft[field.key],
        change: (next: string) => props.draft.change(field.key, next),
        id: idOf(field.key),
        describedBy: describedBy(field),
        invalid: inError(field),
        error: snap.value.errors[field.key],
        label: field.label,
        hint: field.hint,
        hintId: `${idOf(field.key)}-hint`,
        errorId: `${idOf(field.key)}-error`,
        mark: fieldMark(field, props)?.text,
        errorPrefix: props.errorPrefix,
        readOnly: props.readOnly || Boolean(field.readOnly),
    }),
    // With a max, measureText always gives max and remaining.
    counter: (field) => {
        const { max, ...options } = field.characterCount!;
        return {
            key: field.key,
            id: idOf(field.key),
            ...measureText(snap.value.draft[field.key], max, options),
        } as RecordEditorCounter<K>;
    },
    parts: (group) => visible.value.filter((field) => field.partOf === group.key),
};

// After a cancel, a reset or a new draft, text the browser could not read (half a number) goes too.
watch(
    () => snap.value.start,
    () => clearUnread(root.value, props.draft, idOf),
    { flush: "post" },
);

/** The DOM id of a field's control (the first of several), for a link from an error summary. */
const fieldId = (key: K): string => controlOf(root.value, key, idOf(key))?.id || idOf(key);

/** Moves focus to a field's control (the first of several) after the next render, opening its section if it is closed. */
async function focusField(key: K) {
    await nextTick();
    focusNow(key);
}
function focusNow(key: K) {
    const control = controlOf(root.value, key, idOf(key));
    // Nothing inside a closed <details> can take focus.
    const section = control?.closest<HTMLDetailsElement>("details.record-editor-section");
    if (section) section.open = true;
    control?.focus();
}

/** Moves focus to the first shown field that can be edited, as after "Add and start another". */
function focusFirst() {
    const first = shown.value.find((field) => field.kind !== "fixed" && !field.readOnly);
    if (first) void focusField(first.key);
}

/** Opens each closed section with an error, which would otherwise go unseen. Call it once the errors are drawn. */
function openErrors() {
    for (const section of root.value?.querySelectorAll<HTMLDetailsElement>(
        "details.record-editor-section[data-invalid]",
    ) ?? [])
        section.open = true;
}

/** The fields here holding text their value does not have (a date half typed), for draft.confirm({ badInput }). */
const badInput = (): K[] =>
    unreadInput(
        root.value,
        props.draft,
        idOf,
        own.value.map((field) => field.key),
    );

async function focusErrors(first: K) {
    await nextTick();
    openErrors();
    focusNow(first);
}

/** Validates the draft, shows the errors and focuses the first; returns the draft's result. */
function confirm(): RecordDraftResult<K> {
    const result = props.draft.confirm({ badInput: badInput() });
    if (result.kind === "invalid" && result.first !== undefined) void focusErrors(result.first);
    return result;
}

/** Shows a refused write's errors (draft.reject) and focuses the first; returns its key. */
function reject(
    errors: Partial<Record<K, string>>,
    formErrors?: string | readonly string[],
): K | undefined {
    const first = props.draft.reject(errors, formErrors);
    if (first !== undefined) void focusErrors(first);
    return first;
}

defineExpose({ confirm, reject, focusField, focusFirst, fieldId, badInput, openErrors });
</script>

<!-- RecordEditorFields.vue -->
<template>
    <div
        ref="root"
        class="record-editor-fields"
    >
        <template v-if="sections">
            <component
                :is="section.collapsible ? 'details' : 'fieldset'"
                v-for="section in blocks"
                :key="section.key"
                class="record-editor-section"
                :data-section="section.key"
                :data-invalid="section.invalid ? '' : undefined"
                :open="section.collapsible ? section.open : undefined"
            >
                <component
                    :is="section.collapsible ? 'summary' : 'legend'"
                    class="record-editor-section-legend"
                    :id="section.collapsible ? idOf(`section-${section.key}`) : undefined"
                    >{{ section.legend }}</component
                >
                <div
                    class="record-editor-section-fields"
                    :role="section.collapsible ? 'group' : undefined"
                    :aria-labelledby="
                        section.collapsible ? idOf(`section-${section.key}`) : undefined
                    "
                >
                    <RecordEditorRows
                        :rows="section.inside"
                        :view="view"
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
                    </RecordEditorRows>
                </div>
            </component>
        </template>
        <RecordEditorRows
            v-else
            :rows="shown"
            :view="view"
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
        </RecordEditorRows>
        <slot />
    </div>
</template>
