// DrillNav component
//
// A navigation that shows one level of a hierarchy at a time, with a way back. The host builds a <nav class="drill-nav">
// around its children; the levels are <lily-drill-list> elements, each nested inside the <lily-drill-list-item> whose
// <lily-drill-button> opens it. The behaviour is the shared controller in ../lib/drill-nav.ts.
//
// Attributes:
//   label — REQUIRED. Accessible name of the navigation.
//   path — the open rows' values, top level first: a JSON array or a comma-separated list; reflected after a press.
//
// Events: "lily-change" (bubbling, composed), with detail.path, after a press.

import { drillController, type DrillController } from "../lib/drill-nav.js";
import { parseValues } from "../lib/list-values.js";
import {
    followLabel,
    moveChildrenInto,
    passThroughAttributes,
    rootClassName,
} from "../lib/dom-utils.js";

const HANDLED: ReadonlySet<string> = new Set(["label", "path"]);

export class DrillNav extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["class", "label", "path"];
    }

    #controller: DrillController | null = null;

    connectedCallback(): void {
        let nav = this.querySelector<HTMLElement>(":scope > nav.drill-nav");
        if (!nav) {
            nav = document.createElement("nav");
            nav.className = rootClassName(this, "drill-nav");
            passThroughAttributes(this, nav, HANDLED);
            moveChildrenInto(this, nav);
            this.appendChild(nav);
        }
        followLabel(this, "nav.drill-nav", "drill-nav");
        this.#controller = drillController(nav, {
            onChange: (path) => {
                this.setAttribute("path", JSON.stringify(path));
                this.dispatchEvent(
                    new CustomEvent("lily-change", {
                        bubbles: true,
                        composed: true,
                        detail: { path },
                    }),
                );
            },
        });
        this.#controller.update(parseValues(this.getAttribute("path")));
    }

    disconnectedCallback(): void {
        this.#controller?.destroy();
        this.#controller = null;
    }

    attributeChangedCallback(name: string): void {
        if (name === "path") this.#controller?.update(parseValues(this.getAttribute("path")));
        else followLabel(this, "nav.drill-nav", "drill-nav");
    }
}
