<script setup lang="ts">
// TabBar component
//
// A headless tab bar container using the ARIA tablist role. It renders a <div>
// with role="tablist" and manages horizontal focus movement between tab buttons
// via ArrowLeft/ArrowRight keys. Each tab button controls a corresponding
// tabpanel. Commonly used for navigation between content sections.
//
// Props:
//   className — string, optional. CSS class name.
//   label — string, required. Accessible name applied via aria-label.
//   default slot. TabBarButton elements.
//   ...restProps — additional HTML attributes spread onto the <div>.
//
// Syntax:
//   <TabBar label="Settings">
//     <TabBarButton selected controls="panel-1">General</TabBarButton>
//   </TabBar>
//
// Examples:
//   <!-- Tab bar with multiple tabs -->
//   <TabBar label="Settings">
//     <TabBarButton :selected='activeTab === "general"' controls="panel-general"
//       @click='() => activeTab = "general"'>General</TabBarButton>
//     <TabBarButton :selected='activeTab === "advanced"' controls="panel-advanced"
//       @click='() => activeTab = "advanced"'>Advanced</TabBarButton>
//   </TabBar>
//
// Keyboard:
//   - ArrowRight: move focus to next tab, wrapping from last to first (ArrowLeft in right-to-left)
//   - ArrowLeft: move focus to previous tab, wrapping from first to last (ArrowRight in right-to-left)
//   - ArrowDown / ArrowUp instead, when aria-orientation is vertical; a disabled tab is passed over
//   - Home: move focus to the first tab
//   - End: move focus to the last tab
//
// Accessibility:
//   - role="tablist" identifies the container as a tab list widget
//   - aria-label provides an accessible name describing the tab bar purpose
//   - Child TabBarButton elements provide role="tab" with roving tabindex
//
// Internationalization:
//   - The label prop accepts any translated string
//   - All tab content comes through the default slot
//   - No hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Compound component: use with TabBarButton
//   - Uses horizontal (ArrowLeft/ArrowRight) navigation
//   - Arrow keys wrap around at boundaries
//
// References:
//   - WAI-ARIA Tabs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/

import { onBeforeUnmount, onMounted, onUpdated, ref, useAttrs } from "vue";
import { warnMissingName } from "./dev-warning";
import { attachTabs, syncTabStops } from "./widget-keys";

const props = defineProps<{
    /** Accessible label. */
    label: string;
}>();

warnMissingName("TabBar", props.label, useAttrs()["aria-label"], useAttrs()["aria-labelledby"]);

const barRef = ref<HTMLElement | undefined>(undefined);

// The keys are shared (tasks.md P50-T25): arrows swapped in right-to-left, Up and Down when aria-orientation is vertical, a disabled tab passed over.
let detach: (() => void) | undefined;
onMounted(() => {
    syncTabStops(barRef.value!, "tabs");
    detach = attachTabs(barRef.value!);
});
onUpdated(() => syncTabStops(barRef.value!, "tabs"));
onBeforeUnmount(() => detach?.());
</script>

<template>
    <!-- TabBar.vue -->
    <div
        class="tab-bar"
        role="tablist"
        :aria-label="label"
        ref="barRef"
    >
        <slot />
    </div>
</template>
