<script setup lang="ts">
// Drawer component
//
// A panel that slides in from an edge of the viewport, typically used for
// navigation menus, filters, or supplementary content. Renders conditionally
// based on the open state as a native <dialog> opened with showModal(), so it is
// really modal. The side prop indicates which edge via a
// data-side attribute for consumer positioning and animation styles.
//
// Props:
//   className — string, optional. CSS class name.
//   open — boolean, default false. Whether the drawer is visible; bindable.
//   label — string, required. Accessible name for the drawer.
//   side — "left" | "right" | "top" | "bottom", default "left". Edge the drawer enters from.
//   closeOnBackdrop — boolean, default false. A click on the backdrop closes it; a selection dragged out of it does not.
//   default slot. Drawer content.
//   ...restProps — additional HTML attributes spread onto the <dialog>.
//
// Syntax:
//   <Drawer label="Nav" v-model:open side="left">Content</Drawer>
//
// Examples:
//   <!-- Navigation drawer from left -->
//   <Drawer label="Navigation" v-model:open side="left">
//     <nav>...</nav>
//   </Drawer>
//
//   <!-- Filters drawer from right -->
//   <Drawer label="Filters" v-model:open="showFilters" side="right">
//     <form>...</form>
//   </Drawer>
//
// Keyboard:
//   - Escape: closes the drawer (keydown or the native cancel event)
//   - Tab: stays inside while open (showModal())
//
// Accessibility:
//   - role="dialog" provided natively by the <dialog> element
//   - aria-label provides the accessible name
//   - aria-modal="true" is true: showModal() makes the page behind inert and traps Tab
//   - focus moves inside on open and returns to the opener on close
//   - tabindex="-1" allows programmatic focus management
//   - data-side attribute conveys position for consumer styling
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses defineModel() on open for two-way state binding
//   - Drawer is removed from DOM when open is false
//   - Consumer uses data-side for positioning CSS
//
// References:
//   - WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/

import { useAttrs } from "vue";
import { modalDialogRef, popupTakesEscape } from "./dialog";
import { warnMissingName } from "./dev-warning";

const props = withDefaults(
    defineProps<{
        /** Accessible name for the drawer. */
        label: string;
        /** Edge the drawer enters from. */
        side?: "left" | "right" | "top" | "bottom";
        /**
         * Whether a click on the backdrop closes it. Off by default; a press must start and end outside the box (tasks.md P85-T16).
         */
        closeOnBackdrop?: boolean;
    }>(),
    {
        side: "left",
        closeOnBackdrop: false,
    },
);

warnMissingName("Drawer", props.label, useAttrs()["aria-label"], useAttrs()["aria-labelledby"]);

const open = defineModel<boolean>("open", { default: false });

function onkeydown(event: KeyboardEvent) {
    if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !popupTakesEscape(event.currentTarget as Element)
    ) {
        event.preventDefault();
        open.value = false;
    }
}

// A real modal, by this catalog's one open-and-focus helper (dialog.ts; tasks.md P50-T31): showModal() puts the
// <dialog> in the top layer, makes the page behind it inert and traps Tab; focus moves inside on open and returns to
// the element that had it once the panel closes. A function ref, so it runs as the element mounts and unmounts.
const setDialog = modalDialogRef(undefined, undefined, () => {
    if (props.closeOnBackdrop) open.value = false;
});

function oncancel(event: Event) {
    event.preventDefault();
    open.value = false;
}
// A dialog already taken out of the page closes late; ignore it (tasks.md P85-T20).
function onclose(event: Event) {
    if ((event.currentTarget as Element).isConnected) open.value = false;
}
</script>

<template>
    <!-- Drawer.vue -->
    <dialog
        v-if="open"
        :ref="setDialog"
        class="drawer"
        tabindex="-1"
        :aria-label="label"
        aria-modal="true"
        :data-side="side"
        @keydown="onkeydown"
        @cancel="oncancel"
        @close="onclose"
    >
        <slot />
    </dialog>
</template>
