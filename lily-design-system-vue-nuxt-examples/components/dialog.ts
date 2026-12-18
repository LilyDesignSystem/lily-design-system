// Open a <dialog> as a real modal (tasks.md P14-T4), shared by Dialog, AlertDialog, FileDialog, TimeoutDialog, Drawer,
// Sheet and SlideOutDrawer, the one copy in this catalog (tasks.md P50-T31); the same logic as the Svelte catalog's
// Dialog/modal.ts.
//
// `modalDialogRef()` returns a function ref for a `<dialog v-if="open" :ref="...">`: when the element mounts it is
// opened with showModal() (top layer, inert page behind, Tab trapped, Escape fires `cancel`), or with the `open`
// attribute when `modal()` is false or showModal is missing (jsdom). Focus moves to the first focusable descendant
// (as showModal does), else the dialog; when the element unmounts it is closed and focus returns to the opener.
import { nextTick } from "vue";
import { noteReturn, popModal, pushModal, returnPoint } from "./modal-stack";

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

/** Open `node`: modally where possible, then move focus inside. */
export function showDialog(node: HTMLDialogElement, modal = true): void {
    const native = modal && typeof node.showModal === "function";
    if (!node.open) {
        if (native) node.showModal();
        else node.setAttribute("open", "");
    }
    // One stack for every modal: the ones beneath are inert, and without showModal the page behind is inert and
    // aria-hidden until the last such modal closes (modal-stack.ts; tasks.md P96-T31).
    if (modal) pushModal(node, native);
    if (!node.contains(document.activeElement)) {
        (node.querySelector<HTMLElement>(FOCUSABLE) ?? node).focus();
    }
}

/** Close `node` if it is open. */
export function hideDialog(node: HTMLDialogElement): void {
    popModal(node);
    if (!node.open) return;
    if (typeof node.close === "function") node.close();
    else node.removeAttribute("open");
}

/** A function ref that opens the dialog on mount and closes it, returning focus, on unmount. */
export function modalDialogRef(modal: () => boolean = () => true): (el: unknown) => void {
    let current: HTMLDialogElement | null = null;
    let opener: HTMLElement | null = null;
    return (el: unknown) => {
        const node = el instanceof HTMLDialogElement ? el : null;
        if (node === current) return;
        if (current) {
            hideDialog(current);
            // Only when focus went with this dialog: when another dialog is on top and holds focus, closing the one
            // beneath must leave focus where it is (tasks.md P85-T20).
            const active = document.activeElement;
            const lost = !active || active === document.body || current.contains(active);
            const target = lost ? returnPoint(opener) : null;
            if (target && target !== document.body) target.focus();
            opener = null;
        }
        current = node;
        if (!node) return;
        const from = document.activeElement as HTMLElement | null;
        opener = from;
        noteReturn(node, () => from);
        if (node.isConnected) showDialog(node, modal());
        else void nextTick(() => current === node && showDialog(node, modal()));
    };
}

/**
 * Whether an open popover inside the dialog takes this Escape (tasks.md P76-T4a). A popover="auto" popup inside a modal,
 * such as a dropdown menu or a popover, is closed by the browser on Escape; the dialog's own Escape handler must then
 * leave the dialog open, so the first Escape closes the popup and only a second one closes the dialog. Where the
 * browser has no Popover API (jsdom) nothing can be popover-open, and `:popover-open` does not parse.
 */
export function popupTakesEscape(dialog: Element): boolean {
    for (const popup of dialog.querySelectorAll("[popover]")) {
        try {
            if (popup.matches(":popover-open")) return true;
        } catch {
            return false;
        }
    }
    return false;
}
