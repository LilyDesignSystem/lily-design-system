<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef, toRef, watch, useAttrs } from "vue";
import { compositeAria } from "./composite-aria";
import { attachMentions } from "./widget-keys";
import { usePopoverState } from "./popover";
// MentionsInput component
//
// A text input with at-mention autocomplete suggestions. Renders a wrapper
// <div>, an inner <input> with combobox semantics, and a suggestions panel
// populated by the consumer through the default slot. The trigger character
// (usually "@") is exposed via `data-trigger-char`.
//
// Props:
//   label       — string, REQUIRED. aria-label for the input.
//   value       — string, default "". Input value.
//   triggerChar — string, default "@". Character that opens suggestions.
//   expanded    — boolean, default false. Whether the suggestions panel is open.
//   placeholder — string, optional.
//   disabled    — boolean, default false.
//   default slot — suggestions panel content (typically a Listbox).
//   emits input(event) — input change handler.
//
// Syntax:
//   <MentionsInput label="Reply" :value="text" :expanded="open" @input="onInput">
//     <ul role="listbox">…</ul>
//   </MentionsInput>
//
// Accessibility:
//   - Inner input has role="combobox", aria-haspopup="listbox",
//     aria-expanded, aria-autocomplete="list", aria-controls (the panel's id).
//
// Internationalization:
//   - All text content (label, placeholder, value) is consumer-supplied.
//
// Claude rules:
//   - Headless: no CSS, no styles
//   - label is required — non-optional in the interface
//
// References:
//   - WAI-ARIA Combobox Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/combobox/
//   - Ant Design Mentions: https://ant.design/components/mentions

import { useId, ref } from "vue";
import { useFormResetOf } from "./form-reset";

const suggestionsId = `${useId()}-suggestions`;

// The caller's aria-* attributes belong to the control that takes focus, not to the wrapper (shared/composite-aria.ts).
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** Accessible label (REQUIRED). */
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
        labelledBy?: string;
        /** Form field name, on the inner control, so a form submits what was typed. */
        name?: string;
        /** The id of the form the control belongs to, when the component is outside it. */
        form?: string;
        /** Input value. */
        /** v-model. */
        modelValue?: string;
        /** The text, one way. */
        value?: string;
        /** Character that opens the suggestions panel. */
        triggerChar?: string;
        /** Whether the suggestions panel is open. */
        expanded?: boolean;
        /** Placeholder text. */
        placeholder?: string;
        /** Whether disabled. */
        disabled?: boolean;
    }>(),
    {
        modelValue: undefined,
        value: undefined,
        triggerChar: "@",
        expanded: false,
        placeholder: undefined,
        disabled: false,
    },
);

const emit = defineEmits<{
    (e: "input", event: Event): void;
    (e: "update:expanded", open: boolean): void;
    (e: "query", query: string): void;
    (e: "select", value: string): void;
    (e: "update:modelValue", value: string): void;
}>();

const field = ref<HTMLInputElement | null>(null);

// What the field shows: v-model's value, else `value`, else what was typed. Bound to `value` alone, a re-render
// wrote that prop back over the typed text (tasks.md P96-T58).
const given = () => props.modelValue ?? props.value;
const typed = ref(given() ?? "");
watch(given, (next) => (typed.value = next ?? ""));
const initial = props.modelValue;
useFormResetOf(field, () => {
    // v-model goes back to what it started with; otherwise the field goes back to `value`.
    const next = (initial === undefined ? props.value : initial) ?? "";
    typed.value = next;
    field.value!.value = next; // a reset is only followed for a field that is there
    if (initial !== undefined) emit("update:modelValue", next);
});

function onInput(event: Event) {
    typed.value = (event.target as HTMLInputElement).value;
    emit("update:modelValue", typed.value);
    emit("input", event);
}
const panelEl = shallowRef<HTMLElement | null>(null);
usePopoverState(panelEl, toRef(props, "expanded"));
const rootEl = shallowRef<HTMLElement | null>(null);
let detach: (() => void) | undefined;
onMounted(() => {
    detach = attachMentions(rootEl.value!, {
        onOpen: (open) => emit("update:expanded", open),
        onQuery: (query) => emit("query", query),
        onSelect: (mention) => emit("select", mention),
    });
});
onBeforeUnmount(() => detach?.());

const attrs = useAttrs() as Parameters<typeof compositeAria>[0];
const aria = () =>
    compositeAria(attrs, {
        label: props.label,
        inputId: props.inputId,
        labelledBy: props.labelledBy,
    });
</script>

<template>
    <!-- MentionsInput.vue -->
    <div
        ref="rootEl"
        class="mentions-input"
        :data-trigger-char="triggerChar"
        v-bind="{ ...$attrs, ...aria().wrapper }"
    >
        <input
            :name="name"
            :form="form"
            class="mentions-input-control"
            type="text"
            role="combobox"
            :id="inputId"
            v-bind="aria().control"
            aria-haspopup="listbox"
            :aria-controls="suggestionsId"
            :aria-expanded="expanded"
            aria-autocomplete="list"
            ref="field"
            :value="typed"
            :placeholder="placeholder"
            :disabled="disabled"
            @input="onInput"
        />
        <div
            class="mentions-input-suggestions"
            :id="suggestionsId"
            ref="panelEl"
            popover="manual"
        >
            <slot />
        </div>
    </div>
</template>
