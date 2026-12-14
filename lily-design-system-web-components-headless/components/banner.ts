// Banner component
//
// A dismissible <div role="region" aria-live="polite"> landmark. The
// custom element stands in for the wrapper div directly (see
// lib/dom-utils.applySelfClassName).
//
// Attributes:
//   label — accessible name for the region, via aria-label; a region with no
//     name is not a landmark.
//   live — "polite" (default), "assertive" or "off", rendered as aria-live.
//   type — "info" | "success" | "warning" | "error", default "info".
//     Exposed as data-type.
//   dismissible — presence-based boolean; renders a dismiss button.
//   close-label — accessible name for the dismiss button, via aria-label.
//
// Fires a bubbling, composed "lily-close" CustomEvent when dismissed, then
// sets the `hidden` attribute.
//
// References:
//   - components/banner/index.md (canonical contract)

import { applySelfClassName } from "../lib/dom-utils.js";
import { LiveElement, setOrRemove, applyLiveRegion } from "../lib/live-element.js";

// A change to type, dismissible, close-label or class is shown (tasks.md P50-T28): dismissible added later
// brings the close button, and removed takes it away. The message is the consumer's children.
export class Banner extends LiveElement {
    #dismiss: HTMLButtonElement | null = null;

    static get observedAttributes(): string[] {
        return ["atomic", "label", "live", "type", "dismissible", "close-label", "class"];
    }

    protected update(): void {
        applySelfClassName(this, "banner");
        this.setAttribute("role", "region");
        applyLiveRegion(this, this, "polite");
        setOrRemove(this, "aria-label", this.getAttribute("label"));
        this.setAttribute("data-type", this.getAttribute("type") ?? "info");

        if (!this.hasAttribute("dismissible")) {
            this.#dismiss?.remove();
            this.#dismiss = null;
            return;
        }
        if (!this.#dismiss) {
            this.#dismiss = document.createElement("button");
            this.#dismiss.type = "button";
            this.#dismiss.className = "banner-dismiss";
            this.#dismiss.addEventListener("click", this.#onDismiss);
            this.appendChild(this.#dismiss);
        }
        setOrRemove(this.#dismiss, "aria-label", this.getAttribute("close-label"));
    }

    #onDismiss = (): void => {
        this.dispatchEvent(new CustomEvent("lily-close", { bubbles: true, composed: true }));
        this.hidden = true;
    };
}
