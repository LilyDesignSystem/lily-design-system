// RailLink component
//
// One native link in a rail-nav, the same element expanded and compact.
//
// Attributes:
//   href     — REQUIRED. Where the link goes.
//   label    — REQUIRED. The destination's full name.
//   initials — shown as the icon when the element has no children.
//   current  — present: this is the current page (aria-current="page").
//
// Children are the icon (decorative). Other attributes, such as target and rel, go to the <a>.

import { revealWhenCompact } from "../lib/tooltip-trigger.js";
import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

const HANDLED: ReadonlySet<string> = new Set(["href", "label", "initials", "current"]);

export class RailLink extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["class", "href", "label", "initials", "current"];
    }

    #wired: { destroy(): void } | undefined;
    #hasIcon = false;

    connectedCallback(): void {
        let link = this.querySelector<HTMLAnchorElement>(":scope > a.rail-link");
        if (!link) {
            link = document.createElement("a");
            link.className = rootClassName(this, "rail-link");
            passThroughAttributes(this, link, HANDLED);
            const icon = document.createElement("span");
            icon.className = "rail-link-icon";
            icon.setAttribute("aria-hidden", "true");
            this.#hasIcon = this.children.length > 0;
            moveChildrenInto(this, icon);
            const label = document.createElement("span");
            label.className = "rail-link-label";
            link.append(icon, label);
            const tip = document.createElement("div");
            tip.className = "tooltip rail-link-tooltip";
            tip.setAttribute("popover", "manual");
            tip.setAttribute("aria-hidden", "true");
            this.append(link, tip);
        }
        this.#sync();
        this.#wired = revealWhenCompact(link, link.nextElementSibling as HTMLElement);
    }

    disconnectedCallback(): void {
        this.#wired?.destroy();
        this.#wired = undefined;
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #sync(): void {
        const link = this.querySelector<HTMLAnchorElement>(":scope > a.rail-link");
        if (!link) return;
        link.className = rootClassName(this, "rail-link");
        const href = this.getAttribute("href");
        if (href === null) link.removeAttribute("href");
        else link.setAttribute("href", href);
        if (this.hasAttribute("current")) link.setAttribute("aria-current", "page");
        else link.removeAttribute("aria-current");
        const text = this.getAttribute("label") ?? "";
        link.querySelector(":scope > .rail-link-label")!.textContent = text;
        link.nextElementSibling!.textContent = text;
        if (!this.#hasIcon)
            link.querySelector(":scope > .rail-link-icon")!.textContent =
                this.getAttribute("initials") ?? "";
    }
}
