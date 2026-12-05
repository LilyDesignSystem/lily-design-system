// DrillBackButton component
//
// Goes one level up. Hidden in the top level.
//
// Attributes:
//   label — accessible name, via aria-label.

import {
    moveChildrenInto,
    passThroughAttributes,
    rootClassName,
    followLabel,
} from "../lib/dom-utils.js";

const HANDLED: ReadonlySet<string> = new Set(["label"]);

export class DrillBackButton extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["class", "label"];
    }

    attributeChangedCallback(): void {
        followLabel(this, "button.drill-back-button", "drill-back-button");
    }

    connectedCallback(): void {
        if (this.querySelector(":scope > button.drill-back-button")) return;

        const el = document.createElement("button");
        el.setAttribute("type", "button");
        el.className = rootClassName(this, "drill-back-button");
        passThroughAttributes(this, el, HANDLED);
        const label = this.getAttribute("label");
        if (label !== null) el.setAttribute("aria-label", label);

        moveChildrenInto(this, el);
        this.appendChild(el);
    }
}
