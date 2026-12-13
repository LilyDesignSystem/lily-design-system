// TaiwanGuominShenfenzhengTongyiBianhaoInput component
//
// A headless input for entering Taiwan's National Identification Card Number.
// Format: One uppercase letter for the household-registration office, then nine digits. The first digit is 1
//   for a male and 2 for a female citizen (8 or 9 for a foreign resident), and the last digit is a check
//   digit. The letter is converted to a two-digit number (A=10, B=11 and so on in the official order A-H,
//   J-N, P-V, X, Y, W, Z, I, O), the eleven resulting digits are multiplied by the weights
//   1,9,8,7,6,5,4,3,2,1,1, and the sum must be a multiple of 10.
//
// Attributes:
//   label — REQUIRED. Accessible name, via aria-label.
//   value — initial value; also exposed as a live `value` property.
//   required, disabled — presence-based booleans.
//   ...rest — spread onto the <input> (except autocomplete, which this component
//     always forces to "off" to protect the sensitive identifier).
//
// References:
//   - components/taiwan-guomin-shenfenzheng-tongyi-bianhao-input/index.md (canonical contract)
//   - https://en.wikipedia.org/wiki/National_identification_number#Taiwan

import { passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { PrivateValue } from "../lib/private-value.js";

const HANDLED = new Set(["label", "value", "required", "disabled", "autocomplete"]);

export class TaiwanGuominShenfenzhengTongyiBianhaoInput extends HTMLElement {
    #input: HTMLInputElement | null = null;
    readonly #value = new PrivateValue(this);

    static get observedAttributes(): string[] {
        return ["value"];
    }

    attributeChangedCallback(_name: string, _old: string | null, next: string | null): void {
        this.#value.attribute(next);
    }

    disconnectedCallback(): void {
        this.#value.disconnect();
    }

    connectedCallback(): void {
        if (this.#input) {
            this.#value.connect(this.#input);
            return;
        }

        const input = document.createElement("input");
        input.type = "text";
        input.className = rootClassName(this, "taiwan-guomin-shenfenzheng-tongyi-bianhao-input");
        const label = this.getAttribute("label");
        if (label !== null) input.setAttribute("aria-label", label);
        if (this.hasAttribute("required")) input.required = true;
        if (this.hasAttribute("disabled")) input.disabled = true;
        input.setAttribute("autocomplete", "off");
        input.setAttribute("spellcheck", "false");
        passThroughAttributes(this, input, HANDLED);

        this.appendChild(input);
        this.#input = input;
        this.#value.connect(input);
    }

    get value(): string {
        return this.#value.value;
    }

    set value(v: string) {
        this.#value.value = v;
    }
}
