// RangeFieldset component
//
// A two-thumb range (tasks.md P34-T1): a real <fieldset> with a visible <legend> and two
// native <input type="range"> on one scale, for the minimum and the maximum of a span of
// values. The thumbs cannot cross: a thumb moved past the other stops where the other is.
// Each value is its own form field, and a native form reset puts both back.
//
// Attributes:
//   legend — REQUIRED. The group's visible name.
//   minimum-label, maximum-label — REQUIRED. Each thumb's accessible name.
//   min (default 0), max (default 100), step (default 1) — the shared scale.
//   minimum (default min), maximum (default max) — the starting values; also live
//     `minimum` and `maximum` properties.
//   minimum-name, maximum-name — form field names.
//   disabled — disables both thumbs.
//   ...rest — spread onto the generated <fieldset>.
//
// Events:
//   change — bubbles from the native inputs; read `minimum` and `maximum` on the element.
//
// References:
//   - components/range-fieldset/index.md (canonical contract)
//   - WAI-ARIA Multi-Thumb Slider: https://www.w3.org/WAI/ARIA/apg/patterns/slider-multithumb/

import { passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { rangeLimits, rangePair, nativeRangePair, nativeRangeValue } from "../lib/range-value.js";
import { setOrRemove } from "../lib/live-element.js";

const HANDLED = new Set([
    "legend",
    "minimum-label",
    "maximum-label",
    "min",
    "max",
    "step",
    "minimum",
    "maximum",
    "minimum-name",
    "maximum-name",
    "disabled",
    "form",
]);

export class RangeFieldset extends HTMLElement {
    #root: HTMLFieldSetElement | null = null;
    #lower: HTMLInputElement | null = null;
    #upper: HTMLInputElement | null = null;

    // A change to any attribute is shown (tasks.md P50-T28). minimum and maximum are the defaults, as a native range's value
    // attribute is: they move a thumb only until the person does.
    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(): void {
        this.#sync();
    }

    #sync(): void {
        const root = this.#root;
        const lower = this.#lower;
        const upper = this.#upper;
        if (!root || !lower || !upper) return;
        root.className = rootClassName(this, "range-fieldset");
        root.disabled = this.hasAttribute("disabled");
        const legend = root.querySelector(":scope > .range-fieldset-legend");
        if (legend) legend.textContent = this.getAttribute("legend") ?? "";
        const form = this.getAttribute("form");
        setOrRemove(root, "form", form);
        const limits = rangeLimits(
            Number(this.getAttribute("min") ?? 0),
            Number(this.getAttribute("max") ?? 100),
        );
        const initial = rangePair(
            Number(this.getAttribute("minimum") ?? limits.min),
            Number(this.getAttribute("maximum") ?? limits.max),
            limits,
        );
        for (const [part, input, value] of [
            ["minimum", lower, initial.low],
            ["maximum", upper, initial.high],
        ] as const) {
            setOrRemove(input, "aria-label", this.getAttribute(`${part}-label`));
            setOrRemove(input, "name", this.getAttribute(`${part}-name`));
            setOrRemove(input, "form", form);
            input.min = String(limits.min);
            input.max = String(limits.max);
            input.step = this.getAttribute("step") ?? "1";
            input.defaultValue = String(value);
        }
        nativeRangePair(lower, upper, lower.valueAsNumber, upper.valueAsNumber, limits);
    }

    connectedCallback(): void {
        if (this.#root) return;

        const root = document.createElement("fieldset");
        passThroughAttributes(this, root, HANDLED);

        const legend = document.createElement("legend");
        legend.className = "range-fieldset-legend";
        root.appendChild(legend);

        const thumb = (part: "minimum" | "maximum") => {
            const input = document.createElement("input");
            input.className = `range-fieldset-${part}`;
            input.type = "range";
            root.appendChild(input);
            return input;
        };
        const lower = thumb("minimum");
        const upper = thumb("maximum");
        lower.addEventListener("input", () => {
            if (Number(lower.value) > Number(upper.value)) lower.value = upper.value;
        });
        upper.addEventListener("input", () => {
            if (Number(upper.value) < Number(lower.value)) upper.value = lower.value;
        });

        this.#root = root;
        this.#lower = lower;
        this.#upper = upper;
        this.#sync();
        this.appendChild(root);
    }

    get minimum(): number {
        return Number(
            this.#lower?.value ?? this.getAttribute("minimum") ?? this.getAttribute("min") ?? 0,
        );
    }

    set minimum(v: number) {
        if (this.#lower) nativeRangeValue(this.#lower, v, Number(this.#lower.min), this.maximum);
        else this.setAttribute("minimum", String(v));
    }

    get maximum(): number {
        return Number(
            this.#upper?.value ?? this.getAttribute("maximum") ?? this.getAttribute("max") ?? 100,
        );
    }

    set maximum(v: number) {
        if (this.#upper) nativeRangeValue(this.#upper, v, this.minimum, Number(this.#upper.max));
        else this.setAttribute("maximum", String(v));
    }
}
