// AngleSliderRangeInput component
//
// A native <input type="range"> for selecting an angle in degrees.
// aria-valuetext carries a human-readable angle (e.g. "90°"), recomputed
// live on every "input" event so it always matches what the slider
// thumb currently reports.
//
// Attributes:
//   label — optional when visible text names it. Accessible name, via aria-label.
//   value — default 0; also exposed as a live numeric `value` property
//     that proxies to the inner <input>.
//   min, max, step — default 0, 360, 1.
//   value-text-suffix — default "°"; suffix appended to aria-valuetext.
//   disabled — presence-based boolean.
//   ...rest — spread onto the <input> (name, id, …).
//
// Keyboard: Arrow Right/Up increases, Arrow Left/Down decreases, Home/End
// jump to min/max — all native <input type="range"> behaviour.
//
// References:
//   - components/angle-slider-range-input/index.md (canonical contract)
//   - WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/

import { afterFieldReset } from "../lib/after-form-reset.js";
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
    "value-text-suffix",
    "aria-label",
]);

export class AngleSliderRangeInput extends HTMLElement {
    #stopReset?: () => void;
    #input: HTMLInputElement | null = null;

    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(): void {
        if (this.#input) this.#sync(this.#input);
    }

    #sync(input: HTMLInputElement): void {
        input.className = rootClassName(this, "angle-slider-range-input");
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
            360,
        );
        input.min = String(min);
        input.max = String(max);
        input.step = this.getAttribute("step") ?? "1";
        // Only the default follows the attribute once the person has moved the thumb.
        const raw = this.getAttribute("value") ?? "0";
        input.defaultValue = String(rangeValue(Number(raw.trim() || NaN), min, max));
        this.#updateValueText();
    }

    connectedCallback(): void {
        if (!this.#input) {
            const input = document.createElement("input");
            input.type = "range";
            passThroughAttributes(this, input, HANDLED);
            this.appendChild(input);
            this.#input = input;
            this.#sync(input);
        }
        const field = this.#input;
        field.addEventListener("input", this.#onInput);
        this.#updateValueText();
        this.#stopReset = afterFieldReset(field, () => this.#updateValueText(), field);
    }

    disconnectedCallback(): void {
        this.#stopReset?.();
        this.#stopReset = undefined;
        this.#input?.removeEventListener("input", this.#onInput);
    }

    get value(): number {
        return Number(this.#input?.value ?? this.getAttribute("value") ?? "0");
    }

    set value(v: number) {
        if (this.#input) {
            this.#input.value = String(v);
            this.#updateValueText();
        } else {
            this.setAttribute("value", String(v));
        }
    }

    #onInput = (): void => {
        this.#updateValueText();
    };

    #updateValueText(): void {
        const input = this.#input;
        if (!input) return;
        input.setAttribute("aria-valuemin", input.min);
        input.setAttribute("aria-valuemax", input.max);
        input.setAttribute("aria-valuenow", input.value);
        const suffix = this.getAttribute("value-text-suffix") ?? "°";
        input.setAttribute("aria-valuetext", `${input.value}${suffix}`);
    }
}
