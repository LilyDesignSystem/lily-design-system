<script setup lang="ts">
// CurrencyInput component
//
// A locale-aware currency input rendered as <input type="text"
// inputmode="decimal">. The component does not format the displayed
// value itself — formatting (Intl.NumberFormat, separators, currency
// symbol placement) is the consumer's responsibility because
// formatting rules vary by locale and design context. The
// currencyCode prop is exposed via data-currency-code so consumers
// can pass it to Intl.NumberFormat.
//
// Props:
//   label        — string, required. Accessible name via aria-label.
//   modelValue   — number | undefined. Current numeric value (v-model).
//   currencyCode — string, required, no default. ISO 4217 currency code.
//   min, max     — number, optional. Constraints; not enforced clamping.
//   required     — boolean, default false.
//   disabled     — boolean, default false.
//
// Emits:
//   update:modelValue — fires with the parsed number, or undefined if
//                       the input is empty / non-numeric.
//
// Accessibility:
//   - aria-label provides the accessible name
//   - inputmode="decimal" triggers numeric keypad on mobile
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - No locale formatting baked in — consumer chooses how to display

import { ref, watch } from "vue";
import { formatAmountText, readCurrencyText } from "./amount-text";
import { useFormResetToProp } from "./form-reset";

const props = withDefaults(
    defineProps<{
        /** Accessible name via aria-label. */
        label: string;
        /** Current numeric value (v-model). */
        modelValue?: number;
        /** ISO 4217 currency code (required; never defaulted). */
        currencyCode: string;
        /**
         * BCP 47 locale (optional): the text is read with its separators ("12,50" in fr-FR is 12.5) and no more decimals
         * than the currency has. Without it, the text is read as a JavaScript number. Unreadable text emits `undefined`,
         * stays on screen as typed, and sets data-amount-invalid to "not-a-number" or "decimals" (tasks.md P54-T2).
         */
        locale?: string;
        /** Minimum allowed value. */
        min?: number;
        /** Maximum allowed value. */
        max?: number;
        /** Whether the input is required. */
        required?: boolean;
        /** Whether the input is disabled. */
        disabled?: boolean;
    }>(),
    {
        modelValue: undefined,
        locale: undefined,
        required: false,
        disabled: false,
    },
);

const field = ref<HTMLInputElement | null>(null);
useFormResetToProp(field, () => formatAmountText(props.modelValue, props.locale));

const emit = defineEmits<{
    (e: "update:modelValue", value: number | undefined): void;
}>();

// The text on screen is what the person typed, kept even when it cannot be read; it is replaced only when modelValue
// changes from outside to something the text does not already say.
const text = ref(formatAmountText(props.modelValue, props.locale));
const invalid = ref<"not-a-number" | "decimals" | undefined>(undefined);
let read: number | undefined = props.modelValue;
watch(
    () => props.modelValue,
    (value) => {
        // Runs only when modelValue changes, so an app that does not pass it back keeps the typed text, and a change back to
        // an earlier value, such as an undo, is followed (tasks.md P65-T5).
        if (Object.is(value, read)) return;
        read = value;
        text.value = formatAmountText(value, props.locale);
        invalid.value = undefined;
    },
);

function onInput(event: Event) {
    const typed = (event.target as HTMLInputElement).value;
    const next = readCurrencyText(typed, props.locale, props.currencyCode);
    text.value = typed;
    read = next.value;
    invalid.value = next.invalid;
    emit("update:modelValue", next.value);
}
</script>

<template>
    <!-- CurrencyInput.vue -->
    <input
        type="text"
        inputmode="decimal"
        class="currency-input"
        :aria-label="label"
        :data-currency-code="currencyCode"
        :data-amount-invalid="invalid"
        ref="field"
        :value="text"
        :min="min"
        :max="max"
        :required="required"
        :disabled="disabled"
        @input="onInput"
    />
</template>
