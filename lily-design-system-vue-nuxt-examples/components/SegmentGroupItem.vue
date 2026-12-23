<script setup lang="ts">
// SegmentGroupItem component
//
// SegmentGroup manages the tab stop and checks an enabled item on arrow navigation.
// Follow clicks to update application state for keyboard and pointer activation.
//
// References:
//   - WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radio/

withDefaults(
    defineProps<{
        /** Whether this segment is selected. */
        checked?: boolean;
        /** Value associated with this segment. */
        value?: string;
        /** Whether this segment is disabled. */
        disabled?: boolean;
    }>(),
    {
        checked: false,
        value: "",
        disabled: false,
    },
);
</script>

<template>
    <!-- SegmentGroupItem.vue -->
    <button
        class="segment-group-item"
        type="button"
        role="radio"
        :aria-checked="checked"
        :data-value="value"
        :tabindex="checked ? 0 : -1"
        :disabled="disabled"
    >
        <slot />
    </button>
</template>
