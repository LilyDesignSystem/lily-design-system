// Select component
//
// A native <select> dropdown containing consumer-provided <option>
// children.
//
// Attributes:
//   label — optional when visible text names it. Accessible name, via aria-label.
//   value — initial selected value, applied after the option children
//     have been moved in (so it can actually match one); also a live
//     `value` property.
//   required, disabled — presence-based booleans.
//   ...rest — spread onto the <select>.
//
// Keyboard: Tab to focus, Space/Enter to open, Arrow Up/Down to navigate,
// Escape to close, Home/End to jump, type-ahead — all native <select>
// behaviour, no JS needed.
//
// References:
//   - components/select/index.md (canonical contract)

import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { followOptions } from "../lib/list-values.js";
import { setOrRemove } from "../lib/live-element.js";

const HANDLED = new Set(["label", "value", "required", "disabled"]);

export class Select extends HTMLElement {
    #select: HTMLSelectElement | null = null;
    // What the host or a script asks to be chosen, for options that arrive later.
    #want: (values: string[]) => void = () => {};
    #asked: string[] | null = null;

    // A change to label, value (the default option), required, disabled or class is shown (tasks.md P50-T28). value makes the
    // matching option the default, which shows only until the person picks one, as a native select's selected attribute does.
    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(name: string): void {
        const select = this.#select;
        if (!select) return;
        select.className = rootClassName(this, "select");
        setOrRemove(select, "aria-label", this.getAttribute("label"));
        select.required = this.hasAttribute("required");
        select.disabled = this.hasAttribute("disabled");
        if (name !== "value") return;
        const now = this.getAttribute("value");
        this.#want(now === null ? [] : [now]);
        const value = this.getAttribute("value");
        for (const option of Array.from(select.options))
            option.defaultSelected = option.value === value;
    }

    connectedCallback(): void {
        if (this.#select) return;

        const select = document.createElement("select");
        select.className = rootClassName(this, "select");
        const label = this.getAttribute("label");
        if (label) select.setAttribute("aria-label", label);
        if (this.hasAttribute("required")) select.required = true;
        if (this.hasAttribute("disabled")) select.disabled = true;
        passThroughAttributes(this, select, HANDLED);

        // Move the consumer's <option> children in BEFORE setting value —
        // a <select>'s value can only match an <option> that already exists.
        moveChildrenInto(this, select);
        const value = this.getAttribute("value");
        if (value !== null) select.value = value;
        // A form reset restores a <select> to its defaultSelected options, so make the
        // chosen ones the default.
        for (const option of Array.from(select.options)) option.defaultSelected = option.selected;

        this.appendChild(select);
        this.#select = select;
        const asked = this.getAttribute("value");
        this.#want = followOptions(
            this,
            select,
            this.#asked ?? (asked === null ? null : [asked]),
        );
    }

    get value(): string {
        return this.#select?.value ?? this.getAttribute("value") ?? "";
    }

    set value(v: string) {
        this.#asked = [v];
        this.#want(this.#asked);
        if (this.#select) this.#select.value = v;
        else this.setAttribute("value", v);
    }
}
