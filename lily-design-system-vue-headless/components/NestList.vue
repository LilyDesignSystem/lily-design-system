<script setup lang="ts">
// NestList component
//
// One level of a NestNav.

withDefaults(
    defineProps<{
        /** Accessible name of this level. */
        label?: string;
    }>(),
    {
        label: undefined,
    },
);
</script>

<template>
    <!-- NestList.vue -->
    <ol
        class="nest-list"
        :aria-label="label"
    >
        <slot />
    </ol>
</template>
