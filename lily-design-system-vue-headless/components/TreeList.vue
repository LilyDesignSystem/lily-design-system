<script setup lang="ts">
// TreeList component
//
// A headless hierarchical list using the ARIA tree role with full keyboard
// navigation. Renders a <ul> with role="tree" and manages focus movement
// between tree items using ArrowDown/ArrowUp with wrapping, plus Home/End
// to jump to first/last items. Commonly used for file browsers, organizational
// charts, nested data displays, or any hierarchical structure.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name for the tree via aria-label.
//   default slot. Tree item elements with role="treeitem".
//   ...restProps — additional HTML attributes spread onto the <ul>.
//
// Syntax:
//   <TreeList label="File browser">...</TreeList>
//
// Examples:
//   <!-- File browser tree view -->
//   <TreeList label="File browser">
//     <li role="treeitem" tabindex="0">Documents</li>
//     <li role="treeitem" tabindex="-1">Photos</li>
//     <li role="treeitem" tabindex="-1">Videos</li>
//   </TreeList>
//
// Keyboard:
//   - ArrowDown: move focus to the next tree item (wraps to first)
//   - ArrowUp: move focus to the previous tree item (wraps to last)
//   - Home: move focus to the first tree item
//   - End: move focus to the last tree item
//
// Accessibility:
//   - role="tree" identifies the container as a tree widget for hierarchical data
//   - :aria-label="label" provides an accessible name describing the tree
//
// Internationalization:
//   - The label prop accepts any translated string
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles -- consumer provides all styling
//   - Queries [role='treeitem'] descendants for keyboard navigation, skipping items inside a collapsed (aria-expanded=false) item
//   - Uses ref() for internal DOM reference
//
// References:
//   - WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/TreeList/
//   - WAI-ARIA tree role: https://www.w3.org/TR/wai-aria-1.2/#tree

import { ref } from "vue";
import { treeListKey } from "./tree-list-keys";

defineProps<{
    /** Accessible label. */
    label: string;
}>();

const treeRef = ref<HTMLElement | undefined>(undefined);

function onkeydown(event: KeyboardEvent) {
    if (treeRef.value) treeListKey(event, treeRef.value);
}
</script>

<template>
    <!-- TreeList.vue -->
    <ol
        class="tree-list"
        role="tree"
        :aria-label="label"
        ref="treeRef"
        @keydown="onkeydown"
    >
        <slot />
    </ol>
</template>
