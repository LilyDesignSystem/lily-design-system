<script setup lang="ts">
import { useAttrs } from "vue";
import { warnMissingName } from "./dev-warning";
// ScrollArea component
//
// A headless scrollable container that provides keyboard accessibility for
// overflowing content. Renders a focusable <div> region so keyboard users can
// scroll through long lists, code blocks, chat messages, or data tables using
// standard scrolling keys without needing a mouse.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name for the scrollable region via aria-label.
//   default slot. Scrollable content to render inside the container.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <ScrollArea label="Scrollable content">
//     <p>Long content...</p>
//   </ScrollArea>
//
// Examples:
//   <!-- Chat messages area -->
//   <ScrollArea label="Chat messages">
//     <p v-for="(msg, i) in messages" :key="i">{{ msg }}</p>
//   </ScrollArea>
//
//   <!-- Code block with custom styling -->
//   <ScrollArea label="Source code" style="overflow:auto; max-height:300px;">
//     <pre><code>{{ source }}</code></pre>
//   </ScrollArea>
//
// Keyboard:
//   - Tab: moves focus to the scroll area container
//   - Arrow Up/Down: scrolls content vertically (native browser behavior)
//   - Arrow Left/Right: scrolls content horizontally (native browser behavior)
//   - Page Up/Down: scrolls by one page (native browser behavior)
//   - Home/End: scrolls to beginning or end (native browser behavior)
//
// Accessibility:
//   - role="region" identifies the container as a landmark
//   - aria-label describes what content is scrollable
//   - tabindex="0" makes the container keyboard-focusable for scrolling
//
// Internationalization:
//   - The label prop externalizes the accessible label string
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Consumer must apply CSS overflow and dimension properties for actual scrolling
//   - No internal scroll logic — relies on native browser scroll behavior
//
// References:
//   - WAI-ARIA Region Role: https://www.w3.org/TR/wai-aria-1.2/#region
//   - WCAG 2.1 Reflow: https://www.w3.org/WAI/WCAG21/Understanding/reflow.html

const props = defineProps<{
    /** Accessible label. */
    label: string;
}>();

warnMissingName("ScrollArea", props.label, useAttrs()["aria-label"], useAttrs()["aria-labelledby"]);
</script>

<template>
    <!-- ScrollArea.vue -->
    <div
        class="scroll-area"
        role="region"
        :aria-label="label"
        tabindex="0"
    >
        <slot />
    </div>
</template>
