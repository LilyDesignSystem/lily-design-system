// AlertDialog component
//
// A native <dialog role="alertdialog"> for critical content requiring
// acknowledgment — distinct from Dialog by role and by NOT handling
// Escape itself: the canonical contract makes focus trapping and Escape
// the consumer's responsibility here, because an alert dialog's whole
// point is that dismissing it is a deliberate choice, not a reflex.
//
// Attributes:
//   open — presence-based boolean; bindable.
//   title — REQUIRED. Rendered in <p><strong>, referenced by
//     aria-labelledby.
//   description — optional. Rendered in a <p>, referenced by
//     aria-describedby when present.
//
// References:
//   - components/alert-dialog/index.md (canonical contract)

import {
    moveChildrenInto,
    passThroughAttributes,
    nextId,
    rootClassName,
    idTokens,
} from "../lib/dom-utils.js";
import type { FocusTarget } from "../lib/dialog-options.js";
import { ModalDialogState, popupTakesEscape } from "../lib/modal-dialog.js";

const HANDLED = new Set([
    "open",
    "title",
    "description",
    "heading-level",
    "dismissible",
    "aria-describedby",
]);

export class AlertDialog extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["open", "title", "description", "heading-level", "aria-describedby"];
    }

    /** Where focus goes on opening, instead of the first focusable element: an element or a function. Set it before opening. */
    declare initialFocus?: FocusTarget;
    /** Where focus goes on closing, instead of the element that opened it. */
    declare returnFocus?: FocusTarget;

    #dialog: HTMLDialogElement | null = null;
    #modal: ModalDialogState | null = null;
    #titleEl: HTMLElement | null = null;
    #descriptionEl: HTMLElement | null = null;
    #titleId = nextId("lily-alert-dialog-title");
    #descriptionId = nextId("lily-alert-dialog-description");

    connectedCallback(): void {
        if (this.#dialog) {
            this.#modal?.restore();
            return;
        }

        const dialog = document.createElement("dialog");
        dialog.className = rootClassName(this, "alert-dialog");
        dialog.setAttribute("role", "alertdialog");
        dialog.setAttribute("aria-modal", "true");
        dialog.setAttribute("aria-labelledby", this.#titleId);
        passThroughAttributes(this, dialog, HANDLED);

        const content = document.createElement("div");
        content.className = "alert-dialog-content";
        dialog.appendChild(content);

        this.#titleEl = document.createElement("p");
        content.appendChild(this.#titleEl);

        const descriptionEl = document.createElement("p");
        descriptionEl.className = "alert-dialog-description";
        descriptionEl.id = this.#descriptionId;
        content.appendChild(descriptionEl);
        this.#descriptionEl = descriptionEl;

        // The native cancel event (Escape under showModal()) closes it through the attribute.
        dialog.addEventListener("cancel", (event) => {
            event.preventDefault();
            this.#close();
        });
        dialog.addEventListener("keydown", (event) => {
            // An open popup inside takes the first Escape (tasks.md P76-T4).
            if (event.key !== "Escape" || event.defaultPrevented || popupTakesEscape(dialog))
                return;
            event.preventDefault();
            this.#close();
        });

        moveChildrenInto(this, content);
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

    // dismissible="false": a decision that must be answered with one of its buttons.
    #close(): void {
        if (!this.hasAttribute("open") || this.getAttribute("dismissible") === "false") return;
        this.removeAttribute("open");
        this.dispatchEvent(new CustomEvent("lily-close", { bubbles: true, composed: true }));
    }

    // heading-level (1 to 6) puts the title in the page's outline; without it, or with any other value, it is a paragraph.
    #syncTitle(): void {
        const level = this.getAttribute("heading-level") ?? "";
        const tag = /^[1-6]$/.test(level) ? `h${level}` : "p";
        const title = document.createElement(tag);
        title.className = "alert-dialog-title";
        title.id = this.#titleId;
        const words = tag === "p" ? title.appendChild(document.createElement("strong")) : title;
        words.textContent = this.getAttribute("title") ?? "";
        this.#titleEl?.replaceWith(title);
        this.#titleEl = title;
    }

    #sync(): void {
        const dialog = this.#dialog;
        if (!dialog) return;
        this.#syncTitle();
        const description = this.getAttribute("description");
        if (this.#descriptionEl) {
            this.#descriptionEl.textContent = description ?? "";
            this.#descriptionEl.hidden = description === null;
        }
        // The dialog's own description, then whatever the host adds.
        const describedBy = [
            ...(description === null ? [] : [this.#descriptionId]),
            ...idTokens(this.getAttribute("aria-describedby")),
        ];
        if (describedBy.length) dialog.setAttribute("aria-describedby", describedBy.join(" "));
        else dialog.removeAttribute("aria-describedby");
        this.#modal?.sync(this.hasAttribute("open"));
    }
}
