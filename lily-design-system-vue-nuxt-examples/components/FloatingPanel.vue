<script setup lang="ts">
import { shallowRef } from "vue";
import { toggleOpened, usePopoverState } from "./popover";
// FloatingPanel component
//
// A floating panel container that overlays page content, typically used for tooltips,
// popovers, dropdown menus, or contextual UI. It stays in the DOM and is shown while
// open is true. Consumers are responsible
// for positioning the panel relative to a trigger element using their own CSS.
//
// Props:
//   className — string, optional. CSS class name.
//   open — boolean, default false (v-model:open). Whether the panel is visible.
//   label — string, required. Accessible name for the panel region via aria-label.
//   default slot. Panel content to render inside.
//   ...restProps — additional HTML attributes spread onto the div.
//
// Syntax:
//   <FloatingPanel :open="showPanel" label="Options">...</FloatingPanel>
//
// Examples:
//   <!-- Conditionally shown options panel -->
//   <FloatingPanel :open="showPanel" label="Options">
//     <p>Panel content</p>
//   </FloatingPanel>
//
//   <!-- Floating filter panel -->
//   <FloatingPanel :open="filtersVisible" label="Filters">
//     <form>...</form>
//   </FloatingPanel>
//
// Keyboard:
//   - None — this is a passive container; consumers should implement focus management and Escape-to-close as needed
//
// Accessibility:
//   - role="region" identifies the panel as a landmark region
//   - aria-label provides an accessible name for the region
//
// Internationalization:
//   - The label prop allows localized accessible names; no hardcoded user-facing strings
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling and positioning
//   - A popover="manual" element, shown and hidden through the Popover API
//
// References:
//   - WAI-ARIA Disclosure Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/

defineProps<{
    /** Accessible name. */
    label: string;
}>();
// v-model:open: a button with popovertarget opens and closes a manual popover too (tasks.md P96-T58).
const open = defineModel<boolean>("open", { default: false });
const panelEl = shallowRef<HTMLElement | null>(null);
usePopoverState(panelEl, open);
</script>

<template>
    <!-- FloatingPanel.vue -->
    <div
        ref="panelEl"
        popover="manual"
        @toggle="open = toggleOpened($event)"
        class="floating-panel"
        role="region"
        :aria-label="label"
    >
        <slot />
    </div>
</template>
