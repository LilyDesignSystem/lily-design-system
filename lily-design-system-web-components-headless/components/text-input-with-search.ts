// TextInputWithSearch component
//
// A single-line text input field with search capability. Renders a
// <div role="search">; the custom element stands in for that div
// directly (see lib/dom-utils.applySelfClassName) since <div> has no
// native behaviour worth preserving as a separate element. Builds a real
// <input type="text"> and a <button type="button"> as children.
//
// Attributes:
//   label — optional when visible text names it. Accessible name for the search region, via
//     aria-label.
//   input-label — required. Accessible name for the text input.
//   search-label — required. Accessible label and visible text
//     for the search button.
//   value — initial value; also exposed as a live `value` property.
//   placeholder — optional.
//   required, disabled — presence-based booleans.
//
// Pressing Enter in the input, or activating the button, fires a
// bubbling, composed "lily-search" CustomEvent<{ value: string }> —
// matching the framework ports' `onsearch` callback.
//
// References:
//   - components/text-input-with-search/index.md (canonical contract)
//   - WAI-ARIA search role: https://www.w3.org/TR/wai-aria-1.2/#search

import { searchValue } from "../lib/search-action.js";
import { applySelfClassName, nameFormControl } from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";

export class TextInputWithSearch extends HTMLElement {
    #built = false;
    #input: HTMLInputElement | null = null;
    #button: HTMLButtonElement | null = null;

    // A change to label, input-label, search-label, value (the default), placeholder, required, disabled or class is shown
    // (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return [
            "name",
            "form",
            "label",
            "input-label",
            "search-label",
            "value",
            "placeholder",
            "required",
            "disabled",
            "class",
        ];
    }

    attributeChangedCallback(): void {
        const input = this.#input;
        const button = this.#button;
        if (!input || !button) return;
        if (!this.classList.contains("text-input-with-search"))
            applySelfClassName(this, "text-input-with-search");
        setOrRemove(this, "aria-label", this.getAttribute("label"));
        setOrRemove(input, "aria-label", this.getAttribute("input-label"));
        nameFormControl(this, input);
        input.defaultValue = this.getAttribute("value") ?? "";
        setOrRemove(input, "placeholder", this.getAttribute("placeholder"));
        input.required = this.hasAttribute("required");
        const disabled = this.hasAttribute("disabled");
        input.disabled = disabled;
        button.disabled = disabled;
        const searchLabel = this.getAttribute("search-label");
        setOrRemove(button, "aria-label", searchLabel);
        button.textContent = searchLabel ?? "";
    }

    connectedCallback(): void {
        if (this.#built) return;
        this.#built = true;

        applySelfClassName(this, "text-input-with-search");
        this.setAttribute("role", "search");
        const label = this.getAttribute("label");
        if (label) this.setAttribute("aria-label", label);

        const input = document.createElement("input");
        input.type = "text";
        const inputLabel = this.getAttribute("input-label");
        if (inputLabel !== null) input.setAttribute("aria-label", inputLabel);
        nameFormControl(this, input);
        input.defaultValue = this.getAttribute("value") ?? "";
        const placeholder = this.getAttribute("placeholder");
        if (placeholder !== null) input.placeholder = placeholder;
        if (this.hasAttribute("required")) input.required = true;
        if (this.hasAttribute("disabled")) input.disabled = true;
        input.addEventListener("keydown", (event) => this.#search(event));

        const searchLabel = this.getAttribute("search-label");
        const button = document.createElement("button");
        button.type = "button";
        if (searchLabel !== null) {
            button.setAttribute("aria-label", searchLabel);
            button.textContent = searchLabel;
        }
        if (this.hasAttribute("disabled")) button.disabled = true;
        button.addEventListener("click", (event) => this.#search(event));

        this.appendChild(input);
        this.appendChild(button);
        this.#input = input;
        this.#button = button;
    }

    get value(): string {
        return this.#input?.value ?? this.getAttribute("value") ?? "";
    }

    set value(v: string) {
        if (this.#input) this.#input.value = v;
        else this.setAttribute("value", v);
    }

    #search(event: Event): void {
        const value = searchValue(this.#input, event);
        if (value === undefined) return;
        this.dispatchEvent(
            new CustomEvent("lily-search", { detail: { value }, bubbles: true, composed: true }),
        );
    }
}
