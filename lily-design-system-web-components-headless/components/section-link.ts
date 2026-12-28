// SectionLink component
//
// One section link in the navigation.
//
// Attributes:
//   href — link target. Default "#top".
//   current — presence-based boolean; sets aria-current="page" when this
//     link represents the current page.
//   ...rest — spread onto the <a>.
//
// References:
//   - components/section-link/index.md (canonical contract)
//   - MDN aria-current: https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Attributes/aria-current

import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

const HANDLED = new Set(["href", "current"]);

export class SectionLink extends HTMLElement {
    // A change to href, current or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return ["href", "current", "class"];
    }

    attributeChangedCallback(): void {
        const el = this.querySelector<HTMLAnchorElement>(":scope > a.section-link");
        if (!el) return;
        el.className = rootClassName(this, "section-link");
        el.setAttribute("href", this.getAttribute("href") ?? "#top");
        if (this.hasAttribute("current")) el.setAttribute("aria-current", "page");
        else el.removeAttribute("aria-current");
    }

    connectedCallback(): void {
        if (this.querySelector(":scope > a.section-link")) return;

        const a = document.createElement("a");
        a.className = rootClassName(this, "section-link");
        a.setAttribute("href", this.getAttribute("href") ?? "#top");
        if (this.hasAttribute("current")) a.setAttribute("aria-current", "page");
        passThroughAttributes(this, a, HANDLED);

        moveChildrenInto(this, a);
        this.appendChild(a);
    }
}
