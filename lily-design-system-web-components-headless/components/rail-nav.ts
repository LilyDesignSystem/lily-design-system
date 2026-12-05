// RailNav component
//
// A named navigation rail: expanded (icons and labels) or compact (icons only). The host builds a <nav class="rail-nav">
// around its children, with data-state for theme CSS.
//
// Attributes:
//   label          — REQUIRED. Accessible name of the navigation.
//   compact        — present: folded to icons. Set or remove it to control the rail.
//   collapsible    — "false": no fold button (inside a drawer).
//   expand-label   — the fold button's text while compact.
//   collapse-label — the fold button's text while expanded.
//
// A child with slot="icon" becomes the fold button's icon. Events: "lily-change" (bubbling, composed), with
// detail.expanded, after the button is pressed.

import { revealWhenCompact } from "../lib/tooltip-trigger.js";
import {
    followLabel,
    moveChildrenInto,
    passThroughAttributes,
    rootClassName,
} from "../lib/dom-utils.js";

const HANDLED: ReadonlySet<string> = new Set([
    "label",
    "compact",
    "collapsible",
    "expand-label",
    "collapse-label",
]);

export class RailNav extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["class", "label", "compact", "expand-label", "collapse-label"];
    }

    #wired: { destroy(): void } | undefined;

    connectedCallback(): void {
        let nav = this.querySelector<HTMLElement>(":scope > nav.rail-nav");
        if (!nav) {
            nav = document.createElement("nav");
            nav.className = rootClassName(this, "rail-nav");
            passThroughAttributes(this, nav, HANDLED);
            const icon = this.querySelector(':scope > [slot="icon"]');
            icon?.remove();
            moveChildrenInto(this, nav);
            if (this.getAttribute("collapsible") !== "false") nav.prepend(...this.#toggle(icon));
            this.appendChild(nav);
        }
        this.#sync();
        const button = nav.querySelector<HTMLElement>(":scope > .rail-nav-toggle");
        const tip = button?.nextElementSibling as HTMLElement | null | undefined;
        if (button && tip) this.#wired = revealWhenCompact(button, tip);
    }

    disconnectedCallback(): void {
        this.#wired?.destroy();
        this.#wired = undefined;
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #toggle(icon: Element | null): HTMLElement[] {
        const button = document.createElement("button");
        button.type = "button";
        button.className = "rail-nav-toggle";
        if (icon) {
            const holder = document.createElement("span");
            holder.className = "rail-nav-toggle-icon";
            holder.setAttribute("aria-hidden", "true");
            holder.appendChild(icon);
            button.appendChild(holder);
        }
        const label = document.createElement("span");
        label.className = "rail-nav-toggle-label";
        button.appendChild(label);
        button.addEventListener("click", () => {
            const expanded = this.hasAttribute("compact");
            this.toggleAttribute("compact", !expanded);
            this.dispatchEvent(
                new CustomEvent("lily-change", {
                    bubbles: true,
                    composed: true,
                    detail: { expanded },
                }),
            );
        });
        const tip = document.createElement("div");
        tip.className = "tooltip rail-nav-tooltip";
        tip.setAttribute("popover", "manual");
        tip.setAttribute("aria-hidden", "true");
        return [button, tip];
    }

    #sync(): void {
        followLabel(this, "nav.rail-nav", "rail-nav");
        const nav = this.querySelector<HTMLElement>(":scope > nav.rail-nav");
        if (!nav) return;
        const compact = this.hasAttribute("compact");
        nav.setAttribute("data-state", compact ? "compact" : "expanded");
        const text = this.getAttribute(compact ? "expand-label" : "collapse-label") ?? "";
        const label = nav.querySelector(":scope > .rail-nav-toggle > .rail-nav-toggle-label");
        if (!label) return;
        label.textContent = text;
        label.parentElement!.nextElementSibling!.textContent = text;
    }
}
