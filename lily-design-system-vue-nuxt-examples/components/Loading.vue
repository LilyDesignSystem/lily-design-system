<script setup lang="ts">
// Loading component
//
// A loading indicator with status role.
//
// Props:
//   label — string, optional. Accessible label via aria-label.
//   default slot — component content.
//
// Accessibility:
//   - role='status' on the wrapper
//   - aria-label exposes a screen-reader name when label is provided
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//
// References:
//   - HTML div element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div

withDefaults(
    defineProps<{
        /** aria-live politeness: "polite" (default), or "assertive" or "off". */
        live?: "assertive" | "polite" | "off";
        /** aria-atomic: true reads the whole region on a change, false only what changed; unset leaves it out. */
        atomic?: boolean;
        /** Optional accessible label set on aria-label. */
        label?: string;
    }>(),
    {
        atomic: undefined,
        live: "polite",
        label: undefined,
    },
);
</script>

<template>
    <!-- Loading.vue -->
    <div
        class="loading"
        role="status"
        :aria-live="live"
        :aria-atomic="atomic === undefined ? undefined : atomic ? 'true' : 'false'"
        :aria-label="label"
    >
        <slot />
    </div>
</template>
