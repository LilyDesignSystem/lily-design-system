<script setup lang="ts">
// HorizontalScroller component
//
// A horizontally scrollable region. Renders <div role="region"> with
// tabindex=0 so keyboard users can focus the area, and handles
// ArrowLeft / ArrowRight to scroll horizontally inside it. Pointer /
// touch scrolling is left to the browser's native overflow behaviour.
//
// Props:
//   label — string, required.
//   step  — number, default 100. Pixels to scroll per Arrow key press.
//
// Slots:
//   default — horizontally arranged content.
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides
//     overflow-x: auto + a flex/inline-flex track inside

import { scrollHorizontal } from "./horizontal-scroll";
import { useAttrs } from "vue";
import { warnMissingName } from "./dev-warning";

const props = withDefaults(
    defineProps<{
        /** Accessible label for the scrollable region. */
        label: string;
        /** Pixels to scroll per Arrow key press. */
        step?: number;
    }>(),
    {
        step: 100,
    },
);

warnMissingName(
    "HorizontalScroller",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);

function onKeyDown(event: KeyboardEvent) {
    scrollHorizontal(event.currentTarget as HTMLElement, event, props.step);
}
</script>

<template>
    <!-- HorizontalScroller.vue -->
    <div
        class="horizontal-scroller"
        role="region"
        :aria-label="label"
        tabindex="0"
        @keydown="onKeyDown"
    >
        <slot />
    </div>
</template>
