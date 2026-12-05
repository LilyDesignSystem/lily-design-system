// DrillListItem component
//
// One row of a lily-drill-list. Like BreadcrumbListItem it upgrades in place: the host replaces itself with a real <li>,
// so the <ol> holds only <li> children. It is passive, so nothing needs the host afterwards.
//
// Attributes:
//   value — the row's name in the nav's path; becomes data-value.
//   ...rest — spread onto the <li>.

import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

const HANDLED: ReadonlySet<string> = new Set(["value"]);

export class DrillListItem extends HTMLElement {
    connectedCallback(): void {
        if (!this.isConnected) return;

        const li = document.createElement("li");
        li.className = rootClassName(this, "drill-list-item");
        const value = this.getAttribute("value");
        if (value !== null) li.setAttribute("data-value", value);
        passThroughAttributes(this, li, HANDLED);

        moveChildrenInto(this, li);
        this.replaceWith(li);
    }
}
