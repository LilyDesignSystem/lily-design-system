// SortableListItem — one item in a sortable list, with move up and move down buttons.
//
// <lily-sortable-list-item move-up-label="Move Milk up" move-down-label="Move Milk down">Milk</lily-sortable-list-item>
// replaces itself with an <li class="sortable-list-item"> holding its content and a .sortable-list-item-up and a
// .sortable-list-item-down button, with a .sortable-list-item-first before them and a .sortable-list-item-last after them
// when move-first-label and move-last-label are given. The enclosing <lily-sortable-list> moves it and marks the ends aria-disabled.

import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

const HANDLED = new Set([
    "move-up-label",
    "move-down-label",
    "move-first-label",
    "move-last-label",
]);

export class SortableListItem extends HTMLElement {
    connectedCallback(): void {
        if (!this.isConnected) return;
        const li = document.createElement("li");
        li.className = rootClassName(this, "sortable-list-item");
        passThroughAttributes(this, li, HANDLED);
        moveChildrenInto(this, li);
        for (const name of ["first", "up", "down", "last"] as const) {
            // Move to the top and the bottom are optional: no label, no button.
            if ((name === "first" || name === "last") && !this.getAttribute(`move-${name}-label`))
                continue;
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
