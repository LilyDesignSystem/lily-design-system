<script setup lang="ts">
// QuickExitLink component (Vue)
//
// A link that leaves the page at once for a safe site, for a person who may be at risk from someone who can see their
// screen. Activating it calls onExit, then replaces the current history entry with href, so Back does not return.
// With shortcut (the default), Shift pressed on its own three times leaves from anywhere on the page.
// The logic is shared/quick-exit.ts. See components/quick-exit-link/AGENTS.md.

import { onBeforeUnmount, watchEffect } from "vue";
import { quickExit, watchShiftShortcut } from "./quick-exit";

defineOptions({ inheritAttrs: false });

const props = withDefaults(
    defineProps<{
        /** The safe page to leave for. */
        href: string;
        /** aria-label when the visible text alone is not enough. */
        label?: string;
        /** Leave when Shift is pressed on its own three times in a row. */
        shortcut?: boolean;
    }>(),
    { label: undefined, shortcut: true },
);
const emit = defineEmits<{ (event: "exit"): void }>();

function leave(): void {
    quickExit(props.href, () => emit("exit"));
}

let watched: { destroy(): void } | undefined;
watchEffect(() => {
    watched?.destroy();
    watched =
        props.shortcut && typeof document !== "undefined"
            ? watchShiftShortcut(document, leave)
            : undefined;
});
onBeforeUnmount(() => watched?.destroy());
</script>

<template>
    <!-- QuickExitLink.vue -->
    <a
        class="quick-exit-link"
        :href="href"
        rel="nofollow noreferrer"
        :aria-label="label"
        v-bind="$attrs"
        @click.prevent="leave"
        ><slot
    /></a>
</template>
