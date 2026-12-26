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
//   min, max     — number, optional. Limits, never clamping: an amount beyond one sets data-amount-out-of-range to
//                  "min" or "max" and keeps its value (tasks.md P65-T18).
//   minError, maxError — string, optional. Your words for that; with them the input is invalid and the form does not
//                  submit.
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

import { ref, watch, watchEffect } from "vue";
import {
    type CurrencyDraft,
    formatAmountText,
    readCurrencyText,
    refreshCurrencyDraft,
    watchAmountRange,
} from "./amount-text";
import { useFormResetOf } from "./form-reset";

const props = withDefaults(
    defineProps<{
        /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
        label?: string;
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
        /**
         * The consumer's words for an amount below `min`: with them, the form does not submit. Either way the input says
         * data-amount-out-of-range="min" (tasks.md P65-T18).
         */
        minError?: string;
        /** The same for an amount above `max`. */
        maxError?: string;
        /** Whether the input is required. */
        required?: boolean;
        /** Whether the input is disabled. */
        disabled?: boolean;
    }>(),
    {
        modelValue: undefined,
        locale: undefined,
        min: undefined,
        max: undefined,
        minError: undefined,
        maxError: undefined,
        required: false,
        disabled: false,
    },
);

const field = ref<HTMLInputElement | null>(null);

const emit = defineEmits<{
    (e: "update:modelValue", value: number | undefined): void;
}>();

// The text on screen is what the person typed, kept even when it cannot be read; it is replaced only when modelValue
// changes from outside to something the text does not already say.
const draft = ref<CurrencyDraft>();
const text = ref(formatAmountText(props.modelValue, props.locale));
const invalid = ref<"not-a-number" | "decimals" | undefined>(undefined);
let read: number | undefined = props.modelValue;
useFormResetOf(field, () => {
    draft.value = undefined;
    read = props.modelValue;
    text.value = formatAmountText(read, props.locale);
    invalid.value = undefined;
    // Native reset can blank the field without changing the reactive text.
    if (field.value) field.value.value = text.value;
});
watch(
    () => props.modelValue,
    (value) => {
        // Runs only when modelValue changes, so an app that does not pass it back keeps the typed text, and a change back to
        // an earlier value, such as an undo, is followed (tasks.md P65-T5).
        if (Object.is(value, read)) return;
        draft.value = undefined;
        read = value;
        text.value = formatAmountText(value, props.locale);
        invalid.value = undefined;
    },
);

watch(
    () => [props.locale, props.currencyCode] as const,
    ([locale, code]) => {
        if (!draft.value) {
            text.value = formatAmountText(read, locale);
            return;
        }
        const next = refreshCurrencyDraft(draft.value, locale, code);
        const changed = !Object.is(next.value, read);
        draft.value = next;
        text.value = next.text;
        invalid.value = next.invalid;
        read = next.value;
        if (changed) emit("update:modelValue", next.value);
    },
);

// After the DOM has the text, and again when it or a limit changes.
watchEffect(
    (cleanup) => {
        void text.value;
        const { min, max, minError, maxError } = props;
        const locale = draft.value ? draft.value.locale : props.locale;
        if (field.value)
            cleanup(watchAmountRange(field.value, { locale, min, max, minError, maxError }));
    },
    { flush: "post" },
);

function onInput(event: Event) {
    const typed = (event.target as HTMLInputElement).value;
    const next = readCurrencyText(typed, props.locale, props.currencyCode);
    draft.value = { text: typed, locale: props.locale };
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
        :aria-label="label || undefined"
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
