// FileTree component
//
// A <ul role="tree"> of consumer-supplied `<li role="treeitem">` items
// (nested `<ul role="group">` for folders) with the WAI-ARIA APG tree
// keyboard model over the VISIBLE items, using a roving tabindex (exactly
// one item has tabindex="0"). Opening and closing is by toggling
// aria-expanded; consumer CSS hides the group of a closed folder. No event
// is dispatched beyond native focus/click.
//
// Attributes:
//   label — REQUIRED. Accessible name for the tree, via aria-label.
//   ...rest — spread onto the <ul>.
//
// Keyboard:
//   ArrowDown / ArrowUp — next / previous visible item (no wrapping).
//   ArrowRight — closed folder: open it; open folder: first child.
//   ArrowLeft — open folder: close it; otherwise: parent folder.
//   Home / End — first / last visible item.
//   * — expand every closed sibling folder at the focused level.
//   Printable characters — typeahead on the item's own text.
//   Enter / Space — activate (click) the focused item.
//
// Authoring note: the tree is a plain <ul> built from the host's children,
// so consumer markup is `<lily-file-tree label="Files"><li role="treeitem">…`.
//
// References:
//   - components/file-tree/index.md (canonical contract)
//   - WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/

import { attachFileTree } from "../lib/file-tree-keys.js";
import {
    moveChildrenInto,
    passThroughAttributes,
    rootClassName,
    followLabel,
} from "../lib/dom-utils.js";

const HANDLED = new Set(["label"]);

export class FileTree extends HTMLElement {
    // A change to label or class is shown (tasks.md P50-T28); the content is the consumer's children.
    static get observedAttributes(): string[] {
        return ["label", "class"];
    }

    attributeChangedCallback(): void {
        followLabel(this, "ul.file-tree", "file-tree");
    }

    #ul: HTMLUListElement | null = null;
    #detach?: () => void;

    connectedCallback(): void {
        if (!this.#ul) {
            const ul = document.createElement("ul");
            ul.className = rootClassName(this, "file-tree");
            ul.setAttribute("role", "tree");
            const label = this.getAttribute("label");
            if (label !== null) ul.setAttribute("aria-label", label);
            passThroughAttributes(this, ul, HANDLED);

            moveChildrenInto(this, ul);
            this.appendChild(ul);
            this.#ul = ul;
        }
        this.#detach ??= attachFileTree(this.#ul);
    }

    disconnectedCallback(): void {
        this.#detach?.();
        this.#detach = undefined;
    }
}
