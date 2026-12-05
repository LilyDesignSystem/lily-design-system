// DrillList component
//
// One level of a lily-drill-nav: a real <ol>. Its <lily-drill-list-item> children replace themselves with <li>.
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

export class DrillList extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["class", "label"];
    }

    attributeChangedCallback(): void {
        followLabel(this, "ol.drill-list", "drill-list");
    }

    connectedCallback(): void {
        if (this.querySelector(":scope > ol.drill-list")) return;

        const el = document.createElement("ol");
        el.className = rootClassName(this, "drill-list");
        passThroughAttributes(this, el, HANDLED);
        const label = this.getAttribute("label");
        if (label !== null) el.setAttribute("aria-label", label);

        moveChildrenInto(this, el);
        this.appendChild(el);
    }
}
