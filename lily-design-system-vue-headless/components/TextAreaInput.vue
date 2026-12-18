<script setup lang="ts">
// TextAreaInput component
//
// A headless multi-line text input that wraps the native HTML <textarea>
// element. Used for comments, messages, descriptions, feedback, code input,
// and any scenario where users need to enter extended text content. Unlike
// a single-line TextInput, TextAreaInput provides a larger, scrollable text area
// that supports multiple lines.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — string, default "". Bindable text content; supports v-model.
//   rows — number, default undefined. Number of visible text rows.
//   required — boolean, default false. Whether the text-area-input is required.
//   disabled — boolean, default false. Whether the text-area-input is disabled.
//   ...restProps — additional HTML attributes spread onto the <textarea>.
//
// Syntax:
//   <TextAreaInput label="Comments" v-model :rows="5" />
//
// Examples:
//   <!-- Required description field -->
//   <TextAreaInput label="Description" v-model="description" required />
//
//   <!-- Read-only notes -->
//   <TextAreaInput label="Notes" v-model :disabled="isReadOnly" />
//
// Keyboard:
//   - Tab: moves focus to and from the text-area-input (native behavior)
//   - Enter: inserts a new line (does not submit forms)
//   - All standard text editing keys function normally
//
// Accessibility:
//   - :aria-label="label" provides an accessible name since no visible <label> is included
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Uses defineModel() for two-way data binding on value
//   - Consumer can wrap with their own visible <label> element
//
// References:
//   - MDN text-area-input element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/text-area-input

import { ref } from "vue";
import { useFormReset } from "./form-reset";
import { useNameWarning } from "./name-warning";

const props = withDefaults(
    defineProps<{
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Number of visible rows. */
        rows?: number;
        /** Whether required. */
        required?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
    }>(),
    {
        rows: undefined,
        required: false,
        disabled: false,
    },
);

const modelValue = defineModel<string>({ default: "" });
const field = ref<HTMLInputElement | HTMLTextAreaElement | null>(null);
useNameWarning("TextAreaInput", props, field);
useFormReset(modelValue, field);
</script>

<template>
    <!-- TextAreaInput.vue -->
    <textarea
        class="text-area-input"
        :aria-label="label || undefined"
        ref="field"
        v-model="modelValue"
        :rows="rows"
        :required="required"
        :disabled="disabled"
    ></textarea>
</template>
