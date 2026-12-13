// OzbekistonJismoniyShaxsningShaxsiyIdentifikatsionRaqamiInput component
//
// A headless input for entering Uzbekistan's Personal identification number (JShShIR / PINFL).
// Format: Fourteen digits in five groups (Cabinet of Ministers Resolution No. 177 of 2022): a first digit
//   from 1 to 6 for sex and century of birth, then groups for the date of birth and the issuing district, a
//   three-digit sequence and a final check digit. The check-digit formula is not published, so check the
//   length, the digits and the first digit's range.
//
// Attributes:
//   label — REQUIRED. Accessible name, via aria-label.
//   value — initial value; also exposed as a live `value` property.
//   required, disabled — presence-based booleans.
//   ...rest — spread onto the <input> (except autocomplete, which this component
//     always forces to "off" to protect the sensitive identifier).
//
// References:
//   - components/ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-input/index.md (canonical contract)
//   - https://kun.uz/en/news/2026/01/26/how-to-find-your-pinfl

import { passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { PrivateValue } from "../lib/private-value.js";

const HANDLED = new Set(["label", "value", "required", "disabled", "autocomplete"]);

export class OzbekistonJismoniyShaxsningShaxsiyIdentifikatsionRaqamiInput extends HTMLElement {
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
        input.className = rootClassName(
            this,
            "ozbekiston-jismoniy-shaxsning-shaxsiy-identifikatsion-raqami-input",
        );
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
