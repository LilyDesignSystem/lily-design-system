// Drawer component
//
// A panel that slides in from an edge of the viewport. It is modal (tasks.md P18-T6): the host <lily-drawer> wraps a
// native <dialog class="drawer"> (the lily-dialog pattern), opened with
// showModal() while the host has `open`. The browser then puts it in the
// top layer, makes the page behind it inert and keeps Tab inside it, so
// aria-modal="true" is true. Where showModal is missing (jsdom, very old
// engines) it falls back to the `open` attribute.
//
// Attributes:
//   open — presence-based boolean; bindable. Shows the dialog as a modal.
//   label — REQUIRED. Accessible name, via aria-label.
//   side — "left" | "right" | "top" | "bottom", default "left". Which
//     edge it enters from, exposed as data-side on the <dialog> for CSS.
//
// Keyboard: Escape (keydown or the native cancel event) closes it: removes
// the host `open` attribute and fires a bubbling, composed "lily-close"
// CustomEvent. Tab stays inside while it is open (showModal()). Opening
// moves focus inside; closing returns focus to the element that had focus
// when it opened.
//
// References:
//   - components/drawer/index.md (canonical contract)
//   - WAI-ARIA Dialog Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/

import { attachBackdropDismiss } from "../lib/dialog-options.js";
import { ModalDialogState, popupTakesEscape } from "../lib/modal-dialog.js";
import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

const HANDLED = new Set(["open", "label", "side", "close-on-backdrop"]);

export class Drawer extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["open", "label", "side"];
    }

    #dialog: HTMLDialogElement | null = null;
    #modal: ModalDialogState | null = null;

    connectedCallback(): void {
        if (this.#dialog) {
            this.#sync();
            return;
        }

        const dialog = document.createElement("dialog");
        dialog.className = rootClassName(this, "drawer");
        dialog.tabIndex = -1;
        dialog.setAttribute("aria-modal", "true");
        passThroughAttributes(this, dialog, HANDLED);
        dialog.addEventListener("keydown", this.#onKeydown);
        dialog.addEventListener("cancel", this.#onCancel);
        dialog.addEventListener("close", this.#onClose);
        // Off unless close-on-backdrop is set (tasks.md P85-T16).
        attachBackdropDismiss(dialog, () => {
            if (this.hasAttribute("close-on-backdrop")) this.#dismiss();
        });

        moveChildrenInto(this, dialog);
        this.appendChild(dialog);
        this.#dialog = dialog;
        this.#modal = new ModalDialogState(dialog);
        this.#sync();
    }

    disconnectedCallback(): void {
        this.#modal?.sync(false);
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #sync(): void {
        const dialog = this.#dialog;
        if (!dialog) return;
        const label = this.getAttribute("label");
        if (label !== null) dialog.setAttribute("aria-label", label);
        dialog.setAttribute("data-side", this.getAttribute("side") ?? "left");
        // This catalog's one open-and-focus helper (tasks.md P50-T31). A drawer opens only once it is in the document, so
        // showModal() can run; until then it stays closed rather than falling back to a non-modal `open`.
        this.#modal?.sync(this.hasAttribute("open") && this.isConnected);
    }

    #dismiss(): void {
        if (!this.hasAttribute("open")) return;
        this.removeAttribute("open");
        this.dispatchEvent(new CustomEvent("lily-close", { bubbles: true, composed: true }));
    }

    #onKeydown = (event: KeyboardEvent): void => {
        if (
            event.key !== "Escape" ||
            event.defaultPrevented ||
            popupTakesEscape(event.currentTarget as Element)
        )
            return;
        event.preventDefault();
        this.#dismiss();
    };

    #onCancel = (event: Event): void => {
        event.preventDefault();
        this.#dismiss();
    };

    // A <form method="dialog"> inside, or a consumer calling close(), closes the native dialog: keep `open` in step.
    #onClose = (): void => {
        // A reopen can land before this queued event, so follow only a dialog that is really closed.
        if (!this.#dialog?.open) this.#dismiss();
    };
}
