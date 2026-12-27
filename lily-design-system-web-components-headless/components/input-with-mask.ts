// InputWithMask component
//
// A <div> wrapper around a decorative format-mask display and a real
// text <input>. The custom element stands in for the wrapper div
// directly (see lib/dom-utils.applySelfClassName).
//
// Attributes:
//   label — optional when visible text names it. Accessible name for the input, via aria-label.
//   mask — REQUIRED. Format mask string (e.g. "(___) ___-____"),
//     rendered both as data-mask on the wrapper and as the decorative
//     mask-display span's text content.
//   value — initial input value; also a live `value` property that
//     proxies to the inner <input>.
//   placeholder, disabled — forwarded to the inner <input>.
//
// The mask display is purely decorative (aria-hidden); the input's
// aria-label is the accessible name. The native `input` event bubbles
// through the light DOM, so consumers may listen on this element itself
// or on the inner `.input-with-mask-control` directly.
//
// References:
//   - components/input-with-mask/index.md (canonical contract)
//   - US Web Design System Input Mask: https://designsystem.digital.gov/components/input-mask/
//   - WAI-ARIA aria-hidden: https://www.w3.org/TR/wai-aria-1.2/#aria-hidden

import {
    nameControl,
    applySelfClassName,
    DESCRIBED,
    describeControl,
    nameFormControl,
} from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";

export class InputWithMask extends HTMLElement {
    #input: HTMLInputElement | null = null;

    // A change to mask, label, value (the default), placeholder, disabled or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return [
            "name",
            "form",
            "input-id",
            "labelled-by",
            "mask",
            "label",
            "value",
            "placeholder",
            "disabled",
            "class",
            ...DESCRIBED,
        ];
    }

    attributeChangedCallback(name: string): void {
        const input = this.#input;
        const display = this.querySelector(":scope > .input-with-mask-display");
        if (!input || !display) return;
        // A description or error state changes nothing else, so what was typed is left alone.
        if (DESCRIBED.includes(name)) return describeControl(this, input);
        if (!this.classList.contains("input-with-mask"))
            applySelfClassName(this, "input-with-mask");
        const mask = this.getAttribute("mask") ?? "";
        this.setAttribute("data-mask", mask);
        display.textContent = mask;
        nameControl(this, input);
        nameFormControl(this, input);
        input.defaultValue = this.getAttribute("value") ?? "";
        setOrRemove(input, "placeholder", this.getAttribute("placeholder"));
        input.disabled = this.hasAttribute("disabled");
    }

    connectedCallback(): void {
        if (this.#input) return;

        applySelfClassName(this, "input-with-mask");
        const mask = this.getAttribute("mask") ?? "";
        this.setAttribute("data-mask", mask);

        const display = document.createElement("span");
        display.className = "input-with-mask-display";
        display.setAttribute("aria-hidden", "true");
        display.textContent = mask;

        const input = document.createElement("input");
        input.type = "text";
        input.className = "input-with-mask-control";
        nameControl(this, input);
        nameFormControl(this, input);
        input.defaultValue = this.getAttribute("value") ?? "";
        const placeholder = this.getAttribute("placeholder");
        if (placeholder !== null) input.placeholder = placeholder;
        if (this.hasAttribute("disabled")) input.disabled = true;

        this.appendChild(display);
        this.appendChild(input);
        this.#input = input;
    }

    get value(): string {
        return this.#input?.value ?? this.getAttribute("value") ?? "";
    }

    set value(v: string) {
        if (this.#input) this.#input.value = v;
        else this.setAttribute("value", v);
    }
}
