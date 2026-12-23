<script setup lang="ts">
import { computed, ref, useAttrs, watchPostEffect } from "vue";
import { attachSplitter, splitterPosition, splitterValue } from "./widget-keys";
import { warnMissingName } from "./dev-warning";

// Keep keyboard and pointer resizing attached across value updates. A new
// step or unit changes how movement is interpreted, so only those settings
// and the element itself should cause the handlers to be replaced.

const props = withDefaults(
    defineProps<{
        /** Accessible label. */
        label: string;
        /** Orientation of the split. */
        orientation?: "horizontal" | "vertical";
        /** Smallest position. */
        min?: number;
        /** Largest position. */
        max?: number;
        /** Positive arrow step. Hold Shift for ten steps. */
        step?: number;
        /**
         * Pixels per unit. With it a drag is relative to where it was pressed, so pressing does not jump; with 1 the value is in
         * CSS pixels. Without it the value is the pointer's place across the parent, as a percentage (tasks.md P85-T9).
         */
        unitSize?: number;
    }>(),
    {
        orientation: "vertical",
        min: 0,
        max: 100,
        step: 1,
        unitSize: undefined,
    },
);

/**
 * commit: the settled position, once per key press that moves it and once at the end of a pointer drag (pointerup,
 * pointercancel or lost capture). The place to save the layout (tasks.md P85-T9).
 */
const emit = defineEmits<{ commit: [value: number] }>();

/** Position, v-model. */
const value = defineModel<number>({ default: 50 });
const separator = ref<HTMLElement | null>(null);
const position = computed(() => splitterValue(value.value, props.min, props.max));

watchPostEffect((onCleanup) => {
    const node = separator.value;
    if (!node) return;
    onCleanup(
        attachSplitter(node, {
            step: props.step,
            unitSize: props.unitSize,
            onChange(next) {
                value.value = next;
            },
            onCommit: (next) => emit("commit", next),
        }),
    );
});
watchPostEffect(() => {
    separator.value?.style.setProperty(
        "--splitter-position",
        splitterPosition(position.value, props.unitSize),
    );
});

warnMissingName("Splitter", props.label, useAttrs()["aria-label"], useAttrs()["aria-labelledby"]);
</script>

<template>
    <!-- Splitter.vue -->
    <div
        class="splitter"
        ref="separator"
        role="separator"
        :aria-label="label"
        :aria-orientation="orientation"
        tabindex="0"
        :aria-valuenow="position"
        :aria-valuemin="min"
        :aria-valuemax="max"
    ></div>
</template>
