<script setup lang="ts">
// TextInput component
//
// A headless single-line text input that wraps the native HTML <input type="text">
// element. Used for entering short text values such as names, titles, or other
// brief textual data. The component supports accessible labeling via aria-label
// and two-way data binding through a bindable value prop.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name via aria-label.
//   value — string, default "". Bindable text value; supports v-model.
//   required — boolean, default false. Whether the field is required.
//   disabled — boolean, default false. Whether the field is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <TextInput label="Full name" v-model />
//
// Examples:
//   <!-- Required email field -->
//   <TextInput label="Email" v-model="email" required />
//
//   <!-- Disabled notes field -->
//   <TextInput label="Notes" v-model="notes" disabled />
//
// Keyboard:
//   - None beyond native input behavior -- standard text editing keys
//
// Accessibility:
//   - :aria-label="label || undefined" names it; leave label empty when a <label for>, a wrapping <label> or
//     aria-labelledby names it, so visible text is not overridden (tasks.md P85-T6)
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Uses defineModel() for two-way data binding on value
//   - Consumer can add placeholder, maxlength, pattern via restProps
//
// References:
//   - MDN input type="text": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text

import { ref } from "vue";
import { useFormReset } from "./form-reset";

withDefaults(
    defineProps<{
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label; tasks.md P85-T6). */
        label?: string;
        /** Whether required. */
        required?: boolean;
        /** Whether disabled. */
        disabled?: boolean;
    }>(),
    {
        required: false,
        disabled: false,
    },
);

const modelValue = defineModel<string>({ default: "" });
const field = ref<HTMLInputElement | HTMLTextAreaElement | null>(null);
useFormReset(modelValue, field);
</script>

<template>
    <!-- TextInput.vue -->
    <input
        class="text-input"
        type="text"
        :aria-label="label || undefined"
        ref="field"
        v-model="modelValue"
        :required="required"
        :disabled="disabled"
    />
</template>
