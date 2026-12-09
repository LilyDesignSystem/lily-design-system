// LightboxDialog — a modal dialog that shows one picture at full size, with a close button and optional previous and
// next buttons for a gallery. The host <lily-lightbox-dialog> wraps a native <dialog> opened with showModal() while
// the host has `open`, so the page behind is inert, Tab stays inside, Escape closes and focus returns to the opener.
// Previous and next only report: `previous` and `next` events (and onPrevious / onNext properties); the consumer
// swaps the picture and the label. ArrowLeft and ArrowRight are previous and next, swapped in right-to-left.
//
// Attributes: open, label, close-label (required), previous-label, next-label.
// Children: the picture; a child with the `caption` attribute is the caption. Closing dispatches `lily-close`.

import { ModalDialogState } from "../lib/modal-dialog.js";
import { passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

const HANDLED = new Set(["open", "label", "close-label", "previous-label", "next-label"]);

export class LightboxDialog extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["class", "open", "label", "close-label", "previous-label", "next-label"];
    }

    onPrevious: (() => void) | undefined;
    onNext: (() => void) | undefined;

    #dialog: HTMLDialogElement | null = null;
    #modal: ModalDialogState | null = null;
    #parts: Record<"close" | "previous" | "next" | "caption", HTMLElement> | null = null;

    connectedCallback(): void {
        if (this.#dialog) {
            this.#sync();
            return;
        }
        const dialog = document.createElement("dialog");
        dialog.tabIndex = -1;
        dialog.setAttribute("aria-modal", "true");
        passThroughAttributes(this, dialog, HANDLED);
        dialog.addEventListener("keydown", this.#onKeydown);
        dialog.addEventListener("cancel", this.#onCancel);
        dialog.addEventListener("close", this.#onClose);

        const button = (name: string, onClick: () => void) => {
            const el = document.createElement("button");
            el.type = "button";
            el.className = `lightbox-dialog-${name}`;
            el.addEventListener("click", onClick);
            return el;
        };
        const close = button("close", () => this.#dismiss());
        const figure = document.createElement("figure");
        figure.className = "lightbox-dialog-figure";
        const caption = document.createElement("figcaption");
        caption.className = "lightbox-dialog-caption";
        for (const child of [...this.childNodes]) {
            if (child instanceof Element && child.hasAttribute("caption")) caption.append(child);
            else figure.append(child);
        }
        figure.append(caption);
        const previous = button("previous", () => this.#step("previous"));
        const next = button("next", () => this.#step("next"));
        dialog.append(close, figure, previous, next);
        this.appendChild(dialog);
        this.#dialog = dialog;
        this.#parts = { close, previous, next, caption };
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
        const parts = this.#parts;
        if (!dialog || !parts) return;
        dialog.className = rootClassName(this, "lightbox-dialog");
        dialog.setAttribute("aria-label", this.getAttribute("label") ?? "");
        parts.close.textContent = this.getAttribute("close-label") ?? "";
        for (const name of ["previous", "next"] as const) {
            const text = this.getAttribute(`${name}-label`);
            parts[name].textContent = text ?? "";
            parts[name].hidden = !text;
        }
        parts.caption.hidden = parts.caption.childNodes.length === 0;
        // This catalog's one open-and-focus helper (tasks.md P50-T31), once the host is in the document.
        this.#modal?.sync(this.hasAttribute("open") && this.isConnected);
    }

    #step(name: "previous" | "next"): void {
        (name === "previous" ? this.onPrevious : this.onNext)?.();
        this.dispatchEvent(new CustomEvent(name, { bubbles: true, composed: true }));
    }

    #dismiss(): void {
        if (!this.hasAttribute("open")) return;
        this.removeAttribute("open");
        this.dispatchEvent(new CustomEvent("lily-close", { bubbles: true, composed: true }));
    }

    #onKeydown = (event: KeyboardEvent): void => {
        if (event.defaultPrevented) return;
        if (event.key === "Escape") {
            event.preventDefault();
            this.#dismiss();
            return;
        }
        // Alt, Ctrl and Meta arrows are the browser's (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        // Right-to-left swaps the horizontal arrows, as the other components do (tasks.md P68-T2).
        const rtl = getComputedStyle(event.currentTarget as Element).direction === "rtl";
        const name = (event.key === "ArrowRight") !== rtl ? "next" : "previous";
        if (!this.hasAttribute(`${name}-label`)) return;
        event.preventDefault();
        this.#step(name);
    };

    #onCancel = (event: Event): void => {
        event.preventDefault();
        this.#dismiss();
    };

    #onClose = (): void => {
        if (!this.#dialog?.open) this.#dismiss();
    };
}
