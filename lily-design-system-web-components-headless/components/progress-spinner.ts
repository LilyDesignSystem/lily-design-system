// ProgressSpinner component
//
// An indeterminate loading indicator: a <div role="status"
// aria-live="polite">. The custom element stands in for the wrapper div
// directly (see lib/dom-utils.applySelfClassName). Unlike ProgressCircle
// (a specific percentage), this indicates an ongoing process of unknown
// duration, so it carries no aria-value* attributes.
//
// Attributes:
//   label — REQUIRED. Accessible name describing the loading state, via
//     aria-label.
//
// References:
//   - components/progress-spinner/index.md (canonical contract)
//   - WAI-ARIA status role: https://www.w3.org/WAI/ARIA/apd/roles/status/

import { applySelfClassName, followSelf } from "../lib/dom-utils.js";
import { setOrRemove, applyLiveRegion } from "../lib/live-element.js";

export class ProgressSpinner extends HTMLElement {
    #built = false;

    // A change to label or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return ["atomic", "live", "label", "class"];
    }

    attributeChangedCallback(name: string): void {
        if (this.#built) applyLiveRegion(this, this, "polite");
        if (this.#built) followSelf(this, "progress-spinner", name);
    }

    connectedCallback(): void {
        if (this.#built) return;
        this.#built = true;

        applySelfClassName(this, "progress-spinner");
        this.setAttribute("role", "status");
        applyLiveRegion(this, this, "polite");
        const label = this.getAttribute("label");
        if (label !== null) this.setAttribute("aria-label", label);
    }
}
