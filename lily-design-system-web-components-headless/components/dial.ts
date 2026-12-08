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

import { applySelfClassName } from "../lib/dom-utils.js";

export class Dial extends HTMLElement {
    #built = false;
    #value = 0;
    #min = 0;
    #max = 100;
    #step = 1;

    // A change to label, min, max, step, value, disabled or class is shown (tasks.md P50-T28). A new value attribute moves the
    // dial there; a new range keeps the current value inside it.
    static get observedAttributes(): string[] {
        return ["label", "min", "max", "step", "value", "disabled", "class"];
    }

    attributeChangedCallback(name: string): void {
        if (!this.#built) return;
        if (name === "class") {
            if (!this.classList.contains("dial")) applySelfClassName(this, "dial");
            return;
        }
        this.#read(name === "value" ? Number(this.getAttribute("value") ?? "0") || 0 : this.#value);
    }

    connectedCallback(): void {
        if (this.#built) return;
        this.#built = true;

        applySelfClassName(this, "dial");
        this.setAttribute("role", "slider");
        this.addEventListener("keydown", this.#onKeydown);
        this.#read(Number(this.getAttribute("value") ?? "0") || 0);
    }

    #read(value: number): void {
        const label = this.getAttribute("label");
        if (label !== null) this.setAttribute("aria-label", label);
        else this.removeAttribute("aria-label");
        this.#min = Number(this.getAttribute("min") ?? "0") || 0;
        this.#max = Number(this.getAttribute("max") ?? "100") || 100;
        this.#step = Number(this.getAttribute("step") ?? "1") || 1;
        this.#value = this.#clamp(value);
        this.#sync();
    }

    get value(): number {
        return this.#value;
    }

    set value(v: number) {
        this.#value = this.#clamp(v);
        this.#sync();
    }

    get disabled(): boolean {
        return this.hasAttribute("disabled");
    }

    set disabled(v: boolean) {
        this.toggleAttribute("disabled", v);
        this.#sync();
    }

    #clamp(v: number): number {
        return Math.min(this.#max, Math.max(this.#min, v));
    }

    #sync(): void {
        if (!this.#built) return;
        this.setAttribute("aria-valuenow", String(this.#value));
        this.setAttribute("aria-valuemin", String(this.#min));
        this.setAttribute("aria-valuemax", String(this.#max));
        const disabled = this.hasAttribute("disabled");
        this.tabIndex = disabled ? -1 : 0;
        if (disabled) this.setAttribute("aria-disabled", "true");
        else this.removeAttribute("aria-disabled");
    }

    #onKeydown = (event: KeyboardEvent): void => {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        if (this.hasAttribute("disabled")) return;
        const amount = this.#step * (event.shiftKey ? 10 : 1);
        let changed = true;
        // Right-to-left swaps the horizontal arrows, as the other components do (tasks.md P68-T2).
        let key = event.key;
        if (
            (key === "ArrowLeft" || key === "ArrowRight") &&
            getComputedStyle(this).direction === "rtl"
        )
            key = key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
        switch (key) {
            case "ArrowRight":
            case "ArrowUp":
                this.#value = this.#clamp(this.#value + amount);
                break;
            case "ArrowLeft":
            case "ArrowDown":
                this.#value = this.#clamp(this.#value - amount);
                break;
            case "Home":
                this.#value = this.#min;
                break;
            case "End":
                this.#value = this.#max;
                break;
            default:
                changed = false;
        }
        if (!changed) return;
        event.preventDefault();
        this.#sync();
        this.dispatchEvent(
            new CustomEvent("lily-change", {
                detail: { value: this.#value },
                bubbles: true,
                composed: true,
            }),
        );
    };
}
