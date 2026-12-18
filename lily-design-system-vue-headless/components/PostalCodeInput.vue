<script setup lang="ts">
// PostalCodeInput component
//
// A headless text input for entering postal or ZIP codes with
// autocomplete="postal-code" for browser autofill support. It renders a native
// <input type="text"> (not type="number", since postal codes may contain letters
// or dashes) with a bindable value for two-way data binding. Commonly used in
// address forms, checkout flows, shipping calculators, and location-based inputs.
// Pairs with PostalCodeView for the Input/View pattern.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, optional when a visible <label for>, a wrapping <label> or aria-labelledby names it (P85-T24). Accessible name via aria-label.
//   value — string, default "". Current postal code value; bindable with v-model.
//   required — boolean, default false. Whether the field is required.
//   disabled — boolean, default false. Whether the field is disabled.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Syntax:
//   <PostalCodeInput label="Postal code" v-model />
//
// Examples:
//   <!-- Basic postal code input -->
//   <PostalCodeInput label="Postal code" v-model />
//
//   <!-- Required ZIP code input -->
//   <PostalCodeInput label="ZIP code" v-model="zipCode" required />
//
//   <!-- UK postcode with placeholder -->
//   <PostalCodeInput label="Postcode" v-model="postcode" placeholder="SW1A 1AA" />
//
// Keyboard:
//   None beyond native input behavior — standard text editing keys
//   (typing, backspace, selection, clipboard-copy-button shortcuts) handled by the browser.
//
// Accessibility:
//   - aria-label provides an accessible name since no visible <label> is included
//   - autocomplete="postal-code" hints browser autofill for postal code fields
//
// Internationalization:
//   - The label prop is the only user-facing text; no hardcoded strings
//   - Consumer can pass pattern, placeholder, and maxlength via restProps for locale-specific formats
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses type="text" not type="number" to support alphanumeric postal codes
//   - Do not wrap in a <div> — renders a bare <input> element
//   - Do not add postal code validation — consumer handles format checking
//
// References:
//   - HTML autocomplete attribute: https://developer.mozilla.org/en-US/docs/Web/HTML/Attributes/autocomplete
//   - MDN input type="text": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text

import { ref } from "vue";
import { useFormReset } from "./form-reset";

withDefaults(
    defineProps<{
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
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
    <!-- PostalCodeInput.vue -->
    <input
        class="postal-code-input"
        type="text"
        :aria-label="label || undefined"
        autocomplete="postal-code"
        ref="field"
        v-model="modelValue"
        :required="required"
        :disabled="disabled"
    />
</template>
