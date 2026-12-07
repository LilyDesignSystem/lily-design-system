<script setup lang="ts">
// NestBackButton component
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
    <!-- NestBackButton.vue -->
    <button
        type="button"
        class="nest-back-button"
        :aria-label="label"
    >
        <slot />
    </button>
</template>
