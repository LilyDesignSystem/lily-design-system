<script setup lang="ts">
// SliderButton component
//
// A "slide to confirm" button. Keyboard users adjust the slider with
// Arrow Right / Arrow Left, jump to ends with Home / End, or activate
// immediately with Enter or Space (accessibility fallback).
// Pointer-drag styling and gesture handling are left to the consumer;
// this component models the keyboard fallback and the slider state.
//
// Props:
//   label    — string, required. Accessible label describing the action.
//   step     — number, default 10. Percent step per Arrow press.
//   disabled — boolean, default false.
//   default slot — visible label content.
//
// Emits:
//   confirm — fired when the slider reaches 100% (End / Enter / Space
//             also trigger this).
//
// Accessibility:
//   - role="slider" so assistive tech announces the position
//   - aria-valuenow / aria-valuemin / aria-valuemax expose the percent
//   - aria-label provides the accessible name
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling

import { slidePosition } from "./slide-keys";
import { ref, useAttrs, watch } from "vue";
import { warnMissingName } from "./dev-warning";

const props = withDefaults(
    defineProps<{
        /** Accessible label describing the confirmation action. */
        label: string;
        /** Percent step per Arrow Right / Arrow Left press. */
        step?: number;
        /** Whether the button is disabled. */
        disabled?: boolean;
    }>(),
    {
        step: 10,
        disabled: false,
    },
);

warnMissingName(
    "SliderButton",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const emit = defineEmits<{
    (e: "confirm"): void;
}>();

const position = ref(0);

watch(
    () => props.disabled,
    (disabled) => {
        if (disabled) position.value = 0;
    },
);

function onKeyDown(event: KeyboardEvent) {
    const next = slidePosition(
        event,
        event.currentTarget as HTMLButtonElement,
        position.value,
        props.step,
    );
    if (next === undefined) return;
    position.value = next === 100 ? 0 : next;
    if (next === 100) emit("confirm");
}
</script>

<template>
    <!-- SliderButton.vue -->
    <button
        type="button"
        role="slider"
        class="slider-button"
        :aria-label="label"
        :aria-valuenow="position"
        :aria-valuemin="0"
        :aria-valuemax="100"
        :disabled="disabled"
        @keydown="onKeyDown"
    >
        <slot />
    </button>
</template>
