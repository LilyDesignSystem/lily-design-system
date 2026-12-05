<script setup lang="ts">
// DrillList component
//
// One level of a DrillNav.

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
    <!-- DrillList.vue -->
    <ol
        class="drill-list"
        :aria-label="label"
    >
        <slot />
    </ol>
</template>
