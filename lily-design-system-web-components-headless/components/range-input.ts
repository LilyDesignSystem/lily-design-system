// RangeInput component
//
// A native <input type="range"> slider for selecting a numeric value
// within a range. Same shape as TextInput, plus min/max/step.
//
// Attributes:
//   label — optional when visible text names it. Accessible name, via aria-label.
//   value — initial value, default "50"; also a live `value` property.
//   min — default "0".
//   max — default "100".
//   step — default "1".
//   disabled — presence-based boolean.
//   ...rest — spread onto the <input>.
//
// Keyboard: Left/Down decrease one step, Right/Up increase one step, Home
// jumps to min, End jumps to max, PageDown/PageUp use a browser-defined
// larger step — all native <input type="range"> behaviour, no JS needed.
//
// References:
//   - components/range-input/index.md (canonical contract)
//   - WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/

import { passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { rangeLimits, rangeValue } from "../lib/range-value.js";
import { setOrRemove } from "../lib/live-element.js";

const HANDLED = new Set([
    "label",
    "value",
    "min",
    "max",
    "step",
    "disabled",
    "name",
    "form",
    "aria-label",
]);

export class RangeInput extends HTMLElement {
    #input: HTMLInputElement | null = null;

    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(): void {
        if (this.#input) this.#sync(this.#input);
    }

    #sync(input: HTMLInputElement): void {
        input.className = rootClassName(this, "range-input");
        setOrRemove(
            input,
            "aria-label",
            this.getAttribute("label") || this.getAttribute("aria-label"),
        );
        for (const key of ["name", "form"]) {
            const value = this.getAttribute(key);
            if (value === null) input.removeAttribute(key);
            else input.setAttribute(key, value);
        }
        input.disabled = this.hasAttribute("disabled");
        const { min, max } = rangeLimits(
            Number(this.getAttribute("min")?.trim() || NaN),
            Number(this.getAttribute("max")?.trim() || NaN),
        );
        input.min = String(min);
        input.max = String(max);
        input.step = this.getAttribute("step") ?? "1";
        // Only the default follows the attribute once the person has moved the thumb.
        const raw = this.getAttribute("value") ?? "50";
        input.defaultValue = String(rangeValue(Number(raw.trim() || NaN), min, max));
    }

    connectedCallback(): void {
        if (this.#input) return;
        const input = document.createElement("input");
        input.type = "range";
        passThroughAttributes(this, input, HANDLED);
        this.#sync(input);
        this.appendChild(input);
        this.#input = input;
    }

    get value(): string {
        return this.#input?.value ?? this.getAttribute("value") ?? "50";
    }

    set value(v: string) {
        if (this.#input) this.#input.value = v;
        else this.setAttribute("value", v);
    }
}
