// <lily-numeric-rating-scale-picker>: a 0 to 10 rating such as a numeric pain rating scale (spec/healthcare-ui item 12).
// Renders a light-DOM <fieldset class="numeric-rating-scale-picker"> named by its legend, one native radio per number, the
// consumer's anchor words linked to the end radios. Attributes: label, min, max, min-label, max-label, value, name, form,
// required. Fires a bubbling "change" from the chosen radio; the host's value property reads the choice.
import { ratingDescription } from "../lib/rating-scale.js";
import { passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

const HANDLED = new Set([
    "label",
    "min",
    "max",
    "min-label",
    "max-label",
    "value",
    "name",
    "form",
    "required",
]);
let nextId = 0;

export class NumericRatingScalePicker extends HTMLElement {
    #fieldset: HTMLFieldSetElement | null = null;

    #id = `numeric-rating-scale-picker-${++nextId}`;

    // A change to any attribute is shown (tasks.md P50-T28): the scale is built again. value is the default, as a radio's checked
    // attribute is: a score the person chose stays chosen while it is still on the scale.
    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(name: string, before: string | null): void {
        const fieldset = this.#fieldset;
        if (!fieldset) return;
        const checked = fieldset.querySelector<HTMLInputElement>("input:checked")?.value ?? null;
        const oldDefault = name === "value" ? before : this.getAttribute("value");
        fieldset.className = rootClassName(this, "numeric-rating-scale-picker");
        fieldset.replaceChildren();
        this.#fill(fieldset);
        if (checked === null || checked === oldDefault) return;
        const kept = fieldset.querySelector<HTMLInputElement>(`input[value="${checked}"]`);
        if (kept) kept.checked = true;
    }

    connectedCallback(): void {
        if (this.#fieldset) return;
        const fieldset = document.createElement("fieldset");
        fieldset.className = rootClassName(this, "numeric-rating-scale-picker");
        passThroughAttributes(this, fieldset, HANDLED);
        this.#fill(fieldset);
        this.appendChild(fieldset);
        this.#fieldset = fieldset;
    }

    #fill(fieldset: HTMLFieldSetElement): void {
        const attr = (name: string) => this.getAttribute(name) ?? "";
        const form = this.getAttribute("form");
        if (form === null) fieldset.removeAttribute("form");
        else fieldset.setAttribute("form", form);
        const min = Number(this.getAttribute("min") ?? 0);
        const max = Number(this.getAttribute("max") ?? 10);
        const id = this.#id;
        const legend = document.createElement("legend");
        legend.className = "numeric-rating-scale-picker-legend";
        legend.textContent = attr("label");
        fieldset.append(legend);
        const anchor = (which: "min" | "max") => {
            const span = document.createElement("span");
            span.className = `numeric-rating-scale-picker-${which}-label`;
            span.id = `${id}-${which}`;
            span.textContent = attr(`${which}-label`);
            return span;
        };
        if (attr("min-label")) fieldset.append(anchor("min"));
        const options = document.createElement("span");
        options.className = "numeric-rating-scale-picker-options";
        for (let step = min; step <= max; step += 1) {
            const label = document.createElement("label");
            label.className = "numeric-rating-scale-picker-option";
            const input = document.createElement("input");
            input.type = "radio";
            if (form !== null) input.setAttribute("form", form);
            input.name = attr("name") || "rating";
            input.value = String(step);
            input.defaultChecked = attr("value") === String(step);
            if (step === min && this.hasAttribute("required")) input.required = true;
            const description = ratingDescription(
                id,
                step === min,
                step === max,
                attr("min-label"),
                attr("max-label"),
            );
            if (description) input.setAttribute("aria-describedby", description);
            label.append(input, ` ${step}`);
            options.append(label);
        }
        fieldset.append(options);
        if (attr("max-label")) fieldset.append(anchor("max"));
    }

    get value(): string {
        if (!this.#fieldset) return this.getAttribute("value") ?? "";
        return this.#fieldset.querySelector<HTMLInputElement>("input:checked")?.value ?? "";
    }
}
