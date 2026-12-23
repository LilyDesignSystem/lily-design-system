// SwitchButton component
//
// A toggle switch for turning a setting on or off. Same WAI-ARIA Switch
// pattern as ToggleButton, but the canonical prop is named `checked`
// rather than `pressed` — the two components are kept distinct across
// every framework port, so this one is too.
//
// Attributes:
//   label — REQUIRED. Accessible name, rendered as aria-label.
//   checked — presence-based boolean; toggled on click, reflected back
//     onto the host attribute.
//   disabled — presence-based boolean.
//   name — optional. With it the switch is a form field (tasks.md P96-T45): a form-associated custom element
//     (ElementInternals), so the form sends name=value while the switch is on and enabled, and nothing while it is off
//     or disabled, as a checkbox. A form reset puts `checked` back to what it was when the element first connected;
//     a disabled <fieldset> disables it. The native `form` attribute names a form elsewhere.
//   value — what the form sends while on; default "on", as a checkbox.
//
// Fires a bubbling, composed "lily-change" CustomEvent<{ checked: boolean }>
// whenever the state changes by user interaction.
//
// Accessibility: role="switch" + aria-checked + aria-label (the entire
// accessible name).
//
// References:
//   - components/switch-button/index.md (canonical contract)
//   - WAI-ARIA Switch Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/switch/

import { moveChildrenInto, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";

const HANDLED = new Set(["label", "checked", "disabled", "name", "value", "form"]);

export class SwitchButton extends HTMLElement {
    static formAssociated = true;

    static get observedAttributes(): string[] {
        return ["checked", "disabled", "label", "name", "value"];
    }

    #button: HTMLButtonElement | null = null;
    // The form value goes through ElementInternals (tasks.md P96-T45); a browser without it sends nothing.
    #internals: ElementInternals | null =
        typeof this.attachInternals === "function" ? this.attachInternals() : null;
    #initialChecked: boolean | null = null;
    #formDisabled = false;

    connectedCallback(): void {
        if (this.#button) return;
        this.#initialChecked = this.hasAttribute("checked");

        const button = document.createElement("button");
        button.type = "button";
        button.className = rootClassName(this, "switch-button");
        button.setAttribute("role", "switch");
        passThroughAttributes(this, button, HANDLED);
        button.addEventListener("click", this.#onClick);

        moveChildrenInto(this, button);
        this.appendChild(button);
        this.#button = button;
        this.#sync();
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #sync(): void {
        const button = this.#button;
        if (!button) return;
        const label = this.getAttribute("label");
        if (label !== null) button.setAttribute("aria-label", label);
        button.setAttribute("aria-checked", this.hasAttribute("checked") ? "true" : "false");
        const disabled = this.hasAttribute("disabled") || this.#formDisabled;
        button.disabled = disabled;
        // Sent only while on and enabled, as a checkbox; a switch with no name is no form field.
        const on = this.hasAttribute("checked") && !disabled && this.hasAttribute("name");
        this.#internals?.setFormValue?.(on ? (this.getAttribute("value") ?? "on") : null);
    }

    /** The form was reset: back to the state the switch had when it first connected. */
    formResetCallback(): void {
        this.toggleAttribute("checked", this.#initialChecked ?? false);
    }

    /** A disabled <fieldset> around the switch disables it, and it sends nothing. */
    formDisabledCallback(disabled: boolean): void {
        this.#formDisabled = disabled;
        this.#sync();
    }

    #onClick = (event: MouseEvent): void => {
        if (event.defaultPrevented || this.#formDisabled || this.#button?.matches(":disabled"))
            return;
        const next = !this.hasAttribute("checked");
        this.toggleAttribute("checked", next);
        this.dispatchEvent(
            new CustomEvent("lily-change", {
                detail: { checked: next },
                bubbles: true,
                composed: true,
            }),
        );
    };
}
