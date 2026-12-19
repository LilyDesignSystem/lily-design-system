// Splitter component
//
// A draggable divider for resizing adjacent panels. Renders a
// <div role="separator">; the custom element stands in for that div
// directly (see lib/dom-utils.applySelfClassName) since <div> has no
// native behaviour worth preserving as a separate element. Dragging and
// arrow-key resizing are the consumer's responsibility (per the canonical
// contract); this component only owns the static ARIA separator shape and
// keyboard focusability. The consumer updates aria-valuenow directly on
// this element (it IS the ARIA-carrying node) as the user drags.
//
// Attributes:
//   label — REQUIRED. Accessible name, via aria-label.
//   orientation — "horizontal" | "vertical", default "vertical".
//
// References:
//   - components/splitter/index.md (canonical contract)
//   - WAI-ARIA Window Splitter Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/windowsplitter/
//   - WAI-ARIA Separator Role: https://www.w3.org/TR/wai-aria-1.2/#separator

import { attachSplitter } from "../lib/widget-keys.js";
import { applySelfClassName } from "../lib/dom-utils.js";

export class Splitter extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["label", "orientation"];
    }

    #built = false;

    connectedCallback(): void {
        if (!this.#built) {
            this.#built = true;
            applySelfClassName(this, "splitter");
            this.setAttribute("role", "separator");
            this.tabIndex = 0;
            this.setAttribute("aria-valuenow", this.getAttribute("value") ?? "50");
            this.setAttribute("aria-valuemin", this.getAttribute("min") ?? "0");
            this.setAttribute("aria-valuemax", this.getAttribute("max") ?? "100");
            // step: how far one arrow press moves it, read when the keys attach. A moving key press and the end of a
            // pointer drag dispatch "splitter-commit" with detail.value, the place to save the layout (tasks.md P85-T9).
            // unit-size: pixels per unit, for a drag relative to where it was pressed; 1 makes the value CSS pixels.
            attachSplitter(this, {
                step: this.#positive("step"),
                unitSize: this.#positive("unit-size"),
            });
        }
        this.#sync();
    }

    #positive(name: string): number | undefined {
        const raw = this.getAttribute(name);
        if (raw === null) return undefined;
        const value = Number(raw);
        if (!(value > 0)) throw new RangeError(`lily-splitter: ${name} must be a positive number`);
        return value;
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #sync(): void {
        if (!this.#built) return;
        const label = this.getAttribute("label");
        if (label !== null) this.setAttribute("aria-label", label);
        this.setAttribute("aria-orientation", this.getAttribute("orientation") ?? "vertical");
    }
}
