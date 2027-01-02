// SearchInput component
//
// A native <input type="search"> for entering a search query, with
// role="searchbox" per the canonical contract (documented explicitly,
// unlike TextInput/EmailInput/TelInput which rely on the implicit role).
//
// Attributes:
//   label — optional when visible text names it. Accessible name, via aria-label.
//   value — initial value; also a live `value` property.
//   required, disabled — presence-based booleans.
//   ...rest — spread onto the <input>.
//
// Keyboard: Escape clears text that is there, in every browser, and stops there so a dialog
// or popup around it stays open; on an empty field it passes through (tasks.md P96-T60). Enter submits the containing
// form, as a native <input type="search"> does.
//
// References:
//   - components/search-input/index.md (canonical contract)
//   - WAI-ARIA Search Role: https://www.w3.org/WAI/ARIA/apg/patterns/search/

import {
    followInput,
    passThroughAttributes,
    rootClassName,
    nameFromLabel,
} from "../lib/dom-utils.js";
import { clearOnEscape } from "../lib/search-escape.js";

const HANDLED = new Set(["label", "value", "required", "disabled"]);

export class SearchInput extends HTMLElement {
    #input: HTMLInputElement | null = null;

    // A change to label, value (the default), required, disabled or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(): void {
        if (this.#input) followInput(this, this.#input, "search-input");
    }

    connectedCallback(): void {
        if (this.#input) return;

        const input = document.createElement("input");
        input.type = "search";
        input.className = rootClassName(this, "search-input");
        const label = this.getAttribute("label");
        nameFromLabel(input, label || null);
        input.defaultValue = this.getAttribute("value") ?? "";
        if (this.hasAttribute("required")) input.required = true;
        if (this.hasAttribute("disabled")) input.disabled = true;
        passThroughAttributes(this, input, HANDLED);
        input.addEventListener("keydown", clearOnEscape);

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
