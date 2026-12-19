// TextAreaInput component
//
// A native <textarea> for multi-line text entry.
//
// Attributes:
//   label — optional when visible text names it. Accessible name, via aria-label.
//   value — initial text; also a live `value` property.
//   rows — number of visible text rows (browser default if unset).
//   required, disabled — presence-based booleans.
//   auto-resize — presence-based: grow and shrink with the text: CSS field-sizing: content where the browser has it, else
//     the height is fitted to the text. Sets data-auto-resize. Nothing runs while it is off (tasks.md P87-T16).
//   ...rest — spread onto the <textarea>.
//
// Keyboard: standard native textarea editing; Enter inserts a new line
// rather than submitting a containing form.
//
// References:
//   - components/text-area-input/index.md (canonical contract)

import { attachAutoResize, type AutoResize } from "../lib/auto-resize.js";
import { passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";

const HANDLED = new Set(["label", "value", "rows", "required", "disabled", "auto-resize"]);

export class TextAreaInput extends HTMLElement {
    // A change to its attributes, or to class, is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(): void {
        const el = this.querySelector<HTMLTextAreaElement>(":scope > textarea.text-area-input");
        if (!el) return;
        el.className = rootClassName(this, "text-area-input");
        setOrRemove(el, "aria-label", this.getAttribute("label"));
        // The default, as a native textarea's content is: what the person typed stays.
        el.defaultValue = this.getAttribute("value") ?? "";
        setOrRemove(el, "rows", this.getAttribute("rows"));
        el.required = this.hasAttribute("required");
        el.disabled = this.hasAttribute("disabled");
        this.#syncResize();
    }

    #textarea: HTMLTextAreaElement | null = null;
    #resizer: AutoResize | undefined;

    #syncResize(): void {
        const el = this.#textarea;
        if (!el) return;
        const on = this.hasAttribute("auto-resize");
        el.toggleAttribute("data-auto-resize", on);
        if (on && this.isConnected) {
            if (this.#resizer) this.#resizer.refit();
            else this.#resizer = attachAutoResize(el);
        } else {
            this.#resizer?.stop();
            this.#resizer = undefined;
        }
    }

    disconnectedCallback(): void {
        this.#resizer?.stop();
        this.#resizer = undefined;
    }

    connectedCallback(): void {
        if (this.#textarea) {
            this.#syncResize();
            return;
        }

        const textarea = document.createElement("textarea");
        textarea.className = rootClassName(this, "text-area-input");
        const label = this.getAttribute("label");
        if (label) textarea.setAttribute("aria-label", label);
        textarea.defaultValue = this.getAttribute("value") ?? "";
        const rows = this.getAttribute("rows");
        if (rows !== null) textarea.rows = Number(rows);
        if (this.hasAttribute("required")) textarea.required = true;
        if (this.hasAttribute("disabled")) textarea.disabled = true;
        passThroughAttributes(this, textarea, HANDLED);

        textarea.addEventListener("input", () => this.#resizer?.refit());
        this.appendChild(textarea);
        this.#textarea = textarea;
        this.#syncResize();
    }

    get value(): string {
        return this.#textarea?.value ?? this.getAttribute("value") ?? "";
    }

    set value(v: string) {
        if (this.#textarea) {
            this.#textarea.value = v;
            this.#resizer?.refit();
        } else this.setAttribute("value", v);
    }
}
