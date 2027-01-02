// SelectWithExtras component
//
// A <div> wrapper around a native <select>, with optional content areas
// before and after it (e.g. a flag icon, a helper label). The custom
// element stands in for the wrapper div directly (see
// lib/dom-utils.applySelfClassName) — same "self is the wrapper, but
// still builds a real nested native element" shape as Banner (which
// builds a dismiss <button> under itself). Consumer `<option>` children
// are moved into the generated <select>; light-DOM children marked
// slot="before" / slot="after" (the BarChart data-table-slot
// convention) are moved to flank it instead.
//
// Attributes:
//   label — optional when visible text names it. Accessible label for the select, via aria-label.
//   value — initial value; also a live `value` property that proxies to
//     the inner <select>.
//   name, form — the <select>'s submission name and owning form.
//   required, disabled — presence-based booleans.
//
// References:
//   - components/select-with-extras/index.md (canonical contract)
//   - HTML <select> element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/select

import {
    nameControl,
    applySelfClassName,
    moveChildrenInto,
    DESCRIBED,
    describeControl,
} from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";
import { defaultValues, followSelect, followOptions } from "../lib/list-values.js";

export class SelectWithExtras extends HTMLElement {
    #select: HTMLSelectElement | null = null;
    // What the host or a script asks to be chosen, for options that arrive later.
    #want: (values: string[]) => void = () => {};
    #asked: string[] | null = null;

    // A change to label, value (the default choice), required, disabled or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return [
            "input-id",
            "labelled-by",
            "label",
            "name",
            "form",
            "value",
            "required",
            "disabled",
            "class",
            ...DESCRIBED,
        ];
    }

    attributeChangedCallback(name: string): void {
        const select = this.#select;
        if (!select) return;
        // A description or error state changes nothing else, so what was typed is left alone.
        if (DESCRIBED.includes(name)) return describeControl(this, select);
        if (!this.classList.contains("select-with-extras"))
            applySelfClassName(this, "select-with-extras");
        followSelect(this, select);
        nameControl(this, select);
        // Only a change to the host's own name or form: one set on the select itself stays.
        if (name === "name" || name === "form") setOrRemove(select, name, this.getAttribute(name));
        const value = this.getAttribute("value");
        if (name === "value") {
            defaultValues(select, value === null ? [] : [value]);
            this.#want(value === null ? [] : [value]);
        }
    }

    connectedCallback(): void {
        if (this.#select) return;

        const before = this.querySelector(':scope > [slot="before"]');
        const after = this.querySelector(':scope > [slot="after"]');
        before?.remove();
        after?.remove();

        const select = document.createElement("select");
        nameControl(this, select);
        for (const key of ["name", "form"]) setOrRemove(select, key, this.getAttribute(key));
        if (this.hasAttribute("required")) select.required = true;
        if (this.hasAttribute("disabled")) select.disabled = true;

        moveChildrenInto(this, select);
        const value = this.getAttribute("value");
        if (value !== null) select.value = value;
        // A form reset restores a <select> to its defaultSelected options, so make the
        // chosen ones the default.
        for (const option of Array.from(select.options)) option.defaultSelected = option.selected;

        applySelfClassName(this, "select-with-extras");
        if (before) this.appendChild(before);
        this.appendChild(select);
        if (after) this.appendChild(after);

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
