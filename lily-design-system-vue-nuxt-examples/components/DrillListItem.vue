<script setup lang="ts">
// DrillListItem component
//
// One row of a DrillList: a link, a DrillBackButton, or a DrillButton and the DrillList it opens.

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
    <!-- DrillListItem.vue -->
    <li
        class="drill-list-item"
        :data-value="value"
    >
        <slot />
    </li>
</template>
