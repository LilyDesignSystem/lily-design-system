// DateField component
//
// A date asked for as three parts, day, month and year, in a <fieldset> named by its
// <legend>, with optional helper text and an error message, all linked by generated
// ids. The element builds a <fieldset class="date-field"> inside itself. The order of
// the parts and every label are the consumer's: there is no regional or English default.
//
// Attributes:
//   label — REQUIRED. The legend, naming the whole date.
//   day-label, month-label, year-label — each REQUIRED when its part is shown. The parts' labels.
//   order — "ymd" (ISO 8601, default) | "dmy" | "mdy". The order of the parts.
//   precision — "day" (default) | "month" | "year". A month asks for month and year, a year for the year alone;
//     the value is YYYY-MM or YYYY, never padded with an invented day or month (openEHR DV_DATE, FHIR partial dates).
//   value — YYYY-MM-DD once all three parts are filled, else ""; also a live `value`
//     property. A new value fills the parts; "input" and "change" bubble from the parts.
//   name — optional base name: the parts are {name}-day, -month, -year.
//   autocomplete — "bday", optional: the parts autocomplete as bday-day, -month, -year.
//   description, error — optional, linked from the fieldset.
//   required, disabled — presence-based booleans.
//   id — optional base id for the parts (read once and removed from the host).
//
// References:
//   - components/date-field/index.md (canonical contract)
//   - WAI Forms Tutorial, grouping controls: https://www.w3.org/WAI/tutorials/forms/grouping/

import { afterFieldReset } from "../lib/after-form-reset.js";
import { nextId, passThroughAttributes, rootClassName, idTokens } from "../lib/dom-utils.js";

import { dateParts, dateSequence, join, split, type Part, type Parts } from "../lib/date-parts.js";

const HANDLED = new Set([
    "label",
    "day-label",
    "month-label",
    "year-label",
    "order",
    "precision",
    "value",
    "name",
    "form",
    "autocomplete",
    "description",
    "error",
    "required",
    "disabled",
    "id",
    "aria-describedby",
]);

export class DateField extends HTMLElement {
    static get observedAttributes(): string[] {
        return [...HANDLED].filter((name) => name !== "id");
    }

    #built = false;
    #fieldset: HTMLFieldSetElement | null = null;
    #legend: HTMLLegendElement | null = null;
    #inputs: Record<Part, HTMLInputElement> | null = null;
    #labels: Record<Part, HTMLLabelElement> | null = null;
    #descriptionEl: HTMLParagraphElement | null = null;
    #errorEl: HTMLParagraphElement | null = null;
    #baseId = "";
    #initial: string | null = null;
    #stopReset?: () => void;

    connectedCallback(): void {
        if (this.#built) {
            this.#stopReset = afterFieldReset(this.#fieldset!, this.#reflectValue);
            return;
        }
        this.#built = true;

        const explicitId = this.getAttribute("id");
        if (explicitId) this.removeAttribute("id");
        this.#baseId = explicitId || nextId("lily-date-field");

        const fieldset = document.createElement("fieldset");
        fieldset.className = rootClassName(this, "date-field");
        passThroughAttributes(this, fieldset, HANDLED);
        const legend = document.createElement("legend");
        fieldset.appendChild(legend);

        const labels = {} as Record<Part, HTMLLabelElement>;
        const inputs = {} as Record<Part, HTMLInputElement>;
        for (const part of ["year", "month", "day"] as Part[]) {
            const label = document.createElement("label");
            label.htmlFor = `${this.#baseId}-${part}`;
            const input = document.createElement("input");
            input.className = `date-field-${part}`;
            input.id = `${this.#baseId}-${part}`;
            input.type = "text";
            input.inputMode = "numeric";
            input.maxLength = part === "year" ? 4 : 2;
            input.addEventListener("input", this.#reflectValue);
            labels[part] = label;
            inputs[part] = input;
        }
        this.#fieldset = fieldset;
        this.#legend = legend;
        this.#labels = labels;
        this.#inputs = inputs;
        this.appendChild(fieldset);

        this.#initial = this.getAttribute("value");
        this.#sync("precision");
        this.#stopReset = afterFieldReset(fieldset, this.#reflectValue);
    }

    disconnectedCallback(): void {
        this.#stopReset?.();
        this.#stopReset = undefined;
    }

    attributeChangedCallback(name: string, oldValue: string | null, newValue: string | null): void {
        if (name === "precision" && oldValue === newValue) return;
        this.#sync(name);
    }

    get value(): string {
        return this.#inputs
            ? join(this.#parts(), this.#shown())
            : (this.getAttribute("value") ?? "");
    }

    set value(v: string) {
        this.setAttribute("value", v);
    }

    #shown(): Part[] {
        return dateParts(this.getAttribute("precision"));
    }

    #parts(): Parts {
        const i = this.#inputs!;
        return { year: i.year.value, month: i.month.value, day: i.day.value };
    }

