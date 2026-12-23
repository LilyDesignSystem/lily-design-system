<script setup lang="ts">
// FileTree component
//
// A headless WAI-ARIA APG tree for file/folder hierarchies. The consumer
// supplies <li role="treeitem" aria-expanded? aria-selected?> descendants
// (nested <ul role="group"> for folders). The root owns keyboard handling
// over the visible [role=treeitem] items with a ROVING TABINDEX (exactly
// one item has tabindex="0").
//
// Props:
//   label -- string, required. Accessible name via aria-label.
//   default slot -- tree items.
//   ...attrs -- fall through onto the root <ul>.
//
// Keyboard:
//   ArrowDown / ArrowUp -- next / previous visible item (clamped, no wrap)
//   ArrowRight -- closed folder opens; open folder moves to first child
//   ArrowLeft -- open folder closes; otherwise moves to the parent
//   Home / End -- first / last visible item
//   * -- expand all closed siblings at the focused level
//   printable characters -- typeahead on the item's own text
//   Enter / Space -- activate (click) the focused item
//
// Open/close is by toggling aria-expanded; consumer CSS hides the group of
// a closed folder.

import { attachFileTree } from "./file-tree-keys";
import { onBeforeUnmount, onMounted, ref, useAttrs } from "vue";
import { warnMissingName } from "./dev-warning";

const props = defineProps<{
    /** Accessible label. */
    label: string;
}>();

warnMissingName("FileTree", props.label, useAttrs()["aria-label"], useAttrs()["aria-labelledby"]);

const treeRef = ref<HTMLElement | undefined>(undefined);

let detach: (() => void) | undefined;
onMounted(() => {
    if (treeRef.value) detach = attachFileTree(treeRef.value);
});
onBeforeUnmount(() => detach?.());
</script>

<template>
    <!-- FileTree.vue -->
    <ul
        class="file-tree"
        role="tree"
        :aria-label="label"
        ref="treeRef"
    >
        <slot />
    </ul>
</template>
