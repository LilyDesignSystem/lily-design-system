// MultiSelect component
//
// A native <select multiple> containing consumer-provided <option>
// children. Native keyboard and pointer behaviour only.
//
// Attributes:
//   label — optional when visible text names it. Accessible name, via aria-label.
//   value — initial selection, a JSON array (`value='["a","b"]'`) or a
//     comma-separated list. Applied after the options are moved in. Also a
//     live `value` property of type string[] (the selected option values).
//     Deviation from Svelte's bindable array: an attribute can only carry
//     text, so the live array is the property, not the attribute.
//   size — optional number of visible rows.
//   required, disabled — presence-based booleans.
//   ...rest — spread onto the <select>.
//
// Keyboard: native <select multiple> (arrows, Shift/Ctrl+click, typeahead).
//
// References:
//   - components/multi-select/index.md (canonical contract)

import {
    moveChildrenInto,
    passThroughAttributes,
    rootClassName,
    nameFromLabel,
} from "../lib/dom-utils.js";
import {
    defaultValues,
    followSelect,
    parseValues,
    selectValues,
    followOptions,
} from "../lib/list-values.js";

const HANDLED = new Set(["label", "value", "size", "required", "disabled"]);

export class MultiSelect extends HTMLElement {
    #select: HTMLSelectElement | null = null;
    // What the host or a script asks to be chosen, for options that arrive later.
    #want: (values: string[]) => void = () => {};
    #asked: string[] | null = null;

    // A change to label, value (the default choice), size, required, disabled or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(name: string): void {
        const select = this.#select;
        if (!select) return;
        select.className = rootClassName(this, "multi-select");
        followSelect(this, select);
        if (name === "value") {
            defaultValues(select, parseValues(this.getAttribute("value")));
            this.#want(parseValues(this.getAttribute("value")));
        }
    }

    connectedCallback(): void {
        if (this.#select) return;

        const select = document.createElement("select");
        select.className = rootClassName(this, "multi-select");
        select.multiple = true;
        const label = this.getAttribute("label");
        nameFromLabel(select, label || null);
        const size = this.getAttribute("size");
        if (size !== null) select.setAttribute("size", size);
        if (this.hasAttribute("required")) select.required = true;
        if (this.hasAttribute("disabled")) select.disabled = true;
        passThroughAttributes(this, select, HANDLED);

        moveChildrenInto(this, select);
        // Honour native selected options unless the host supplies defaults.
        const value = this.getAttribute("value");
        if (value !== null) defaultValues(select, parseValues(value));

        this.appendChild(select);
        this.#select = select;
        const asked = this.getAttribute("value");
        this.#want = followOptions(
            this,
            select,
            this.#asked ?? (asked === null ? null : parseValues(asked)),
        );
    }

    get value(): string[] {
        if (!this.#select) return parseValues(this.getAttribute("value"));
        return Array.from(this.#select.selectedOptions).map((o) => o.value);
    }

    set value(v: string[]) {
        this.#asked = v;
        this.#want(this.#asked);
        if (this.#select) selectValues(this.#select, v);
        else this.setAttribute("value", JSON.stringify(v));
    }
}
