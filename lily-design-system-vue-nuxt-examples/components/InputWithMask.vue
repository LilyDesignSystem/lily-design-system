<script setup lang="ts">
// InputWithMask component
//
// An input displaying a format mask placeholder for the user to fill in
// (e.g., "(___) ___-____" for a phone number). The mask is rendered as a
// decorative aria-hidden span and is also exposed as data-mask on the
// root element so consumers can position the overlay with CSS.
//
// Props:
//   label       — string, REQUIRED. aria-label for the input.
//   mask        — string, REQUIRED. Format mask text.
//   value       — string, default "". Input value.
//   placeholder — string, optional.
//   disabled    — boolean, default false.
//
// Emits:
//   input(event: Event) — fired on input change.
//
// Syntax:
//   <InputWithMask label="Phone" mask="(___) ___-____" :value="phone" @input="onInput" />
//
// Accessibility:
//   - aria-label on the <input> is the entire accessible name
//   - mask span is aria-hidden (decorative)
//
// Internationalization:
//   - All text strings come from props
//
// Claude rules:
//   - Headless: no CSS, no styles
//   - label and mask are required
//   - Mask span is rendered BEFORE the input
//
// References:
//   - USWDS Input mask: https://designsystem.digital.gov/components/input-mask/

import { ref, watch, useAttrs } from "vue";
import { compositeAria } from "./composite-aria";
import { useFormResetOf } from "./form-reset";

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
        /** Format mask string (REQUIRED). */
        mask: string;
        /** Input value. */
        /** v-model. */
        modelValue?: string;
        /** The text, one way. */
        value?: string;
        /** Placeholder text. */
        placeholder?: string;
        /** Whether the input is disabled. */
        disabled?: boolean;
    }>(),
    {
        modelValue: undefined,
        value: undefined,
        placeholder: undefined,
        disabled: false,
    },
);

const emit = defineEmits<{
    (e: "input", event: Event): void;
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

const attrs = useAttrs() as Parameters<typeof compositeAria>[0];
const aria = () =>
    compositeAria(attrs, {
        label: props.label,
        inputId: props.inputId,
        labelledBy: props.labelledBy,
    });
</script>

<template>
    <!-- InputWithMask.vue -->
    <div
        class="input-with-mask"
        :data-mask="mask"
        v-bind="{ ...$attrs, ...aria().wrapper }"
    >
        <span
            class="input-with-mask-display"
            aria-hidden="true"
            >{{ mask }}</span
        >
        <input
            :name="name"
            :form="form"
            class="input-with-mask-control"
            type="text"
            :id="inputId"
            v-bind="aria().control"
            ref="field"
            :value="typed"
            :placeholder="placeholder"
            :disabled="disabled"
            @input="onInput"
        />
    </div>
</template>
