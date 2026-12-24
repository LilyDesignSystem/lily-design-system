// Slider component
//
// A real WAI-ARIA slider widget: a focusable <div role="slider"> with
// aria-valuenow/min/max and arrow-key value adjustment. The custom
// element stands in for the wrapper div directly (see
// lib/dom-utils.applySelfClassName).
//
// DELIBERATE DEVIATION FROM ITS OWN AGENTS.md AND THE CANONICAL
// svelte-headless SOURCE, PER EXPLICIT TASK INSTRUCTION (not an
// oversight): both describe Slider as a bare native
// `<input type="range">` — which is exactly what this catalog's own
// range-input.ts already is. Implementing Slider identically would
// make it a pointless restatement of RangeInput under a different tag
// name. This implementation instead builds the real APG slider pattern
// the component's own name and category promise, on the canonical
// `<div>` root its AGENTS.md's Metadata table specifies.
//
// Attributes:
//   label — optional when visible text names it. Accessible name, via aria-label.
//   value — default 50.
//   min — default 0.
//   max — default 100.
//   step — default 1.
//   disabled — presence-based boolean.
//
// Keyboard: ArrowRight/ArrowUp increase by one step; ArrowLeft/ArrowDown
// decrease by one step. PageUp and PageDown move ten steps.
// Home jumps to min and End jumps to max. Fires a
// bubbling, composed "lily-change" CustomEvent<{ value: number }>
// whenever the value changes by keyboard interaction.
//
// References:
//   - components/slider/index.md (canonical contract)
//   - WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/

import { applySelfClassName } from "../lib/dom-utils.js";
import { dialKey } from "../lib/dial-keys.js";
import { rangeLimits, rangeValue } from "../lib/range-value.js";

export class Slider extends HTMLElement {
    static get observedAttributes(): string[] {
        return ["value", "min", "max", "label", "disabled", "aria-disabled", "tabindex", "class"];
    }

    #connected = false;
    #syncing = false;
    #ariaDisabled: string | null = null;
    #tabIndex: string | null = null;

    connectedCallback(): void {
        this.#connected = true;
        this.setAttribute("role", "slider");
        this.addEventListener("keydown", this.#onKeydown);
        this.#sync();
    }

    disconnectedCallback(): void {
        this.#connected = false;
        this.removeEventListener("keydown", this.#onKeydown);
    }

    attributeChangedCallback(name: string, previous: string | null, value: string | null): void {
        if (this.#syncing) return;
        // Keep the caller's attributes separate from those set while disabled.
        if (name === "aria-disabled") this.#ariaDisabled = value;
        if (name === "tabindex") this.#tabIndex = value;
        if (name === "label" && !value && this.getAttribute("aria-label") === previous)
            this.removeAttribute("aria-label");
        if (this.#connected) this.#sync();
    }

    get #limits() {
        return rangeLimits(
            Number(this.getAttribute("min")?.trim() || NaN),
            Number(this.getAttribute("max")?.trim() || NaN),
        );
    }

    get value(): number {
        const { min, max } = this.#limits;
        const raw = this.getAttribute("value") ?? "50";
        return rangeValue(Number(raw.trim() || NaN), min, max);
    }

    set value(v: number) {
        const { min, max } = this.#limits;
        this.setAttribute("value", String(rangeValue(v, min, max)));
    }

    #sync(): void {
        this.#syncing = true;
        try {
            if (!this.classList.contains("slider")) applySelfClassName(this, "slider");
            const label = this.getAttribute("label");
            if (label) this.setAttribute("aria-label", label);
            const { min, max } = this.#limits;
            this.setAttribute("aria-valuemin", String(min));
            this.setAttribute("aria-valuemax", String(max));
            this.setAttribute("aria-valuenow", String(this.value));
            const disabled = this.hasAttribute("disabled") ? "true" : this.#ariaDisabled;
            if (disabled === null) this.removeAttribute("aria-disabled");
            else this.setAttribute("aria-disabled", disabled);
            this.setAttribute("tabindex", disabled === "true" ? "-1" : (this.#tabIndex ?? "0"));
        } finally {
            this.#syncing = false;
        }
    }

    #onKeydown = (event: KeyboardEvent): void => {
        const { min, max } = this.#limits;
        const step = Number(this.getAttribute("step"));
        const next = dialKey(event, this, this.value, min, max, step, "slider");
        if (next === undefined) return;
        this.value = next;
        this.dispatchEvent(
            new CustomEvent("lily-change", {
                detail: { value: this.value },
                bubbles: true,
                composed: true,
            }),
        );
    };
}
