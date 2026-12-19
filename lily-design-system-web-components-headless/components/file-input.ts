// FileInput component
//
// A native <input type="file"> for selecting files from the file
// system. No visible <label> is included; consumers can add their own.
//
// Attributes:
//   label — optional when visible text names it. Accessible name, via aria-label.
//   accept — comma-separated list of accepted file types (MIME types or
//     extensions).
//   multiple — presence-based boolean; allows selecting more than one file.
//   required, disabled — presence-based booleans.
//   ...rest — spread onto the <input> (capture, event handlers, …).
//
// References:
//   - components/file-input/index.md (canonical contract)
//   - MDN input type="file": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file

import { passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";

const HANDLED = new Set(["label", "accept", "multiple", "required", "disabled"]);

export class FileInput extends HTMLElement {
    // A change to label, accept, multiple, required, disabled or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return ["label", "accept", "multiple", "required", "disabled", "class"];
    }

    attributeChangedCallback(): void {
        const el = this.querySelector<HTMLInputElement>(":scope > input.file-input");
        if (!el) return;
        el.className = rootClassName(this, "file-input");
        setOrRemove(el, "aria-label", this.getAttribute("label"));
        setOrRemove(el, "accept", this.getAttribute("accept"));
        el.multiple = this.hasAttribute("multiple");
        el.required = this.hasAttribute("required");
        el.disabled = this.hasAttribute("disabled");
    }

    connectedCallback(): void {
        if (this.querySelector(":scope > input.file-input")) return;

        const input = document.createElement("input");
        input.type = "file";
        input.className = rootClassName(this, "file-input");
        const label = this.getAttribute("label");
        if (label) input.setAttribute("aria-label", label);
        const accept = this.getAttribute("accept");
        if (accept !== null) input.accept = accept;
        if (this.hasAttribute("multiple")) input.multiple = true;
        if (this.hasAttribute("required")) input.required = true;
        if (this.hasAttribute("disabled")) input.disabled = true;
        passThroughAttributes(this, input, HANDLED);

        this.appendChild(input);
    }
}
