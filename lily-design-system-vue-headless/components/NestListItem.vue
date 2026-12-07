<script setup lang="ts">
// NestListItem component
//
// One row of a NestList: a link, a NestBackButton, or a NestButton and the NestList it opens.

withDefaults(
    defineProps<{
        /** The row's name in the path; a name is generated without one. */
        value?: string;
    }>(),
    {
        value: undefined,
    },
);
</script>

<template>
    <!-- NestListItem.vue -->
    <li
        class="nest-list-item"
        :data-value="value"
    >
        <slot />
    </li>
</template>
