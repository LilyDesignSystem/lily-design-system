// Sonner component
//
// A toast notification region: a <div role="region" aria-live="polite">
// named landmark where the consumer appends individual toast elements.
// The custom element stands in for the wrapper div directly (see
// lib/dom-utils.applySelfClassName). No internal state — purely a
// structural wrapper; the consumer manages toast lifecycle.
//
// Attributes:
//   label — REQUIRED. Accessible name identifying the notification
//     area, via aria-label.
//
// References:
//   - components/sonner/index.md (canonical contract)
//   - WAI-ARIA Live Regions: https://www.w3.org/TR/wai-aria-1.2/#aria-live
//   - WAI-ARIA region role: https://www.w3.org/TR/wai-aria-1.2/#region

import { applySelfClassName, followSelf } from "../lib/dom-utils.js";
import { setOrRemove, applyLiveRegion } from "../lib/live-element.js";

export class Sonner extends HTMLElement {
    #built = false;

    // A change to label or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return ["atomic", "live", "label", "class"];
    }

    attributeChangedCallback(name: string): void {
        if (this.#built) applyLiveRegion(this, this, "polite");
        if (this.#built) followSelf(this, "sonner", name);
    }

    connectedCallback(): void {
        if (this.#built) return;
        this.#built = true;

        applySelfClassName(this, "sonner");
        this.setAttribute("role", "region");
        const label = this.getAttribute("label");
        if (label !== null) this.setAttribute("aria-label", label);
        applyLiveRegion(this, this, "polite");
    }
}
