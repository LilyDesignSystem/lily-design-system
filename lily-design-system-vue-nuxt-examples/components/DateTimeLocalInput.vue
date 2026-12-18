<script setup lang="ts">
// DateTimeLocalInput component
//
// A headless native datetime-local input wrapping <input type="datetime-local">
// with accessible labelling via aria-label and a bindable value. The value follows
// the format YYYY-MM-DDThh:mm, and the browser provides the native date-time picker
// UI. Useful for scheduling interfaces, event creation forms, appointment booking,
// and any scenario where both date and time must be captured in a single field.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name applied via aria-label.
//   value — string, default "". Bindable datetime string (format: YYYY-MM-DDThh:mm).
//   min — string, default undefined. Minimum allowed datetime.
//   max — string, default undefined. Maximum allowed datetime.
//   required — boolean, default false. Whether the input is required for form submission.
//   disabled — boolean, default false. Whether the input is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <DateTimeLocalInput label="Event start" v-model />
//
// Examples:
//   <!-- DateTime input with min/max constraints -->
//   <DateTimeLocalInput label="Appointment" v-model min="2024-01-01T08:00" max="2024-12-31T18:00" />
//   <!-- Required and conditionally disabled -->
//   <DateTimeLocalInput label="Departure time" v-model required :disabled="isLocked" />
//
// Keyboard:
//   - Tab: Move focus to and from the datetime input (native browser behavior)
//   - Arrow keys: Navigate within the datetime picker fields (native browser behavior)
//   - Enter: Open or confirm the datetime picker (native browser behavior)
//
// Accessibility:
//   - aria-label provides an accessible name since there is no visible <label> element
//
// Internationalization:
//   - The label prop provides the accessible name; no hardcoded strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Renders a bare <input type="datetime-local"> with no wrapper element
//   - Uses defineModel() for two-way binding on the value prop
//
// References:
//   - MDN datetime-local input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/datetime-local

import { ref } from "vue";
import { useFormReset } from "./form-reset";
import { useNameWarning } from "./name-warning";

const props = withDefaults(
    defineProps<{
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
        /** Minimum datetime. */
        min?: string;
        /** Maximum datetime. */
        max?: string;
        /** Whether the input is required. */
        required?: boolean;
        /** Whether the input is disabled. */
        disabled?: boolean;
    }>(),
    {
        min: undefined,
        max: undefined,
        required: false,
        disabled: false,
    },
);

const modelValue = defineModel<string>({ default: "" });
const field = ref<HTMLInputElement | HTMLTextAreaElement | null>(null);
useNameWarning("DateTimeLocalInput", props, field);
useFormReset(modelValue, field);
</script>

<template>
    <!-- DateTimeLocalInput.vue -->
    <input
        class="date-time-local-input"
        type="datetime-local"
        :aria-label="label || undefined"
        ref="field"
        v-model="modelValue"
        :min="min"
        :max="max"
        :required="required"
        :disabled="disabled"
    />
</template>
