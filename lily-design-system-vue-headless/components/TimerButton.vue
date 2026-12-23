<script setup lang="ts">
// TimerButton component
//
// A button that auto-activates after a configurable countdown. The
// user can click it at any time to act immediately, or let the
// countdown reach zero to trigger the same action automatically.
//
// Props:
//   label    — string, required. Accessible label describing the action.
//   duration — number, required. Countdown duration in seconds.
//   disabled — boolean, default false. When true, the timer does not
//              start and clicks do nothing.
//   default slot — button content.
//
// Emits:
//   click — fired once when the button activates, manually or via timer.
//
// Accessibility:
//   - Native <button> semantics
//   - aria-label describes the action
//   - :aria-live="live" announces countdown updates without interruption
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - The component owns the timer; clears it on unmount and on activation

import { startButtonTimer } from "./timer-fieldset";
import { buttonCountdown, countdownSeconds } from "./button-countdown";
import { ref, onMounted, watch, useAttrs } from "vue";
import { warnMissingName } from "./dev-warning";

const props = withDefaults(
    defineProps<{
        /** aria-live politeness: "polite" (default), or "assertive" or "off". */
        live?: "assertive" | "polite" | "off";
        /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
        atomic?: boolean;
        /** Accessible label describing the action. */
        label: string;
        /** Countdown duration in seconds. */
        duration: number;
        /** Whether the button is disabled. */
        disabled?: boolean;
    }>(),
    {
        atomic: undefined,
        live: "polite",
        disabled: false,
    },
);

warnMissingName(
    "TimerButton",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

const emit = defineEmits<{
    (e: "click"): void;
}>();

const button = ref<HTMLButtonElement>();
const remainingSeconds = ref(countdownSeconds(props.duration));
const countdown = buttonCountdown(
    (seconds) => {
        remainingSeconds.value = seconds;
    },
    () => emit("click"),
);

onMounted(() => {
    watch(
        [() => props.duration, () => props.disabled],
        ([duration, disabled], _, onCleanup) => {
            if (button.value)
                onCleanup(startButtonTimer(button.value, duration, disabled, countdown.start));
        },
        { immediate: true, flush: "post" },
    );
});

function onClick(event: MouseEvent) {
    if (!event.defaultPrevented && !props.disabled && !button.value?.matches(":disabled"))
        countdown.fire();
}
</script>

<template>
    <!-- TimerButton.vue -->
    <button
        ref="button"
        type="button"
        class="timer-button"
        :aria-label="label"
        :aria-live="live"
        :aria-atomic="atomic === undefined ? undefined : atomic ? 'true' : 'false'"
        :data-remaining-seconds="remainingSeconds"
        :disabled="disabled"
        @click="onClick"
    >
        <slot />
    </button>
</template>
