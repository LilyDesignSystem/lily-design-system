// TimeoutDialog component
//
// A native <dialog role="alertdialog"> warning users before session
// timeout. Unlike Dialog, this component does not auto-close on Escape —
// the canonical contract makes that a deliberate consumer choice (usually
// wired to "Stay signed in" or "Sign out"), so Escape only dispatches a
// "lily-cancel" CustomEvent, leaving the `open` attribute untouched.
//
// Attributes:
//   open — presence-based boolean; bindable.
//   title — REQUIRED. Rendered in <p><strong>, referenced by
//     aria-labelledby.
//   remaining-seconds — seconds remaining before timeout; exposed as
//     data-remaining-seconds on the rendered dialog so consumer CSS/JS can
//     show the countdown. The consumer drives the countdown clock and its
//     own action buttons (e.g. "Stay signed in", "Sign out") as children.
//
// References:
//   - components/timeout-dialog/index.md (canonical contract)

import {
    moveChildrenInto,
    nextId,
    passThroughAttributes,
    rootClassName,
} from "../lib/dom-utils.js";
import { ModalDialogState } from "../lib/modal-dialog.js";

const HANDLED = new Set(["open", "title", "remaining-seconds"]);

export class TimeoutDialog extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["open", "title", "remaining-seconds"];
    }

    #dialog: HTMLDialogElement | null = null;
    #modal: ModalDialogState | null = null;
    #titleEl: HTMLElement | null = null;
    #titleId = nextId("lily-timeout-dialog-title");

    connectedCallback(): void {
        if (this.#dialog) {
            this.#modal?.restore();
            return;
        }

        const dialog = document.createElement("dialog");
        dialog.className = rootClassName(this, "timeout-dialog");
        dialog.setAttribute("role", "alertdialog");
        dialog.setAttribute("aria-modal", "true");
        dialog.setAttribute("aria-labelledby", this.#titleId);
        passThroughAttributes(this, dialog, HANDLED);

        const titleEl = document.createElement("p");
        const strong = document.createElement("strong");
        strong.id = this.#titleId;
        titleEl.appendChild(strong);
        dialog.appendChild(titleEl);
        this.#titleEl = strong;

        dialog.addEventListener("keydown", this.#onKeydown);
        // The native cancel event (Escape under showModal()): reported like Escape, never closing on its own.
        dialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            this.dispatchEvent(new CustomEvent("lily-cancel", { bubbles: true, composed: true }));
        });

        moveChildrenInto(this, dialog);
        this.appendChild(dialog);
        this.#dialog = dialog;
        this.#modal = new ModalDialogState(dialog);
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
        if (this.#titleEl) this.#titleEl.textContent = this.getAttribute("title") ?? "";
        const remaining = this.getAttribute("remaining-seconds");
        if (remaining !== null) dialog.setAttribute("data-remaining-seconds", remaining);
        else dialog.removeAttribute("data-remaining-seconds");
        this.#modal?.sync(this.hasAttribute("open"));
    }

    #onKeydown = (event: KeyboardEvent): void => {
        if (event.key !== "Escape" || event.defaultPrevented) return;
        event.preventDefault();
        this.dispatchEvent(new CustomEvent("lily-cancel", { bubbles: true, composed: true }));
    };
}
