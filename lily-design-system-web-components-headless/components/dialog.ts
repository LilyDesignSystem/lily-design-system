// Dialog component
//
// A native <dialog>. When `modal` is true (default), calls `.showModal()`
// via ModalDialogState for top-layer modality, native focus trapping, and
// focus return to the opener (falling back to the `open` attribute when
// `.showModal()` is unavailable, such as in jsdom). Non-modal dialogs use
// the `open` attribute directly.
//
// Attributes:
//   open — presence-based boolean; bindable (`el.toggleAttribute("open")`
//     works both ways: setting/removing it shows/hides the dialog, and
//     the component's own close paths (Escape) remove it in turn).
//   label — accessible name, via aria-label. Required unless aria-labelledby names the dialog from a visible
//     heading inside it; an empty label renders no aria-label.
//   modal — "true" | "false", default true (absent = true). Controls
//     whether aria-modal is rendered at all; when false, aria-modal is
//     omitted entirely rather than set to "false".
//   dismissible — "true" | "false", default true. "false" leaves the dialog open on Escape and the native cancel
//     request, for a mandatory action; the caller closes it by removing `open` (tasks.md P85-T20).
//
// Keyboard: Escape closes (removes the `open` attribute) and fires a
// bubbling, composed "lily-close" CustomEvent.
//
// References:
//   - components/dialog/index.md (canonical contract)

import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { attachBackdropDismiss, type FocusTarget } from "../lib/dialog-options.js";
import { ModalDialogState, popupTakesEscape } from "../lib/modal-dialog.js";

const HANDLED = new Set(["open", "label", "modal", "dismissible", "close-on-backdrop"]);

export class Dialog extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["open", "label", "modal", "dismissible"];
    }

    /** Where focus goes on opening, instead of the first focusable element: an element or a function. Set it before opening. */
    declare initialFocus?: FocusTarget;
    /** Where focus goes on closing, instead of the element that opened it. */
    declare returnFocus?: FocusTarget;

    #dialog: HTMLDialogElement | null = null;
    #modal: ModalDialogState | null = null;

    connectedCallback(): void {
        if (this.#dialog) {
            this.#modal?.restore();
            return;
        }

        const dialog = document.createElement("dialog");
        dialog.className = rootClassName(this, "dialog");
        dialog.tabIndex = -1;
        passThroughAttributes(this, dialog, HANDLED);
        dialog.addEventListener("keydown", this.#onKeydown);
        dialog.addEventListener("cancel", this.#onCancel);
        // Off unless close-on-backdrop is set; #close refuses when dismissible is "false" (tasks.md P85-T16).
        attachBackdropDismiss(dialog, () => {
            if (this.hasAttribute("close-on-backdrop")) this.#close();
        });

        moveChildrenInto(this, dialog);
        this.appendChild(dialog);
        this.#dialog = dialog;
        this.#modal = new ModalDialogState(dialog, this);
        this.#sync();
    }

    // Out of the document, an open modal leaves the stack, so the page behind it is given back (tasks.md P96-T31).
    disconnectedCallback(): void {
        this.#modal?.release();
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #sync(): void {
        const dialog = this.#dialog;
        if (!dialog) return;
        const label = this.getAttribute("label");
        if (label) dialog.setAttribute("aria-label", label);
        else dialog.removeAttribute("aria-label");
        const modal = this.getAttribute("modal") !== "false";
        if (modal) dialog.setAttribute("aria-modal", "true");
        else dialog.removeAttribute("aria-modal");
        this.#modal?.sync(this.hasAttribute("open"), modal);
    }

    // The native cancel event (Escape under showModal()): close through the attribute, as Escape does.
    #onCancel = (event: Event): void => {
        event.preventDefault();
        this.#close();
    };

    #close(): void {
        if (!this.hasAttribute("open") || this.getAttribute("dismissible") === "false") return;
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
        this.#close();
    };
}
