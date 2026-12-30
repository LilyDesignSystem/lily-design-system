// ProgressCircle component
//
// A circular progress indicator: a <div role="progressbar"> with full
// ARIA value attributes, intended for CSS-driven radial rendering. The
// custom element stands in for the wrapper div directly (see
// lib/dom-utils.applySelfClassName).
//
// Attributes:
//   label — REQUIRED. Accessible name, via aria-label.
//   value — default 0.
//   min — default 0.
//   max — default 100.
//   ...rest — spread naturally, since the host IS the rendered element.
//
// References:
//   - components/progress-circle/index.md (canonical contract)
//   - MDN role="progressbar": https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Roles/progressbar_role

import { applySelfClassName } from "../lib/dom-utils.js";
import { LiveElement, setOrRemove } from "../lib/live-element.js";
import { rangePercent } from "../lib/range-value.js";

// A change to value, min, max, label or class is shown (tasks.md P50-T28): a progress that moves is the point of it.
export class ProgressCircle extends LiveElement {
    static get observedAttributes(): string[] {
        return ["label", "value", "min", "max", "class"];
    }

    protected update(): void {
        applySelfClassName(this, "progress-circle");
        this.setAttribute("role", "progressbar");
        setOrRemove(this, "aria-label", this.getAttribute("label"));
        this.setAttribute("aria-valuenow", this.getAttribute("value") ?? "0");
        this.setAttribute("aria-valuemin", this.getAttribute("min") ?? "0");
        this.setAttribute("aria-valuemax", this.getAttribute("max") ?? "100");
        const percent = rangePercent(
            this.getAttribute("value") ?? "0",
            this.getAttribute("min") ?? "0",
            this.getAttribute("max") ?? "100",
        );
        if (percent === undefined) this.style.removeProperty("--progress");
        else this.style.setProperty("--progress", String(percent));
    }
}
