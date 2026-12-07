// NestList component
//
// One level of a lily-nest-nav: a real <ol>. Its <lily-nest-list-item> children replace themselves with <li>.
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

export class NestList extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["class", "label"];
    }

    attributeChangedCallback(): void {
        followLabel(this, "ol.nest-list", "nest-list");
    }

    connectedCallback(): void {
        if (this.querySelector(":scope > ol.nest-list")) return;

        const el = document.createElement("ol");
        el.className = rootClassName(this, "nest-list");
        passThroughAttributes(this, el, HANDLED);
        const label = this.getAttribute("label");
        if (label !== null) el.setAttribute("aria-label", label);

        moveChildrenInto(this, el);
        this.appendChild(el);
    }
}
