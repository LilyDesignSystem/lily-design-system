<script setup lang="ts">
// CharacterCounter component
//
// A headless character counter that displays real-time character count
// information for a text input. Renders a <span> holding the visible count, hidden
// from assistive technology, and a visually hidden role="status" that takes
// the same text once typing pauses (announceDelay), so a run of keystrokes is
// announced once, as GOV.UK's character count does. Shows "count / max" when a maximum is provided, or just the count
// otherwise. Used alongside text inputs with character limits such as tweets,
// SMS fields, form fields, or bios.
//
// Props:
//   className — string, optional. CSS class name.
//   count — number, default 0. Current character count.
//   max — number, optional. Maximum allowed characters; enables remaining/over-limit tracking.
//   label — string, optional. Accessible label for the status via aria-label.
//   announceDelay — number, default 1000. Milliseconds of quiet before the status takes the new count.
//   ...restProps — additional HTML attributes spread onto the <span>.
//
// Syntax:
//   <CharacterCounter :count="text.length" :max="280" label="Characters" />
//
// Examples:
//   <!-- Counter with maximum limit -->
//   <CharacterCounter :count="text.length" :max="280" label="Character count" />
//
//   <!-- Counter without maximum (just shows count) -->
//   <CharacterCounter :count="text.length" label="Characters typed" />
//
// Keyboard:
//   None — this component is a passive status display.
//
// Accessibility:
//   - .character-counter-text is the visible count, aria-hidden="true"
//   - .character-counter-status (also .screen-reader-span) is role="status", updated announceDelay ms after the count
//     stops changing: one announcement for a run of keystrokes
//   - aria-label provides context for what the counter represents
//   - data-count, data-max, data-remaining, data-over-limit for CSS selectors
//
// Internationalization:
//   - Label text comes through the label prop; no hardcoded strings
//   - Display format is "count / max" — consumer can override via CSS or wrapper
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - data-over-limit attribute is only present when count exceeds max
//   - Uses computed() for computed remaining and overLimit values
//
// References:
//   - WAI-ARIA Status Role: https://www.w3.org/TR/wai-aria-1.2/#status

import { computed, onBeforeUnmount, ref, watch } from "vue";
import type { TextLength } from "./text-length";

const props = withDefaults(
    defineProps<{
        /** Current character count */
        count?: number;
        /** Maximum allowed characters (optional) */
        max?: number;
        /** Accessible label for the status */
        label?: string;
        /** Milliseconds of quiet before the status takes the new count */
        announceDelay?: number;
        /** The count from which the counter speaks: below it the status is empty and data-below-threshold is set. */
        threshold?: number;
        /**
         * Your words for the count, such as "12 characters left" or "3 characters too many", given the shape measureText
         * returns. Without it the text is "count / max", numbers only.
         */
        format?: (measure: TextLength) => string;
    }>(),
    {
        count: 0,
        max: undefined,
        label: undefined,
        announceDelay: 1000,
        threshold: undefined,
        format: undefined,
    },
);

const remaining = computed(() => (props.max != null ? props.max - props.count : undefined));

const overLimit = computed(() => props.max != null && props.count > props.max);

const belowThreshold = computed(() => props.threshold != null && props.count < props.threshold);

const displayText = computed(() => {
    const { count, max, format } = props;
    if (format) return format({ count, max, remaining: remaining.value, over: overLimit.value });
    return max != null ? `${count} / ${max}` : `${count}`;
});
// What the status should say: nothing below the threshold.
const statusText = computed(() => (belowThreshold.value ? "" : displayText.value));

// The status takes the text only once the count has stopped changing for announceDelay ms, so a run of keystrokes is
// announced once, as GOV.UK's character count does. The visible count is hidden from assistive technology.
const announced = ref(statusText.value);
let timer: ReturnType<typeof setTimeout> | undefined;
watch(statusText, (next) => {
    clearTimeout(timer);
    if (next === announced.value) return;
    timer = setTimeout(() => (announced.value = next), props.announceDelay);
});
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
    <!-- CharacterCounter.vue -->
    <span
        class="character-counter"
        :data-count="count"
        :data-max="max"
        :data-remaining="remaining"
        :data-over-limit="overLimit || undefined"
        :data-below-threshold="belowThreshold || undefined"
    >
        <span
            class="character-counter-text"
            aria-hidden="true"
            >{{ displayText }}</span
        >
        <span
            class="character-counter-status screen-reader-span"
            role="status"
            :aria-label="label"
            >{{ announced }}</span
        >
    </span>
</template>
