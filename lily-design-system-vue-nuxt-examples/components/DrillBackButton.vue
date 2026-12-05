<script setup lang="ts">
// DrillBackButton component
//
// Goes one level up. Hidden in the top level.

withDefaults(
    defineProps<{
        /** Accessible name, when the visible words do not say where it goes. */
        label?: string;
    }>(),
    {
        label: undefined,
    },
);
</script>

<template>
    <!-- DrillBackButton.vue -->
    <button
        type="button"
        class="drill-back-button"
        :aria-label="label"
    >
        <slot />
    </button>
</template>
