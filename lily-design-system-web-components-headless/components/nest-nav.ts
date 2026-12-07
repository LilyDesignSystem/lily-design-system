// NestNav component
//
// A navigation that shows one level of a hierarchy at a time, with a way back. The host builds a <nav class="nest-nav">
// around its children; the levels are <lily-nest-list> elements, each nested inside the <lily-nest-list-item> whose
// <lily-nest-button> opens it. The behaviour is the shared controller in ../lib/nest-nav.ts.
//
// Attributes:
//   label — REQUIRED. Accessible name of the navigation.
//   path — the open rows' values, top level first: a JSON array or a comma-separated list; reflected after a press.
//
// Events: "lily-change" (bubbling, composed), with detail.path, after a press.

import { nestController, type NestController } from "../lib/nest-nav.js";
import { parseValues } from "../lib/list-values.js";
import {
    followLabel,
    moveChildrenInto,
    passThroughAttributes,
    rootClassName,
} from "../lib/dom-utils.js";

const HANDLED: ReadonlySet<string> = new Set(["label", "path"]);

export class NestNav extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["class", "label", "path"];
    }

    #controller: NestController | null = null;

    connectedCallback(): void {
        let nav = this.querySelector<HTMLElement>(":scope > nav.nest-nav");
        if (!nav) {
            nav = document.createElement("nav");
            nav.className = rootClassName(this, "nest-nav");
            passThroughAttributes(this, nav, HANDLED);
            moveChildrenInto(this, nav);
            this.appendChild(nav);
        }
        followLabel(this, "nav.nest-nav", "nest-nav");
        this.#controller = nestController(nav, {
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
        else followLabel(this, "nav.nest-nav", "nest-nav");
    }
}
