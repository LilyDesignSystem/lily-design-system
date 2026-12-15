// Form component
//
// A native <form> for collecting and submitting user data. Submission's
// default is prevented so the consumer handles it without a page
// navigation; the still-dispatched, bubbling "submit" event is the
// framework ports' onsubmit callback's equivalent. Reset is left fully
// native — no interception — matching the framework ports' onreset
// pass-through.
//
// Attributes:
//   label — REQUIRED. Accessible name, via aria-label.
//   ...rest — spread onto the <form>.
//
// References:
//   - components/form/index.md (canonical contract)
//   - MDN <form>: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/form
//   - WAI Forms Tutorial: https://www.w3.org/WAI/tutorials/forms/

import {
    moveChildrenInto,
    passThroughAttributes,
    rootClassName,
    followLabel,
} from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";

const HANDLED = new Set(["label"]);

export class Form extends HTMLElement {
    // A change to label or class is shown (tasks.md P50-T28); the content is the consumer's children.
    static get observedAttributes(): string[] {
        return ["label", "class"];
    }

    attributeChangedCallback(): void {
        followLabel(this, "form.form", "form");
    }

    connectedCallback(): void {
        if (this.querySelector(":scope > form.form")) return;

        const form = document.createElement("form");
        form.className = rootClassName(this, "form");
        // An empty label renders no aria-label, so a <label for> or aria-labelledby names it (tasks.md P85-T6).
        setOrRemove(form, "aria-label", this.getAttribute("label"));
        passThroughAttributes(this, form, HANDLED);
        form.addEventListener("submit", (event) => event.preventDefault());

        moveChildrenInto(this, form);
        this.appendChild(form);
    }
}
