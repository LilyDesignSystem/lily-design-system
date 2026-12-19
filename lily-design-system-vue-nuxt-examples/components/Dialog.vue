<script setup lang="ts">
import { useAttrs } from "vue";
import { modalDialogRef, popupTakesEscape } from "./dialog";
import type { FocusTarget } from "./dialog-options";
import { warnMissingName } from "./dev-warning";
// Dialog component
//
// A modal or non-modal dialog that overlays the main interface to communicate
// information or prompt users for input. Uses the native <dialog> element with
// conditional rendering. Common use cases include confirmations, alerts, forms,
// settings, and any interaction requiring focused user attention.
//
// Props:
//   className — string, optional. CSS class name.
//   open — boolean, default false. Whether the dialog is visible; bindable.
//   label — string. Accessible name for the dialog. Required unless aria-labelledby names it from a visible
//     heading inside it; an empty label renders no aria-label.
//   modal — boolean, default true. Whether the dialog behaves as a modal.
//   dismissible — boolean, default true. When false, Escape and the native cancel request leave the dialog open,
//     for a mandatory action; the caller closes it by setting open to false.
//   initialFocus — element or function, optional. Where focus goes on opening, instead of the first focusable element.
//   returnFocus — element or function, optional. Where focus goes on closing, instead of the element that opened it.
//   closeOnBackdrop — boolean, default false. A click on the backdrop closes it; a selection dragged out of it does not.
//   default slot. Dialog body content.
//   ...restProps — additional HTML attributes spread onto the <dialog> element.
//
// Syntax:
//   <Dialog label="Confirm" v-model:open>Content here</Dialog>
//
// Examples:
//   <!-- Confirmation dialog -->
//   <Dialog label="Confirm action" v-model:open="showDialog">
//     <p>Are you sure you want to proceed?</p>
//     <button @click="() => showDialog = false">Cancel</button>
//     <button @click="() => { handleConfirm(); showDialog = false; }">Confirm</button>
//   </Dialog>
//
//   <!-- Non-modal dialog -->
//   <Dialog label="Notification" v-model:open="showNotice" :modal="false">
//     <p>Your file has been saved.</p>
//   </Dialog>
//
// Keyboard:
//   - Escape: closes the dialog by setting open to false
//
// Accessibility:
//   - role="dialog" provided natively by the <dialog> element
//   - aria-label provides the accessible name
//   - aria-modal="true" when modal prop is true, indicating focus trap
//   - tabindex="-1" allows the dialog to receive focus for keyboard events
//
// Internationalization:
//   - The label prop accepts any string; consumers provide localized text
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - Uses defineModel() on open for two-way state binding
//   - Dialog is removed from DOM entirely when open is false
//   - A modal dialog is opened with .showModal() (dialog.ts): top layer, inert page, Tab trapped; a non-modal one
//     with the open attribute. The native cancel (Escape) and close events keep open in step; focus returns on close.
//
// References:
//   - WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/
//   - MDN dialog element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/dialog
//   - WAI-ARIA dialog role: https://www.w3.org/TR/wai-aria-1.2/#dialog

const props = withDefaults(
    defineProps<{
        /** Accessible name for the dialog. Required unless aria-labelledby names it. */
        label?: string;
        /** Whether the dialog is modal. */
        modal?: boolean;
        /** When false, Escape and the native cancel request do not close it. */
        dismissible?: boolean;
        /** Where focus goes on opening, instead of the first focusable element. */
        initialFocus?: FocusTarget;
        /** Where focus goes on closing, instead of the element that opened it. */
        returnFocus?: FocusTarget;
        /**
         * Whether a click on the backdrop closes it. Off by default; a press must start and end outside the box, and it never
         * closes when `dismissible` is false (tasks.md P85-T16).
         */
        closeOnBackdrop?: boolean;
    }>(),
    {
        label: undefined,
        modal: true,
        dismissible: true,
        initialFocus: undefined,
        returnFocus: undefined,
        closeOnBackdrop: false,
    },
);

warnMissingName("Dialog", props.label, useAttrs()["aria-label"], useAttrs()["aria-labelledby"]);

const open = defineModel<boolean>("open", { default: false });

const dialogRef = modalDialogRef(
    () => props.modal,
    () => props,
    () => {
        if (props.closeOnBackdrop && props.dismissible) open.value = false;
    },
);

function oncancel(event: Event) {
    event.preventDefault();
    if (props.dismissible) open.value = false;
}

// A dialog already taken out of the page closes late: its close event must not reach the binding, which may by then
// belong to a dialog opened in its place (tasks.md P85-T20).
function onclose(event: Event) {
    if ((event.currentTarget as Element).isConnected) open.value = false;
}

// An open popover inside the dialog takes the first Escape (tasks.md P76-T4a): the browser closes it, and the dialog stays.
function onkeydown(event: KeyboardEvent) {
    if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !popupTakesEscape(event.currentTarget as Element)
    ) {
        event.preventDefault();
        if (props.dismissible) open.value = false;
    }
}
</script>

<template>
    <!-- Dialog.vue -->
    <dialog
        v-if="open"
        :ref="dialogRef"
        class="dialog"
        tabindex="-1"
        :aria-label="label || undefined"
        :aria-modal="modal || undefined"
        @keydown="onkeydown"
        @cancel="oncancel"
        @close="onclose"
    >
        <slot />
    </dialog>
</template>
