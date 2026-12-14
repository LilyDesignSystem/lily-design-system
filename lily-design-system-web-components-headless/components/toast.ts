// Toast component
//
// A brief auto-dismissing notification message. Renders a <div> live
// region; the custom element stands in for that div directly (see
// lib/dom-utils.applySelfClassName) since <div> has no native behaviour
// worth preserving as a separate element. Uses `role="status"` +
// `aria-live="polite"` by default, or `role="alert"` +
// `aria-live="assertive"` when `urgent`.
//
// Attributes:
//   label — optional; aria-label for the toast region.
//   urgent — presence-based boolean. When present, uses role="alert" and
//     aria-live="assertive" instead of role="status" and aria-live="polite".
//
// References:
//   - components/toast/index.md (canonical contract)
//   - WAI-ARIA Alert Role: https://www.w3.org/TR/wai-aria-1.2/#alert
//   - WAI-ARIA Status Role: https://www.w3.org/TR/wai-aria-1.2/#status

import { applySelfClassName } from "../lib/dom-utils.js";
import { LiveElement, setOrRemove, applyLiveRegion } from "../lib/live-element.js";

// A change to urgent, label or class is shown (tasks.md P50-T28); the message is the consumer's children.
export class Toast extends LiveElement {
    static get observedAttributes(): string[] {
        return ["atomic", "live", "urgent", "label", "class"];
    }

    protected update(): void {
        applySelfClassName(this, "toast");
        const urgent = this.hasAttribute("urgent");
        this.setAttribute("role", urgent ? "alert" : "status");
        applyLiveRegion(this, this, urgent ? "assertive" : "polite");
        setOrRemove(this, "aria-label", this.getAttribute("label"));
    }
}
