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
//   required — presence-based boolean; adds a visually-decorative
//     (aria-hidden) asterisk and a data-required attribute.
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
// References:
//   - components/field/index.md (canonical contract)
//   - WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/
//   - WAI-ARIA Error Handling: https://www.w3.org/WAI/WCAG22/Techniques/aria/ARIA21

import { applySelfClassName, labelableControl, nextId } from "../lib/dom-utils.js";
import { attachFieldLink, newFieldLinkMemory } from "../lib/field-control.js";

export class Field extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["label", "description", "error", "required", "input-id"];
    }

    #built = false;
    #labelEl: HTMLLabelElement | null = null;
    #labelText: Text | null = null;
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

        if (!explicitId) {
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
        const text = document.createTextNode("");
        label.appendChild(text);
        this.#labelEl = label;
        this.#labelText = text;
        this.insertBefore(label, this.#anchor);

        this.#sync();
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #sync(): void {
        if (!this.#built) return;
        const label = this.getAttribute("label") ?? "";
        const required = this.hasAttribute("required");
        this.#labelText!.textContent = label;

        this.toggleAttribute("data-required", required);
        this.#syncAsterisk(required);

        const description = this.getAttribute("description");
        if (description !== null) {
            if (!this.#descriptionEl) {
                const p = document.createElement("p");
                p.id = this.#descriptionId;
                this.#descriptionEl = p;
                this.insertBefore(p, this.#anchor);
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
                p.setAttribute("role", "alert");
                this.#errorEl = p;
                this.appendChild(p);
            }
            this.#errorEl.textContent = error;
        } else if (this.#errorEl) {
            this.#errorEl.remove();
            this.#errorEl = null;
        }
        this.#link();
    }

    #link(): void {
        this.#unlink?.();
        this.#unlink = null;
        if (!this.isConnected) return;
        const describedBy =
            [this.#descriptionEl ? this.#descriptionId : "", this.#errorEl ? this.#errorId : ""]
                .filter(Boolean)
                .join(" ") || undefined;
        this.#unlink = attachFieldLink(
            this,
            { id: this.#fieldId, describedBy, invalid: this.#errorEl !== null },
            this.#linkMemory,
        );
    }

    #syncAsterisk(required: boolean): void {
        const label = this.#labelEl!;
        let asterisk = label.querySelector(":scope > span[aria-hidden]");
        if (required) {
            if (!asterisk) {
                asterisk = document.createElement("span");
                asterisk.setAttribute("aria-hidden", "true");
                asterisk.textContent = " *";
                label.appendChild(asterisk);
            }
        } else if (asterisk) {
            asterisk.remove();
        }
    }
}
