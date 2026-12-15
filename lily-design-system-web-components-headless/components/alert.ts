// Alert component
//
// A live-region <div> for status/error/warning/info messages. The custom
// element stands in for the wrapper div directly (see
// lib/dom-utils.applySelfClassName) since <div> has no native behaviour
// worth preserving as a separate element.
//
// Attributes:
//   type — "info" | "success" | "warning" | "error", default "info".
//     Exposed as data-type.
//   heading — optional; rendered in <p><strong>, or in <h1>…<h6 class="alert-heading"> with heading-level.
//   heading-level — "1" to "6", optional (tasks.md P85-T7). Actions after the message are the consumer's own
//     <div class="alert-actions">, the class the other catalogs render.
//   role — "alert" | "status", default "alert".
//   live — "assertive" | "polite" | "off"; overrides the role-derived
//     default (assertive for alert, polite for status).
//
// References:
//   - components/alert/index.md (canonical contract)

import { applySelfClassName } from "../lib/dom-utils.js";
import { LiveElement, applyLiveRegion } from "../lib/live-element.js";

// A change to type, heading, live or class is shown (tasks.md P50-T28); the content is the consumer's children.
export class Alert extends LiveElement {
    #heading: HTMLElement | null = null;

    static get observedAttributes(): string[] {
        return ["atomic", "type", "heading", "heading-level", "live", "class"];
    }

    protected update(): void {
        applySelfClassName(this, "alert");
        const role = this.getAttribute("role") ?? "alert";
        this.setAttribute("role", role);
        applyLiveRegion(this, this, role === "status" ? "polite" : "assertive", "true");
        this.setAttribute("data-type", this.getAttribute("type") ?? "info");

        const heading = this.getAttribute("heading");
        if (heading === null) {
            this.#heading?.remove();
            this.#heading = null;
            return;
        }
        const level = this.getAttribute("heading-level");
        const tag = level && /^[1-6]$/.test(level) ? `h${level}` : "p";
        if (this.#heading?.localName !== tag) {
            const next = document.createElement(tag);
            if (tag === "p") next.append(document.createElement("strong"));
            else next.className = "alert-heading";
            if (this.#heading) this.#heading.replaceWith(next);
            else this.insertBefore(next, this.firstChild);
            this.#heading = next;
        }
        (tag === "p" ? this.#heading.firstElementChild! : this.#heading).textContent = heading;
    }
}
