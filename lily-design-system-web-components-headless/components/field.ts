// Field component
//
// A form field wrapper combining a <label>, the consumer's own form
// control (light-DOM children, left exactly where they are), optional
// helper text, and an optional validation error — all linked via
// generated ids. The custom element stands in for the wrapper div
// directly (see lib/dom-utils.applySelfClassName).
//
// Attributes:
//   label — REQUIRED. Visible label text.
//   description — optional helper text, shown below the label.
//   error — optional error message, shown below the field content.
//   required — presence-based boolean; sets data-required. There is no
//     asterisk; put native required on the control yourself.
//   required-text, optional-text — optional words after the label of a
//     required field, or of one that is not ("(required)", "(optional)"),
//     read with the label.
//   error-prefix — optional words read before the error ("Error:"), in a
//     field-error-prefix span.
//   error-position — "before" or "after" (default): where the error sits.
//   described-by — optional ids of more text that describes the control,
//     read after the description and the error.
//   input-id — optional id of the consumer's control to link the label
//     to; auto-generated if omitted. When auto-generated, and the
//     consumer's first child element carries no id of its own, that
//     generated id is also assigned to it — otherwise an
//     auto-generated `for` would not actually reference anything.
//
// Links its words to the control (tasks.md P96-T46; lib/field-control.ts, from shared/): the control the label points at
// gets the description and error ids first in its aria-describedby, after none of the consumer's own are lost, and
// aria-invalid="true" while an error is shown; the field takes back only its own. A MutationObserver on the field keeps
// the link while it is connected (a Lily input that renders later still gets it), and stops when it is removed.
//
// The error is static text, not role="alert": several fields failing at once would each interrupt the screen reader. The
// control names it, and on submit the error-summary takes focus and is read (tasks.md P86-T3). For a group of controls use
// <lily-fieldset>: this element is its own wrapper, so it cannot become a fieldset (Svelte's `as`).
//
// References:
//   - components/field/index.md (canonical contract)
//   - WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
//   - WAI-ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21

import { applySelfClassName, labelableControl, nextId } from "../lib/dom-utils.js";
import { attachFieldLink, newFieldLinkMemory } from "../lib/field-control.js";

export class Field extends HTMLElement {
    static get observedAttributes(): string[] {
        return [
            "label",
            "description",
            "error",
            "error-prefix",
            "error-position",
            "described-by",
            "required",
            "required-text",
            "optional-text",
            "input-id",
        ];
    }

    #built = false;
    #labelEl: HTMLLabelElement | null = null;
    #descriptionEl: HTMLParagraphElement | null = null;
    #errorEl: HTMLParagraphElement | null = null;
    #anchor: ChildNode | null = null;
    #fieldId = "";
    #descriptionId = "";
    #errorId = "";
    #linkMemory = newFieldLinkMemory();
    #unlink: (() => void) | null = null;

    disconnectedCallback(): void {
        // Removed is free: the observer goes with the field (spec/headless, unused means free).
        this.#unlink?.();
        this.#unlink = null;
    }

