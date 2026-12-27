// Show and hide a <dialog> as a real modal (tasks.md P14-T4), shared by dialog, alert-dialog, file-dialog,
// timeout-dialog, drawer, sheet and slide-out-drawer, the one copy in this catalog (tasks.md P50-T31); the same logic
// as the Svelte catalog's Dialog/modal.ts.
//
// `sync(open, modal)` opens the dialog with showModal() when `modal` (top layer, inert page behind, Tab trapped,
// Escape firing `cancel`), else with the `open` attribute, which is also the fallback where showModal is missing
// (jsdom). Opening moves focus to the first focusable descendant (as showModal does), else the dialog; closing
// returns focus to the element that had it when the dialog opened.

import { openerOf } from "./dialog-opener.js";
import { focusChosen, returnTarget, type DialogFocus } from "./dialog-options.js";
import { noteReturn, returnPoint } from "./modal-return.js";
import { popModal, pushModal } from "./modal-stack.js";

const FOCUSABLE = 'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])';

export class ModalDialogState {
    readonly #dialog: HTMLDialogElement;
    readonly #focus: DialogFocus;
    #opener: HTMLElement | null = null;
    // Whether this dialog is open as a modal, and whether showModal() opened it, for the stack (modal-stack.ts).
    #modal: { native: boolean } | null = null;

    /** `focus` is read when it is needed: the custom element itself, with its initialFocus and returnFocus properties. */
    constructor(dialog: HTMLDialogElement, focus: DialogFocus = {}) {
        this.#dialog = dialog;
        this.#focus = focus;
    }

    sync(open: boolean, modal = true): void {
        const dialog = this.#dialog;
        if (open && !dialog.open) {
            const from = openerOf(dialog.ownerDocument);
            this.#opener = from;
            noteReturn(dialog, () => returnTarget(this.#focus.returnFocus, from));
            const native = modal && dialog.isConnected && typeof dialog.showModal === "function";
            if (native) dialog.showModal();
            else dialog.setAttribute("open", "");
            // One stack for every modal: the ones beneath are inert, and without showModal the page behind is inert and
            // aria-hidden until the last such modal closes (modal-stack.ts; tasks.md P96-T31).
            if (modal) {
                this.#modal = { native };
                pushModal(dialog, native);
            }
            if (
                !focusChosen(dialog, this.#focus.initialFocus) &&
                !dialog.contains(document.activeElement)
            ) {
                (dialog.querySelector<HTMLElement>(FOCUSABLE) ?? dialog).focus();
            }
        } else if (!open && dialog.open) {
            // Only when focus is with this dialog: when another dialog is on top and holds focus, closing the one
            // beneath must leave focus where it is (tasks.md P85-T20).
            const active = document.activeElement;
            const hadFocus = !active || active === document.body || dialog.contains(active);
            this.#modal = null;
            popModal(dialog);
            if (typeof dialog.close === "function") dialog.close();
            else dialog.removeAttribute("open");
            const target = hadFocus
                ? returnPoint(returnTarget(this.#focus.returnFocus, this.#opener))
                : null;
            this.#opener = null;
            if (target && target !== document.body) target.focus();
        }
    }

    /**
     * Take an open modal off the stack while its element is out of the document (disconnectedCallback), so the page
     * behind gets its own values back; {@link restore} puts it back when the element returns.
     */
    release(): void {
        popModal(this.#dialog);
    }

    /** Put an open modal back on the stack after {@link release} (connectedCallback). */
    restore(): void {
        if (this.#modal && this.#dialog.open) pushModal(this.#dialog, this.#modal.native);
    }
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
