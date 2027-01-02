// RedOrangeYellowGreenBlueRadioGroup component
//
// A native <fieldset role="radiogroup"> wrapping consumer-supplied radio
// buttons (typically <label> elements wrapping <input type="radio">, or
// this catalog's RedOrangeYellowGreenBlueRadioInput). No internal state: mutual exclusion is
// native red-orange-yellow-green-blue-radio-input behaviour.
//
// Attributes:
//   label — optional when visible text names it. Accessible name for the group, via aria-label.
//   ...rest — spread onto the <fieldset>.
//
// References:
//   - components/red-orange-yellow-green-blue-radio-group/index.md (canonical contract)

import {
    moveChildrenInto,
    passThroughAttributes,
    rootClassName,
    followLabel,
    nameFromLabel,
} from "../lib/dom-utils.js";

const HANDLED = new Set(["label"]);

export class RedOrangeYellowGreenBlueRadioGroup extends HTMLElement {
    // A change to label or class is shown (tasks.md P50-T28); the content is the consumer's children.
    static get observedAttributes(): string[] {
        return ["label", "class"];
    }

    attributeChangedCallback(): void {
        followLabel(
            this,
            "fieldset.red-orange-yellow-green-blue-radio-group",
            "red-orange-yellow-green-blue-radio-group",
        );
    }

    connectedCallback(): void {
        if (this.querySelector(":scope > fieldset.red-orange-yellow-green-blue-radio-group"))
            return;

        const fieldset = document.createElement("fieldset");
        fieldset.className = rootClassName(this, "red-orange-yellow-green-blue-radio-group");
        fieldset.setAttribute("role", "radiogroup");
        const label = this.getAttribute("label");
        nameFromLabel(fieldset, label || null);
        passThroughAttributes(this, fieldset, HANDLED);

        moveChildrenInto(this, fieldset);
        this.appendChild(fieldset);
    }
}
