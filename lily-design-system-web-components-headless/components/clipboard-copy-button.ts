// ClipboardCopyButton component
//
// A button that copies text to the clipboard via navigator.clipboard, with
// data-copied reflecting the outcome for CSS-based feedback and a 2-second
// auto-reset back to the un-copied state.
//
// Attributes:
//   text — REQUIRED unless the copy property is set. The text to copy.
//   duration — Milliseconds data-copied stays "true" after a copy; 2000 when absent.
// Properties:
//   copy — () => string | Promise<string>. Returns the text at click time; wins over text (tasks.md P85-T9).
//   fallback — HTMLElement. Its text is selected for a manual copy when the copy fails.
//   label — REQUIRED. Accessible name, via aria-label.
//
// Fires (on the host, bubbling + composed):
//   "lily-success" — CustomEvent<void>, after a successful copy.
//   "lily-error" — CustomEvent<{ error: unknown }>, if the copy fails.
//
// References:
//   - components/clipboard-copy-button/index.md (canonical contract)
//   - Clipboard API: https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText

import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";
import { selectText } from "../lib/select-text.js";

const RESET_MS = 2000;
const HANDLED = new Set(["text", "label", "duration"]);

export class ClipboardCopyButton extends HTMLElement {
    #button: HTMLButtonElement | null = null;
    #resetTimer: ReturnType<typeof setTimeout> | undefined;

    /** Returns the text to copy at click time, after any work it needs (wins over `text`; tasks.md P85-T9) */
    copy: (() => string | Promise<string>) | undefined;
    /** An element whose text is selected for a manual copy when the copy fails */
    fallback: HTMLElement | null = null;

    // A change to label or class is shown (tasks.md P50-T28); text is read when the button is pressed, so it always follows.
    static get observedAttributes(): string[] {
        return ["label", "class"];
    }

    attributeChangedCallback(): void {
        if (!this.#button) return;
        this.#button.className = rootClassName(this, "clipboard-copy-button");
        setOrRemove(this.#button, "aria-label", this.getAttribute("label"));
    }

    connectedCallback(): void {
        if (this.#button) return;
        this.#duration();

        const button = document.createElement("button");
        button.type = "button";
        button.className = rootClassName(this, "clipboard-copy-button");
        const label = this.getAttribute("label");
        if (label !== null) button.setAttribute("aria-label", label);
        button.setAttribute("data-copied", "false");
        passThroughAttributes(this, button, HANDLED);
        button.addEventListener("click", this.#onClick);

        moveChildrenInto(this, button);
        this.appendChild(button);
        this.#button = button;
    }

    disconnectedCallback(): void {
        clearTimeout(this.#resetTimer);
    }

    #duration(): number {
        const raw = this.getAttribute("duration");
        const duration = raw === null ? RESET_MS : Number(raw);
        if (!(duration >= 0))
            throw new RangeError(
                "lily-clipboard-copy-button: duration must be a number of milliseconds",
            );
        return duration;
    }

    #onClick = async (): Promise<void> => {
        clearTimeout(this.#resetTimer);
        this.#button?.setAttribute("data-copied", "false");
        try {
            const text = this.copy ? await this.copy() : (this.getAttribute("text") ?? "");
            await navigator.clipboard.writeText(text);
            this.#button?.setAttribute("data-copied", "true");
            this.#resetTimer = setTimeout(() => {
                this.#button?.setAttribute("data-copied", "false");
            }, this.#duration());
            this.dispatchEvent(new CustomEvent("lily-success", { bubbles: true, composed: true }));
        } catch (error) {
            if (this.fallback) selectText(this.fallback);
            this.dispatchEvent(
                new CustomEvent("lily-error", { detail: { error }, bubbles: true, composed: true }),
            );
        }
    };
}