    connectedCallback(): void {
        if (this.#built) {
            this.#link();
            return;
        }
        this.#built = true;

        this.#anchor = this.firstChild;

        const explicitId = this.getAttribute("input-id");
        this.#fieldId = explicitId || nextId("lily-field");
        this.#descriptionId = `${this.#fieldId}-description`;
        this.#errorId = `${this.#fieldId}-error`;

        const first = this.firstElementChild;
        // A composite (Combobox and the rest) names its inner control from its own `input-id` (P85-T24), not from its
        // host's id. One it already has is the id the label points at.
        const composite = first?.localName.includes("-") ? first : null;
        const given = composite?.getAttribute("input-id");
        if (!explicitId && given) this.#fieldId = given;

        if (!explicitId && !given) {
            const firstElement = this.firstElementChild;
            // A Lily input component that has already rendered holds its <input> inside: the id goes on that control,
            // which is the one a <label for> can label. One that has not rendered yet moves the host's id onto its
            // control when it does (passThroughAttributes).
            const control = firstElement ? (labelableControl(firstElement) ?? firstElement) : null;
            if (control && !control.id && !firstElement?.id) control.id = this.#fieldId;
            else if (control?.id) this.#fieldId = control.id;
        }

        applySelfClassName(this, "field");

        const label = document.createElement("label");
        label.htmlFor = this.#fieldId;
        label.className = "field-label";
        this.#labelEl = label;
        this.insertBefore(label, this.#anchor);

        this.#sync();

        // It may not be defined yet: then it is asked once it is.
        if (composite && !given) {
            const name = composite.localName;
            if (customElements.get(name)) this.#passId(composite);
            else void customElements.whenDefined(name).then(() => this.#passId(composite));
        }
    }

    /** Hand the field's id to a composite that takes `input-id`, so its inner control gets it and keeps it. */
    #passId(composite: Element): void {
        const type = customElements.get(composite.localName) as
            (CustomElementConstructor & { observedAttributes?: string[] }) | undefined;
        if (!type?.observedAttributes?.includes("input-id")) return;
        // Another element the consumer gave this id is the control, not the composite.
        const elsewhere = Array.from(this.querySelectorAll("[id]")).some(
            (el) => el.id === this.#fieldId && !composite.contains(el),
        );
        if (elsewhere) return;
        // The id names one element, and it is the control's, not the host's.
        if (composite.id === this.#fieldId) composite.removeAttribute("id");
        composite.setAttribute("input-id", this.#fieldId);
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #sync(): void {
        if (!this.#built) return;
        const label = this.getAttribute("label") ?? "";
        const required = this.hasAttribute("required");

        this.toggleAttribute("data-required", required);
        const words = this.getAttribute(required ? "required-text" : "optional-text");
        this.#labelEl!.replaceChildren(
            label,
            ...(words
                ? [" ", this.#span(required ? "field-required" : "field-optional", words)]
                : []),
        );

        const description = this.getAttribute("description");
        if (description !== null) {
            if (!this.#descriptionEl) {
                const p = document.createElement("p");
                p.id = this.#descriptionId;
                p.className = "field-description";
                this.#descriptionEl = p;
                this.#labelEl!.after(p);
            }
            this.#descriptionEl.textContent = description;
        } else if (this.#descriptionEl) {
            this.#descriptionEl.remove();
            this.#descriptionEl = null;
        }

        const error = this.getAttribute("error");
        if (error !== null) {
            if (!this.#errorEl) {
                const p = document.createElement("p");
                p.id = this.#errorId;
                p.className = "field-error";
                this.#errorEl = p;
            }
            const prefix = this.getAttribute("error-prefix");
            this.#errorEl.replaceChildren(
                ...(prefix ? [this.#span("field-error-prefix", prefix), " "] : []),
                error,
            );
            // Moved only when it is not already there, so the control keeps its place and its focus.
            if (this.getAttribute("error-position") === "before") {
                const after = this.#descriptionEl ?? this.#labelEl!;
                if (after.nextSibling !== this.#errorEl) after.after(this.#errorEl);
            } else if (this.lastChild !== this.#errorEl) this.appendChild(this.#errorEl);
        } else if (this.#errorEl) {
            this.#errorEl.remove();
            this.#errorEl = null;
        }
        this.toggleAttribute("data-invalid", this.#errorEl !== null);
        this.#link();
    }

    #span(className: string, text: string): HTMLSpanElement {
        const span = document.createElement("span");
        span.className = className;
        span.textContent = text;
        return span;
    }

    #link(): void {
        this.#unlink?.();
        this.#unlink = null;
        if (!this.isConnected) return;
        const describedBy =
            [
                this.#descriptionEl ? this.#descriptionId : "",
                this.#errorEl ? this.#errorId : "",
                this.getAttribute("described-by"),
            ]
                .filter(Boolean)
                .join(" ") || undefined;
        this.#unlink = attachFieldLink(
            this,
            { id: this.#fieldId, describedBy, invalid: this.#errorEl !== null },
            this.#linkMemory,
        );
    }
}
