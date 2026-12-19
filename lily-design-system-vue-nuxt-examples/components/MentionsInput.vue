<script setup lang="ts">
import { onBeforeUnmount, onMounted, shallowRef, toRef } from "vue";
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
import { useFormResetToProp } from "./form-reset";

const suggestionsId = `${useId()}-suggestions`;

const props = withDefaults(
    defineProps<{
        /** Accessible label (REQUIRED). */
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
        labelledBy?: string;
        /** Input value. */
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
        value: "",
        triggerChar: "@",
        expanded: false,
        placeholder: undefined,
        disabled: false,
    },
);

const field = ref<HTMLInputElement | null>(null);
useFormResetToProp(field, () => props.value);

const emit = defineEmits<{
    (e: "input", event: Event): void;
    (e: "update:expanded", open: boolean): void;
    (e: "query", query: string): void;
    (e: "select", value: string): void;
}>();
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
</script>

<template>
    <!-- MentionsInput.vue -->
    <div
        ref="rootEl"
        class="mentions-input"
        :data-trigger-char="triggerChar"
    >
        <input
            class="mentions-input-control"
            type="text"
            role="combobox"
            :id="inputId"
            :aria-labelledby="labelledBy"
            :aria-label="label || undefined"
            aria-haspopup="listbox"
            :aria-controls="suggestionsId"
            :aria-expanded="expanded"
            aria-autocomplete="list"
            ref="field"
            :value="value"
            :placeholder="placeholder"
            :disabled="disabled"
            @input="$emit('input', $event)"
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
