// Badge component
//
// A <span> (a live region only with live) for a small piece of status/count/label content.
//
// Attributes:
//   type — "default" | "info" | "success" | "warning" | "error", default
//     "default". Exposed as data-type.
//   label — optional accessible label override, via aria-label.
//
// References:
//   - components/badge/index.md (canonical contract)

import { badgeName } from "../lib/badge-name.js";
import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { LiveElement, setOrRemove } from "../lib/live-element.js";

const HANDLED = new Set(["type", "label", "live", "aria-label", "aria-labelledby"]);

// A change to its attributes, or to class, is shown (tasks.md P50-T28).
export class Badge extends LiveElement {
    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    protected update(): void {
        const existing = this.querySelector<HTMLSpanElement>(":scope > span.badge");
        const span = existing ?? document.createElement("span");
        span.className = rootClassName(this, "badge");
        // A live region only with `live` (tasks.md P85-T5); a labelled static badge is role="img".
        const { name, reference, named } = badgeName(
            this.getAttribute("label"),
            this.getAttribute("aria-label"),
            this.getAttribute("aria-labelledby"),
        );
        const live = this.hasAttribute("live") && this.getAttribute("live") !== "false";
        setOrRemove(span, "role", live ? "status" : named ? "img" : null);
        span.setAttribute("data-type", this.getAttribute("type") ?? "default");
        setOrRemove(span, "aria-label", name ?? null);
        setOrRemove(span, "aria-labelledby", reference ?? null);
        if (existing) return;
        passThroughAttributes(this, span, HANDLED);
        moveChildrenInto(this, span);
        this.appendChild(span);
    }
}
