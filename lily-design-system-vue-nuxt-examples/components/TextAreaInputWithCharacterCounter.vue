<script setup lang="ts">
// TextAreaInputWithCharacterCounter component
//
// A headless component that wraps a native <textarea> and a character counter
// caption inside a <div>. The counter displays "[number] of [maximum] characters"
// below the text-area-input and updates reactively as the user types.
//
// Props:
//   label — string, required. Accessible name for the text-area-input via aria-label.
//   maxLength — number, required. Maximum number of characters allowed.
//   counterTemplate — string, default "{count} / {max}": the numbers alone, no English. Counter text template.
//   announceDelay — number, default 1000. Milliseconds of quiet before the counter's status takes the new count.
//   rows — number, optional. Number of visible text rows.
//   placeholder — string, optional. Placeholder text for the text-area-input.
//   required — boolean, default false. Whether the text-area-input is required.
//   disabled — boolean, default false. Whether the text-area-input is disabled.
//
// Models:
//   modelValue — string, default "". Bindable text-area-input value.
//
// Syntax:
//   <TextAreaInputWithCharacterCounter label="Feedback" :maxLength="500" v-model="text" />
//
// Keyboard:
//   - Tab: Focus the text-area-input (native browser behavior)
//   - Standard text-area-input keyboard interactions
//
// Accessibility:
//   - aria-label on the text-area-input provides accessible name
//   - aria-describedby links text-area-input to the counter
//   - the visible counter is aria-hidden; a visually hidden role="status" takes the same text announceDelay ms after
//     typing pauses, so a run of keystrokes is announced once
//
// Internationalization:
//   - counterTemplate prop allows full customization of counter text
//   - {count} and {max} placeholders are replaced with actual values
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling

import { computed, onBeforeUnmount, useId, ref, useAttrs, watch } from "vue";
import { compositeAria } from "./composite-aria";
import { useFormReset } from "./form-reset";
import { warnMissingName } from "./dev-warning";

// The caller's aria-* attributes belong to the control that takes focus, not to the wrapper (shared/composite-aria.ts).
defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        label?: string;
        /** The id of the inner control, for a <label for> such as Field's; a visible label then names it, and label is optional (tasks.md P85-T24). */
        inputId?: string;
        /** The id of a visible label (a heading, a legend) for the inner control, as its aria-labelledby (tasks.md P85-T24). */
        labelledBy?: string;
        /** Form field name, on the inner control, so a form submits what was typed. */
        name?: string;
        /** The id of the form the control belongs to, when the component is outside it. */
        form?: string;
        maxLength: number;
        counterTemplate?: string;
        /** Milliseconds of quiet before the counter's status takes the new count. */
        announceDelay?: number;
        rows?: number;
        placeholder?: string;
        required?: boolean;
        disabled?: boolean;
    }>(),
    {
        counterTemplate: "{count} / {max}",
        announceDelay: 1000,
        rows: undefined,
        placeholder: undefined,
        required: false,
        disabled: false,
    },
);

warnMissingName(
    "TextAreaInputWithCharacterCounter",
    props.label,
    props.inputId,
    props.labelledBy,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const modelValue = defineModel<string>({ default: "" });
const field = ref<HTMLInputElement | HTMLTextAreaElement | null>(null);
useFormReset(modelValue, field);

const counterId = `counter-${useId()}`;

const counterText = computed(() =>
    props.counterTemplate
        .replace("{count}", String(modelValue.value.length))
        .replace("{max}", String(props.maxLength)),
);

// The status takes the text only once typing has paused for announceDelay ms; the visible counter is aria-hidden.
const announced = ref(counterText.value);
let timer: ReturnType<typeof setTimeout> | undefined;
watch(counterText, (next) => {
    clearTimeout(timer);
    timer = setTimeout(() => (announced.value = next), props.announceDelay);
});
onBeforeUnmount(() => clearTimeout(timer));

const attrs = useAttrs() as Parameters<typeof compositeAria>[0];
const aria = () =>
    compositeAria(attrs, {
        label: props.label,
        inputId: props.inputId,
        labelledBy: props.labelledBy,
        describedBy: counterId,
    });
</script>

<template>
    <!-- TextAreaInputWithCharacterCounter.vue -->
    <div
        class="text-area-input-with-character-counter"
        v-bind="{ ...$attrs, ...aria().wrapper }"
    >
        <textarea
            :name="name"
            :form="form"
            :id="inputId"
            v-bind="aria().control"
            ref="field"
            v-model="modelValue"
            :maxlength="maxLength"
            :rows="rows"
            :placeholder="placeholder"
            :required="required"
            :disabled="disabled"
        ></textarea>
        <span :id="counterId">
            <span aria-hidden="true">{{ counterText }}</span>
            <span
                class="screen-reader-span"
                role="status"
                >{{ announced }}</span
            >
        </span>
    </div>
</template>
