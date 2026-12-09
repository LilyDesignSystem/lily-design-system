<script setup lang="ts">
// SortableList component (Vue)
//
// an ordered list the person can reorder with move up and move down buttons, without dragging. An <ol> named by label, holding SortableListItem children; the consumer owns the order. See
// components/sortable-list/AGENTS.md.
import { useAttrs } from "vue";
import { warnMissingName } from "./dev-warning";

const props = defineProps<{
    /** The list's name. */
    label: string;
}>();

warnMissingName(
    "SortableList",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);
</script>

<template>
    <!-- SortableList.vue -->
    <ol
        class="sortable-list"
        :aria-label="props.label"
    >
        <slot />
    </ol>
</template>
