// SortableList — an ordered list the person can reorder with move up and move down buttons, without dragging.
//
// The host <lily-sortable-list label="…"> renders an <ol class="sortable-list"> and moves its children into it; each
// <lily-sortable-list-item> becomes an <li> with move-up and move-down buttons. The list moves an item itself
// (lib/sortable-list.ts, shared with the HTML, Nunjucks and Alpine catalogs): a move button moves its <li> one place,
// keeps focus, marks the ends aria-disabled and dispatches `move` (detail: {from, to}).
// Properties: onMove — optional, called with {from, to}.

import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";
import { attach, updateEnds, type SortableMove } from "../lib/sortable-list.js";

const HANDLED = new Set(["label"]);

export class SortableList extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["label", "class"];
    }

    onMove: ((move: SortableMove) => void) | undefined;

    #observer: MutationObserver | null = null;
    #wired: { destroy(): void } | null = null;

    attributeChangedCallback(): void {
        const ol = this.querySelector<HTMLOListElement>(":scope > ol.sortable-list");
        if (!ol) return;
        ol.className = rootClassName(this, "sortable-list");
        setOrRemove(ol, "aria-label", this.getAttribute("label"));
    }

    connectedCallback(): void {
        let ol = this.querySelector<HTMLOListElement>(":scope > ol.sortable-list");
        if (!ol) {
            ol = document.createElement("ol");
            ol.className = rootClassName(this, "sortable-list");
            const label = this.getAttribute("label");
            if (label !== null) ol.setAttribute("aria-label", label);
            passThroughAttributes(this, ol, HANDLED);
            moveChildrenInto(this, ol);
            this.appendChild(ol);
        }
        const list = ol;
        this.#wired = attach(list, { onMove: (move) => this.onMove?.(move) });
        // Items become <li>s as they connect; keep the ends right as they arrive or leave.
        this.#observer = new MutationObserver(() => updateEnds(list));
        this.#observer.observe(list, { childList: true });
    }

    disconnectedCallback(): void {
        this.#wired?.destroy();
        this.#observer?.disconnect();
    }
}