    #sync(changed: string): void {
        if (!this.#built) return;
        const fieldset = this.#fieldset!;
        const inputs = this.#inputs!;
        const labels = this.#labels!;

        this.#legend!.textContent = this.getAttribute("label") ?? "";
        labels.day.textContent = this.getAttribute("day-label") ?? "";
        labels.month.textContent = this.getAttribute("month-label") ?? "";
        labels.year.textContent = this.getAttribute("year-label") ?? "";

        const shown = this.#shown();
        const sequence = dateSequence(this.getAttribute("order"), shown);
        for (const part of ["year", "month", "day"] as Part[]) {
            if (shown.includes(part)) continue;
            // A part this precision does not ask for leaves the fieldset, and the form, entirely.
            labels[part].remove();
            inputs[part].remove();
            inputs[part].value = "";
            inputs[part].defaultValue = "";
        }
        const precision = this.getAttribute("precision");
        if (precision === "month" || precision === "year") fieldset.dataset.precision = precision;
        else delete fieldset.dataset.precision;
        // Leave focused inputs in place when typing, validating or relabelling.
        if (changed === "order" || changed === "precision") {
            let cursor = this.#legend!.nextSibling;
            for (const part of sequence) {
                for (const node of [labels[part], inputs[part]]) {
                    if (node !== cursor) fieldset.insertBefore(node, cursor);
                    cursor = node.nextSibling;
                }
            }
        }

        if (changed === "precision") {
            const defaults = split(this.#initial, shown);
            for (const part of sequence) inputs[part].defaultValue = defaults[part];
        }
        if (changed === "value" || changed === "precision") {
            const value = this.getAttribute("value");
            if (changed === "precision" || value !== join(this.#parts(), shown)) {
                const parts = split(value, shown);
                for (const part of sequence) inputs[part].value = parts[part];
            }
        }

        const form = this.getAttribute("form");
        for (const element of [fieldset, ...sequence.map((part) => inputs[part])]) {
            if (form === null) element.removeAttribute("form");
            else element.setAttribute("form", form);
        }
        const name = this.getAttribute("name");
        const autocomplete = this.getAttribute("autocomplete");
        const required = this.hasAttribute("required");
        for (const part of sequence) {
            if (name) inputs[part].name = `${name}-${part}`;
            else inputs[part].removeAttribute("name");
            if (autocomplete === "bday") inputs[part].setAttribute("autocomplete", `bday-${part}`);
            else inputs[part].removeAttribute("autocomplete");
            inputs[part].required = required;
        }
        fieldset.disabled = this.hasAttribute("disabled");

        const describedBy: string[] = [];
        const description = this.getAttribute("description");
        if (description !== null) {
            if (!this.#descriptionEl) {
                this.#descriptionEl = document.createElement("p");
                this.#descriptionEl.id = `${this.#baseId}-desc`;
                fieldset.insertBefore(this.#descriptionEl, this.#errorEl);
            }
            this.#descriptionEl.textContent = description;
            describedBy.push(this.#descriptionEl.id);
        } else if (this.#descriptionEl) {
            this.#descriptionEl.remove();
            this.#descriptionEl = null;
        }

        const error = this.getAttribute("error");
        if (error !== null) {
            if (!this.#errorEl) {
                this.#errorEl = document.createElement("p");
                this.#errorEl.id = `${this.#baseId}-error`;
                this.#errorEl.setAttribute("role", "alert");
                fieldset.appendChild(this.#errorEl);
            }
            this.#errorEl.textContent = error;
            describedBy.push(this.#errorEl.id);
        } else if (this.#errorEl) {
            this.#errorEl.remove();
            this.#errorEl = null;
        }
        // The host's own description is read after the field's words.
        describedBy.push(...idTokens(this.getAttribute("aria-describedby")));
        if (describedBy.length) fieldset.setAttribute("aria-describedby", describedBy.join(" "));
        else fieldset.removeAttribute("aria-describedby");
        for (const part of sequence) {
            if (error !== null) inputs[part].setAttribute("aria-invalid", "true");
            else inputs[part].removeAttribute("aria-invalid");
        }
    }

    #reflectValue = (): void => {
        const value = join(this.#parts(), this.#shown());
        if (this.getAttribute("value") !== value) this.setAttribute("value", value);
    };
}
