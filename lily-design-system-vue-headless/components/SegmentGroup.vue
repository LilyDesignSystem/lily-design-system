<script setup lang="ts">
import { onBeforeUnmount, onMounted, onUpdated, ref, useAttrs } from "vue";
import { attachRadioGroup, syncTabStops } from "./widget-keys";
import { warnMissingName } from "./dev-warning";
// SegmentGroup component
//
// SegmentGroup manages the tab stop and checks an enabled item on arrow navigation.
// Follow clicks to update application state for keyboard and pointer activation.
//
// References:
//   - WAI-ARIA Radio Group Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/radio/

const props = defineProps<{
    /** Accessible label. */
    label: string;
}>();

warnMissingName(
    "SegmentGroup",
    props.label,
    useAttrs()["aria-label"],
    useAttrs()["aria-labelledby"],
);
const rootRef = ref<HTMLElement | null>(null);
let detach: (() => void) | undefined;
onMounted(() => {
    detach = attachRadioGroup(rootRef.value!);
});
onUpdated(() => syncTabStops(rootRef.value!, "radio"));
onBeforeUnmount(() => detach?.());
</script>

<template>
    <!-- SegmentGroup.vue -->
    <div
        class="segment-group"
        ref="rootRef"
        role="radiogroup"
        :aria-label="label"
    >
        <slot />
    </div>
</template>
