<script setup lang="ts">
// PinInputDiv component
//
// A headless PIN input that renders a group of single-character numeric inputs
// for entering PINs, verification codes, or one-time passwords (OTPs). Each
// digit occupies its own input field, creating a segmented entry experience that
// communicates the expected code length. Focus auto-advances on digit entry and
// retreats on Backspace. Commonly used in two-factor authentication, SMS
// verification, and secure PIN entry interfaces.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible label for the group of inputs via aria-label.
//   length — number, default 4. Number of digit inputs to render.
//   value — string, default "". Bindable combined string of all entered digits.
//   disabled — boolean, default false. Whether all inputs are disabled.
//   ...restProps — additional HTML attributes spread onto the group <div>.
//
// Syntax:
//   <PinInputDiv label="Enter PIN" v-model />
//
// Examples:
//   <!-- 4-digit PIN input -->
//   <PinInputDiv label="Enter PIN" v-model="pin" />
//
//   <!-- 6-digit verification code -->
//   <PinInputDiv label="Verification Code" :length="6" v-model="code" />
//
//   <!-- Disabled PIN input -->
//   <PinInputDiv label="Locked PIN" disabled />
//
// Keyboard:
//   - Digit entry: enters value and auto-focuses next input
//   - Backspace: clears current digit or moves to previous input if empty
//   - ArrowLeft: focuses previous input
//   - ArrowRight: focuses next input
//   - Tab: standard tab navigation in/out of the group
//
// Accessibility:
//   - role="group" with aria-label on the container identifies the PIN group
//   - Each input is named by `digitLabel(position, length)` when given (e.g. "Digit 2 of 4"), else by `label`
//   - inputmode="numeric" ensures numeric keyboard on mobile devices
//   - maxlength="1" restricts each input to a single character
//
// Internationalization:
//   - The label prop is consumer-provided for the group name
//   - Each digit's name comes from the consumer's `digitLabel`; without it the group `label` is used. No English default
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Only accepts numeric characters (0-9); non-numeric input is rejected
//   - Changing length preserves digits in the remaining boxes
//   - Uses internal ref for digits array and computed for combined value
//
// References:
//   - WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group

import { computed, ref, watch, watchEffect, useAttrs } from "vue";
import { useFormResetOf } from "./form-reset";
import { pinEntry, pinKey, pinSlots } from "./pin-keys";
import { warnMissingName } from "./dev-warning";

const props = withDefaults(
    defineProps<{
        /** Accessible label for the group of inputs */
        label?: string;
        /** Number of digit inputs to render */
        length?: number;
        /**
         * Each digit input's accessible name, e.g. (n, of) => `Digit ${n} of ${of}`.
         * Without it each input is named by `label`: no English default.
         */
        digitLabel?: (position: number, length: number) => string;
        /** Form field name. A form then submits the whole code, from a hidden field. */
        name?: string;
        /** The id of the form the code belongs to, when the component is outside it. */
        form?: string;
        /** Whether all inputs are disabled */
        disabled?: boolean;
    }>(),
    {
        length: 4,
        disabled: false,
    },
);

warnMissingName(
    "PinInputDiv",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const modelValue = defineModel<string>({ default: "" });

// Seeded from the initial model value, which the watchEffect below used to
// overwrite with "" on mount.
const initial = modelValue.value;
const digits = ref(pinSlots(initial, props.length));
const inputRefs = ref<HTMLInputElement[]>([]);
watch(
    () => props.length,
    (length) => {
        digits.value = pinSlots(digits.value, length);
        inputRefs.value.length = digits.value.length;
    },
);

// A value set by the page fills the boxes. Digits with a gap join to the same value, so what is typed stays put.
watch(modelValue, (value) => {
    if (value !== digits.value.join("")) digits.value = pinSlots(value, props.length);
});

const root = ref<HTMLElement | null>(null);
function restore(next: string[]) {
    digits.value = next;
    inputRefs.value.forEach((input, i) => {
        if (input) input.value = next[i];
    });
}
const hidden = ref<HTMLInputElement | null>(null);
// The hidden field knows its owner, which `form` may put elsewhere in the document.
const owned = computed<Element | null>(() => hidden.value ?? root.value);
const takeReset = useFormResetOf(owned, () => restore(pinSlots(initial, props.length)));
const combinedValue = computed(() => digits.value.join(""));

function enter(index: number, text: string, backspace = false) {
    const reset = takeReset();
    const base = reset ? pinSlots(initial, props.length) : digits.value;
    const target = backspace && !base[index] && index > 0 ? index - 1 : index;
    const next = pinEntry(base, target, text);
    if (reset) restore(next);
    else digits.value = next;
    if (text || target !== index)
        inputRefs.value[Math.min(target + text.length, props.length - 1)]?.focus();
}

function handleInput(index: number, event: Event): void {
    const field = event.target as HTMLInputElement;
    const text = field.value;
    if (props.disabled || field.matches(":disabled") || !/^[0-9]*$/.test(text)) {
        field.value = digits.value[index];
        return;
    }
    if (text.length > 1) field.value = text[0];
    enter(index, text);
}

function handleKeydown(index: number, event: KeyboardEvent): void {
    if (props.disabled) return;
    const action = pinKey(event, event.currentTarget as HTMLInputElement, index, props.length);
    if (action === "Backspace") enter(index, "", true);
    else if (action !== undefined) inputRefs.value[action]?.focus();
}

watchEffect(() => {
    modelValue.value = combinedValue.value;
});
</script>

<template>
    <!-- PinInputDiv.vue -->
    <div
        ref="root"
        class="pin-input-div"
        role="group"
        :aria-label="label || undefined"
    >
        <input
            v-for="index in Array.from({ length: props.length }, (_, i) => i)"
            :key="index"
            :ref="
                (el: any) => {
                    if (el) inputRefs[index] = el as HTMLInputElement;
                }
            "
            type="text"
            inputmode="numeric"
            maxlength="1"
            :aria-labelledby="
                digitLabel || label ? undefined : ($attrs['aria-labelledby'] as string | undefined)
            "
            :aria-label="digitLabel ? digitLabel(index + 1, length) : label || undefined"
            :value="digits[index]"
            :disabled="disabled"
            @input="(e: any) => handleInput(index, e)"
            @keydown="(e: any) => handleKeydown(index, e)"
        />
        <input
            v-if="name"
            ref="hidden"
            type="hidden"
            :name="name"
            :form="form"
            :value="combinedValue"
            :disabled="disabled"
        />
    </div>
</template>
