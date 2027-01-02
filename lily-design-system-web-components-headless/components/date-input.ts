// DateInput component
//
// A native <input type="date">. No visible <label> is rendered — the
// consumer supplies the accessible name via `label` (aria-label). The
// browser provides the native date-picker UI.
//
// Attributes:
//   label — optional when visible text names it. Accessible name, via aria-label.
//   value — bindable date string (YYYY-MM-DD); also exposed as a live
//     `value` property that proxies to the inner <input>.
//   min, max — optional YYYY-MM-DD bounds.
//   required, disabled — presence-based booleans.
//   ...rest — spread onto the <input>.
//
// References:
//   - components/date-input/index.md (canonical contract)
//   - MDN date input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/date

import {
    passThroughAttributes,
    rootClassName,
    followInput,
    nameFromLabel,
} from "../lib/dom-utils.js";

const HANDLED = new Set(["label", "value", "min", "max", "required", "disabled"]);

export class DateInput extends HTMLElement {
    #input: HTMLInputElement | null = null;

    // A change to label, value (the default), min, max, required, disabled or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(): void {
        if (this.#input) followInput(this, this.#input, "date-input", { range: true });
    }

    connectedCallback(): void {
        if (this.#input) return;

        const input = document.createElement("input");
        input.type = "date";
        input.className = rootClassName(this, "date-input");
        const label = this.getAttribute("label");
        nameFromLabel(input, label || null);
        input.defaultValue = this.getAttribute("value") ?? "";
        const min = this.getAttribute("min");
        if (min !== null) input.min = min;
        const max = this.getAttribute("max");
        if (max !== null) input.max = max;
        if (this.hasAttribute("required")) input.required = true;
        if (this.hasAttribute("disabled")) input.disabled = true;
        passThroughAttributes(this, input, HANDLED);

        this.appendChild(input);
        this.#input = input;
    }

    get value(): string {
        return this.#input?.value ?? this.getAttribute("value") ?? "";
    }

    set value(v: string) {
        if (this.#input) this.#input.value = v;
        else this.setAttribute("value", v);
    }
}
