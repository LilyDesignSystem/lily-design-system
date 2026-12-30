// Dial component
//
// A rotary dial control for selecting a numeric value within a range.
// No native dial element exists, so this renders a <div role="slider">;
// the custom element stands in for that div directly (see
// lib/dom-utils.applySelfClassName) since <div> has no native behaviour
// worth preserving as a separate element. The consumer draws the actual
// dial visualization; this component owns only the ARIA slider
// semantics, keyboard behaviour, and the live value state.
//
// Attributes:
//   label — REQUIRED. Accessible name, via aria-label.
//   value — initial value, default 0. Also a live `value` property.
//   min — default 0.
//   max — default 100.
//   step — default 1. Increment per key press (Shift multiplies by 10).
//   disabled — presence-based boolean; sets tabindex="-1" and
//     aria-disabled="true" (omitted, not "false", when not disabled).
//
// Fires a bubbling, composed "lily-change" CustomEvent<{ value: number }>
// whenever the value changes by keyboard interaction.
//
// Keyboard:
//   ArrowRight/ArrowUp — increase value by one step (Shift: 10 steps)
//   ArrowLeft/ArrowDown — decrease value by one step (Shift: 10 steps)
//   Right-to-left swaps ArrowLeft and ArrowRight; ArrowUp and ArrowDown do not
//   Home — set value to min
//   End — set value to max
//
// References:
//   - components/dial/index.md (canonical contract)
//   - WAI-ARIA Slider Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/slider/
//   - WAI-ARIA slider role: https://www.w3.org/TR/wai-aria-1.2/#slider

import { dialKey, dialPercent, dialValue } from "../lib/dial-keys.js";
import { applySelfClassName } from "../lib/dom-utils.js";

export class Dial extends HTMLElement {
    #built = false;
    #value = 0;
    #min = 0;
    #max = 100;
    #step = 1;
    #ariaDisabled = false;
    #syncing = false;

    // A change to label, min, max, step, value, disabled or class is shown (tasks.md P50-T28). A new value attribute moves the
    // dial there; a new range keeps the current value inside it.
    static get observedAttributes(): string[] {
        return ["label", "min", "max", "step", "value", "disabled", "aria-disabled", "class"];
    }

    attributeChangedCallback(name: string): void {
        if (this.#syncing) return;
        if (name === "aria-disabled") this.#ariaDisabled = this.getAttribute(name) === "true";
        if (!this.#built) return;
        if (name === "class") {
            if (!this.classList.contains("dial")) applySelfClassName(this, "dial");
            return;
        }
        this.#read(name === "value" ? Number(this.getAttribute("value") ?? "0") || 0 : this.#value);
    }

    connectedCallback(): void {
        this.addEventListener("keydown", this.#onKeydown);
        if (this.#built) return;
        this.#built = true;

        applySelfClassName(this, "dial");
        this.setAttribute("role", "slider");
        this.#read(Number(this.getAttribute("value") ?? "0") || 0);
    }

    disconnectedCallback(): void {
        this.removeEventListener("keydown", this.#onKeydown);
    }

    #read(value: number): void {
        const label = this.getAttribute("label");
        if (label !== null) this.setAttribute("aria-label", label);
        else this.removeAttribute("aria-label");
        const read = (name: string, fallback: number) => {
            const raw = this.getAttribute(name);
            const number = Number(raw);
            return raw?.trim() && Number.isFinite(number) ? number : fallback;
        };
        this.#min = read("min", 0);
        this.#max = Math.max(this.#min, read("max", 100));
        this.#step = read("step", 1);
        this.#value = dialValue(value, this.#min, this.#max);
        this.#sync();
    }

    get value(): number {
        return this.#value;
    }

    set value(v: number) {
        this.#value = dialValue(v, this.#min, this.#max);
        this.#sync();
    }

    get disabled(): boolean {
        return this.hasAttribute("disabled");
    }

    set disabled(v: boolean) {
        this.toggleAttribute("disabled", v);
        this.#sync();
    }

    #sync(): void {
        if (!this.#built) return;
        this.setAttribute("aria-valuenow", String(this.#value));
        this.setAttribute("aria-valuemin", String(this.#min));
        this.setAttribute("aria-valuemax", String(this.#max));
        this.style.setProperty(
            "--dial-value",
            String(dialPercent(this.#value, this.#min, this.#max)),
        );
        const disabled = this.disabled || this.#ariaDisabled;
        this.tabIndex = disabled ? -1 : 0;
        this.#syncing = true;
        try {
            if (disabled) this.setAttribute("aria-disabled", "true");
            else this.removeAttribute("aria-disabled");
        } finally {
            this.#syncing = false;
        }
    }

    #onKeydown = (event: KeyboardEvent): void => {
        if (this.disabled) return;
        const next = dialKey(event, this, this.#value, this.#min, this.#max, this.#step);
        if (next === undefined) return;
        this.value = next;
        this.dispatchEvent(
            new CustomEvent("lily-change", {
                detail: { value: this.#value },
                bubbles: true,
                composed: true,
            }),
        );
    };
}
