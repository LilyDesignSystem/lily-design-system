// ThemeSelect component
//
// A native <select> dropdown for choosing a theme. Children are typically
// ThemeSelectOption elements (or plain <option> elements). The component
// does not apply the theme — the consumer reacts to `value` changes.
//
// ThemeSelectOption replaces itself with a native option when connected.
// Apply defaults after insertion so the upgraded children participate
// without queuing another write over a consumer's first edit.
//
// Attributes:
//   label — optional when visible text names it. Accessible name, via aria-label.
//   value — initial selected theme; also a live `value` property.
//   ...rest — spread onto the <select> (no `disabled`/`required` is
//     documented for this component specifically, but either still
//     works if passed through — the <select> just receives the attribute
//     as-is since neither name is in HANDLED below).
//
// References:
//   - components/theme-select/index.md (canonical contract)
//   - components/theme-select-option.ts (child upgrade timing)

import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { defaultValues, followOptions } from "../lib/list-values.js";

const HANDLED = new Set(["label", "value"]);

export class ThemeSelect extends HTMLElement {
    #select: HTMLSelectElement | null = null;
    // What the host or a script asks to be chosen, for options that arrive later.
    #want: (values: string[]) => void = () => {};
    #asked: string[] | null = null;

    // A change to label, value (the default choice) or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(name: string): void {
        const select = this.#select;
        if (!select) return;
        select.className = rootClassName(this, "theme-select");
        const label = this.getAttribute("label");
        if (label) select.setAttribute("aria-label", label);
        else select.removeAttribute("aria-label");
        const value = this.getAttribute("value");
        if (name === "value") {
            defaultValues(select, value === null ? [] : [value]);
            this.#want(value === null ? [] : [value]);
        }
    }

    connectedCallback(): void {
        if (this.#select) return;

        const select = document.createElement("select");
        select.className = rootClassName(this, "theme-select");
        const label = this.getAttribute("label");
        if (label) select.setAttribute("aria-label", label);
        passThroughAttributes(this, select, HANDLED);

        moveChildrenInto(this, select);
        this.appendChild(select);
        this.#select = select;
        const asked = this.getAttribute("value");
        this.#want = followOptions(
            this,
            select,
            this.#asked ?? (asked === null ? null : [asked]),
        );

        const value = this.getAttribute("value");
        if (value !== null) defaultValues(select, [value]);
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
