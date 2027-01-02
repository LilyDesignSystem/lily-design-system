// MeasurementInstanceInput component
//
// A native <input type="text"> for a specific measured value (e.g. "72 kg",
// "98.6 F"). Companion: measurement-instance-view.
//
// Attributes:
//   label — optional when visible text names it. Accessible name, via aria-label.
//   value — initial value; also a live `value` property.
//   required, disabled — presence-based booleans.
//   ...rest — spread onto the <input>.
//
// References:
//   - components/measurement-instance-input/index.md (canonical contract)

import {
    followInput,
    passThroughAttributes,
    rootClassName,
    nameFromLabel,
} from "../lib/dom-utils.js";

const HANDLED = new Set(["label", "value", "required", "disabled"]);

export class MeasurementInstanceInput extends HTMLElement {
    #input: HTMLInputElement | null = null;

    // A change to label, value (the default), required, disabled or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(): void {
        if (this.#input) followInput(this, this.#input, "measurement-instance-input");
    }

    connectedCallback(): void {
        if (this.#input) return;

        const input = document.createElement("input");
        input.type = "text";
        input.className = rootClassName(this, "measurement-instance-input");
        const label = this.getAttribute("label");
        nameFromLabel(input, label || null);
        input.defaultValue = this.getAttribute("value") ?? "";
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
