// SortableListItem — one item in a sortable list, with move up and move down buttons.
//
// <lily-sortable-list-item move-up-label="Move Milk up" move-down-label="Move Milk down">Milk</lily-sortable-list-item>
// replaces itself with an <li class="sortable-list-item"> holding its content and a .sortable-list-item-up and a
// .sortable-list-item-down button. The enclosing <lily-sortable-list> moves it and marks the ends aria-disabled.

import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

const HANDLED = new Set(["move-up-label", "move-down-label"]);

export class SortableListItem extends HTMLElement {
    connectedCallback(): void {
        if (!this.isConnected) return;
        const li = document.createElement("li");
        li.className = rootClassName(this, "sortable-list-item");
        passThroughAttributes(this, li, HANDLED);
        moveChildrenInto(this, li);
        for (const name of ["up", "down"] as const) {
            const button = document.createElement("button");
            button.type = "button";
            button.className = `sortable-list-item-${name}`;
            const label = this.getAttribute(`move-${name}-label`) ?? "";
            button.setAttribute("aria-label", label);
            button.textContent = label;
            li.append(button);
        }
        this.replaceWith(li);
    }
}
