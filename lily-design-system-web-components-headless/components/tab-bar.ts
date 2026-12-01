// TabBar component
//
// A <div role="tablist"> container with built-in arrow-key navigation
// between `[role="tab"]` descendants (rendered by TabBarButton). No native
// element behaviour is worth deferring to for a plain `<div>`, so the
// custom element instance itself stands in for the wrapper (see
// lib/dom-utils.applySelfClassName).
//
// Attributes:
//   label — REQUIRED. Accessible name for the tab list, via aria-label.
//
// Keyboard:
//   ArrowRight — focus the next tab, wrapping to the first (ArrowLeft in right-to-left).
//   ArrowLeft — focus the previous tab, wrapping to the last (ArrowRight in right-to-left).
//   ArrowDown / ArrowUp instead, when aria-orientation is vertical; a disabled tab is passed over.
//   Home — focus the first tab.
//   End — focus the last tab.
//
// References:
//   - components/tab-bar/index.md (canonical contract)
//   - WAI-ARIA Tabs Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/tabs/

import { applySelfClassName, followSelf } from "../lib/dom-utils.js";
import { attachTabs } from "../lib/widget-keys.js";

export class TabBar extends HTMLElement {
    #built = false;

    // A change to label or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return ["label", "class"];
    }

    attributeChangedCallback(name: string): void {
        if (this.#built) followSelf(this, "tab-bar", name);
    }

    connectedCallback(): void {
        if (this.#built) return;
        this.#built = true;

        applySelfClassName(this, "tab-bar");
        this.setAttribute("role", "tablist");
        const label = this.getAttribute("label");
        if (label !== null) this.setAttribute("aria-label", label);
        // The keys are shared (tasks.md P50-T25): arrows swapped in right-to-left, Up and Down when aria-orientation is vertical, a disabled tab passed over.
        attachTabs(this);
    }
}
