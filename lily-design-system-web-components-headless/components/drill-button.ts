// DrillButton component
//
// Opens the level in its row. lily-drill-nav sets aria-expanded and aria-controls.
//
// Attributes: none of its own; everything passes through.

import {
    moveChildrenInto,
    passThroughAttributes,
    rootClassName,
    followClass,
} from "../lib/dom-utils.js";

const HANDLED: ReadonlySet<string> = new Set();

export class DrillButton extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["class"];
    }

    attributeChangedCallback(): void {
        followClass(this, "button.drill-button", "drill-button");
    }

    connectedCallback(): void {
        if (this.querySelector(":scope > button.drill-button")) return;

        const el = document.createElement("button");
        el.setAttribute("type", "button");
        el.className = rootClassName(this, "drill-button");
        passThroughAttributes(this, el, HANDLED);

        moveChildrenInto(this, el);
        this.appendChild(el);
    }
}
