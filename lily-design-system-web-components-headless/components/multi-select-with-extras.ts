// MultiSelectWithExtras component
//
// A <div> wrapper around a native <select multiple>, with optional content
// areas before and after it. Same shape as SelectWithExtras: the custom
// element stands in for the wrapper div (applySelfClassName), consumer
// <option> children move into the generated <select>, and light-DOM
// children marked slot="before" / slot="after" flank it.
//
// Attributes:
//   label — optional when visible text names it. Accessible name on the <select>, via aria-label.
//   value — initial selection (JSON array or comma-separated); also a live
//     `value` property of type string[]. See MultiSelect for the deviation.
//   size — optional number of visible rows.
//   name, form — the <select>'s submission name and owning form.
//   required, disabled — presence-based booleans (on the <select>).
//   ...rest — stays on the wrapper (the host itself).
//
// Keyboard: native <select multiple>.
//
// References:
//   - components/multi-select-with-extras/index.md (canonical contract)

import {
    nameControl,
    applySelfClassName,
    moveChildrenInto,
    DESCRIBED,
    describeControl,
} from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";
import {
    defaultValues,
    followSelect,
    parseValues,
    selectValues,
    followOptions,
} from "../lib/list-values.js";

export class MultiSelectWithExtras extends HTMLElement {
    #select: HTMLSelectElement | null = null;
    // What the host or a script asks to be chosen, for options that arrive later.
    #want: (values: string[]) => void = () => {};
    #asked: string[] | null = null;

    // A change to label, value (the default choice), size, required, disabled or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return [
            "input-id",
            "labelled-by",
            "label",
            "name",
            "form",
            "value",
            "size",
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
        if (!this.classList.contains("multi-select-with-extras"))
            applySelfClassName(this, "multi-select-with-extras");
        followSelect(this, select);
        nameControl(this, select);
        // Only a change to the host's own name or form: one set on the select itself stays.
        if (name === "name" || name === "form") setOrRemove(select, name, this.getAttribute(name));
        if (name === "value") {
            defaultValues(select, parseValues(this.getAttribute("value")));
            this.#want(parseValues(this.getAttribute("value")));
        }
    }

    connectedCallback(): void {
        if (this.#select) return;

        const before = this.querySelector(':scope > [slot="before"]');
        const after = this.querySelector(':scope > [slot="after"]');
        before?.remove();
        after?.remove();

        const select = document.createElement("select");
        select.multiple = true;
        nameControl(this, select);
        for (const key of ["name", "form"]) setOrRemove(select, key, this.getAttribute(key));
        const size = this.getAttribute("size");
        if (size !== null) select.setAttribute("size", size);
        if (this.hasAttribute("required")) select.required = true;
        if (this.hasAttribute("disabled")) select.disabled = true;

        moveChildrenInto(this, select);
        // Honour native selected options unless the host supplies defaults.
        const value = this.getAttribute("value");
        if (value !== null) defaultValues(select, parseValues(value));

        applySelfClassName(this, "multi-select-with-extras");
        if (before) this.appendChild(before);
        this.appendChild(select);
        if (after) this.appendChild(after);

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
