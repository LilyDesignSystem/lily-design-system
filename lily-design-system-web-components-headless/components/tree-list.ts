// TreeList component
//
// A hierarchical list using the ARIA tree role with keyboard navigation
// between `[role="treeitem"]` descendants: ArrowDown/ArrowUp move focus
// (wrapping), Home/End jump to the first/last item. For a fully labelled
// tree landmark, wrap this inside TreeNav.
//
// Attributes:
//   label — REQUIRED. Accessible name for the tree, via aria-label.
//   ...rest — spread onto the <ol>.
//
// Keyboard:
//   ArrowDown — focus the next tree item, wrapping to the first.
//   ArrowUp — focus the previous tree item, wrapping to the last.
//   Home — focus the first tree item.
//   End — focus the last tree item.
//   ArrowRight — expand a collapsed branch, or move to the first child of an expanded one.
//   ArrowLeft — collapse an expanded branch, or move to the parent. Both are swapped in right-to-left.
//
// References:
//   - components/tree-list/index.md (canonical contract)
//   - WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
//   - WAI-ARIA tree role: https://www.w3.org/TR/wai-aria-1.2/#tree

import { setTreeExpanded, treeListKey } from "../lib/tree-list-keys.js";
import {
    moveChildrenInto,
    passThroughAttributes,
    rootClassName,
    followLabel,
} from "../lib/dom-utils.js";

const HANDLED = new Set(["label"]);

export class TreeList extends HTMLElement {
    // A change to label or class is shown (tasks.md P50-T28); the content is the consumer's children.
    static get observedAttributes(): string[] {
        return ["label", "class"];
    }

    attributeChangedCallback(): void {
        followLabel(this, "ol.tree-list", "tree-list");
    }

    connectedCallback(): void {
        if (this.querySelector(":scope > ol.tree-list")) return;

        const ol = document.createElement("ol");
        ol.className = rootClassName(this, "tree-list");
        ol.setAttribute("role", "tree");
        const label = this.getAttribute("label");
        if (label !== null) ol.setAttribute("aria-label", label);
        passThroughAttributes(this, ol, HANDLED);
        ol.addEventListener("keydown", (event) => treeListKey(event, ol, setTreeExpanded));

        moveChildrenInto(this, ol);
        this.appendChild(ol);
    }
}
