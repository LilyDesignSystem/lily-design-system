// FiveStarRatingRadioGroup component
//
// A native <fieldset role="radiogroup"> wrapping consumer-supplied radio
// buttons (typically <label> elements wrapping <input type="radio">, or
// this catalog's FiveStarRatingRadioInput). No internal state: mutual exclusion is
// native five-star-rating-radio-input behaviour.
//
// Attributes:
//   label — optional when visible text names it. Accessible name for the group, via aria-label.
//   ...rest — spread onto the <fieldset>.
//
// References:
//   - components/five-star-rating-radio-group/index.md (canonical contract)

import {
    moveChildrenInto,
    passThroughAttributes,
    rootClassName,
    followLabel,
    nameFromLabel,
} from "../lib/dom-utils.js";

const HANDLED = new Set(["label"]);

export class FiveStarRatingRadioGroup extends HTMLElement {
    // A change to label or class is shown (tasks.md P50-T28); the content is the consumer's children.
    static get observedAttributes(): string[] {
        return ["label", "class"];
    }

    attributeChangedCallback(): void {
        followLabel(this, "fieldset.five-star-rating-radio-group", "five-star-rating-radio-group");
    }

    connectedCallback(): void {
        if (this.querySelector(":scope > fieldset.five-star-rating-radio-group")) return;

        const fieldset = document.createElement("fieldset");
        fieldset.className = rootClassName(this, "five-star-rating-radio-group");
        fieldset.setAttribute("role", "radiogroup");
        const label = this.getAttribute("label");
        nameFromLabel(fieldset, label || null);
        passThroughAttributes(this, fieldset, HANDLED);

        moveChildrenInto(this, fieldset);
        this.appendChild(fieldset);
    }
}
