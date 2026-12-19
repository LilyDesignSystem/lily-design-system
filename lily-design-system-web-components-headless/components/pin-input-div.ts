// PinInputDiv component
//
// A segmented PIN/OTP entry: a <div role="group"> containing one
// single-character <input> per digit. The custom element stands in for
// the wrapper div directly (see lib/dom-utils.applySelfClassName); the
// digit inputs are built once at connect time — `length` is captured at
// connect and is not reactive, matching the canonical contract ("the pin
// length is expected to be static").
//
// Attributes:
//   label — optional when visible text names it. Accessible label for the group, via aria-label.
//   length — default 4. Number of digit inputs.
//   value — initial combined string of digits; also exposed as a live
//     `value` property.
//   disabled — presence-based boolean, applied to every digit input.
//
// Properties:
//   digitLabel — (position, length) => string, optional. Each digit
//     input's accessible name, e.g. (n, of) => `Digit ${n} of ${of}`.
//     Without it each input is named by `label`: no English default.
//     Property-only (a function cannot be an attribute); setting it after
//     connect relabels the existing inputs.
//
// Keyboard:
//   Digit entry — accepts 0-9 only, auto-focuses the next input.
//   Backspace — clears the current digit, or (when already empty) clears
//     and focuses the previous digit.
//   ArrowLeft / ArrowRight — move focus between digits.
//
// References:
//   - components/pin-input-div/index.md (canonical contract)
//   - WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group

import { applySelfClassName } from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";

export class PinInputDiv extends HTMLElement {
    #inputs: HTMLInputElement[] = [];
    #digitLabel: ((position: number, length: number) => string) | undefined;

    get digitLabel(): ((position: number, length: number) => string) | undefined {
        return this.#digitLabel;
    }
    set digitLabel(fn: ((position: number, length: number) => string) | undefined) {
        this.#digitLabel = fn;
        this.#inputs.forEach((input, index) => this.#nameInput(input, index));
    }

    /** A digit's own name, else the group's: its label, or the visible text its aria-labelledby points to (tasks.md P85-T24). */
    #nameInput(
        input: HTMLInputElement,
        index: number,
        length = this.#inputs.length || Number(this.getAttribute("length") ?? "4") || 4,
    ): void {
        const name = this.#digitLabel
            ? this.#digitLabel(index + 1, length)
            : this.getAttribute("label");
        setOrRemove(input, "aria-label", name);
        setOrRemove(input, "aria-labelledby", name ? null : this.getAttribute("aria-labelledby"));
    }

    // A change to label, length, value (the default digits), disabled or class is shown (tasks.md P50-T28). A new length builds the
    // boxes again, keeping the digits typed so far.
    static get observedAttributes(): string[] {
        return ["label", "length", "value", "disabled", "class"];
    }

    attributeChangedCallback(name: string): void {
        if (this.#inputs.length === 0) return;
        if (!this.classList.contains("pin-input-div")) applySelfClassName(this, "pin-input-div");
        const label = this.getAttribute("label");
        if (label) this.setAttribute("aria-label", label);
        else this.removeAttribute("aria-label");
        if (name === "length") {
            const typed = this.#inputs.map((input) =>
                input.value !== input.defaultValue ? input.value : null,
            );
            for (const input of this.#inputs) input.remove();
            this.#inputs = [];
            this.#build();
            typed.forEach((digit, index) => {
                const input = this.#inputs[index];
                if (input && digit !== null) input.value = digit;
            });
            return;
        }
        const initial = this.getAttribute("value") ?? "";
        this.#inputs.forEach((input, index) => {
            this.#nameInput(input, index);
            input.defaultValue = initial[index] ?? "";
            input.disabled = this.hasAttribute("disabled");
        });
    }

    connectedCallback(): void {
        if (this.#inputs.length > 0) return;

        applySelfClassName(this, "pin-input-div");
        this.setAttribute("role", "group");
        const label = this.getAttribute("label");
        if (label) this.setAttribute("aria-label", label);
        this.#build();
    }

    #build(): void {
        const length = Math.max(1, Number(this.getAttribute("length") ?? "4") || 4);
        const initial = this.getAttribute("value") ?? "";
        const disabled = this.hasAttribute("disabled");

        for (let index = 0; index < length; index += 1) {
            const input = document.createElement("input");
            input.type = "text";
            input.inputMode = "numeric";
            input.maxLength = 1;
            this.#nameInput(input, index, length);
            // `defaultValue`, not `value`: a form reset restores an input to its
            // default, so the initial digits — not empty fields — come back.
            input.defaultValue = initial[index] ?? "";
            input.disabled = disabled;
            input.addEventListener("input", (event) => this.#onInput(index, event));
            input.addEventListener("keydown", (event) => this.#onKeydown(index, event));
            this.appendChild(input);
            this.#inputs.push(input);
        }
    }

    get value(): string {
        return this.#inputs.map((input) => input.value).join("");
    }

    set value(v: string) {
        this.#inputs.forEach((input, index) => {
            input.value = v[index] ?? "";
        });
    }

    #onInput(index: number, event: Event): void {
        const input = event.target as HTMLInputElement;
        const inputValue = input.value;

        if (inputValue && !/^[0-9]$/.test(inputValue)) {
            input.value = "";
            return;
        }

        if (inputValue && index < this.#inputs.length - 1) {
            this.#inputs[index + 1]?.focus();
        }
    }

    #onKeydown(index: number, event: KeyboardEvent): void {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const input = event.target as HTMLInputElement;

        // Right-to-left swaps the horizontal arrows (tasks.md P68-T1).
        let key = event.key;
        if (
            (key === "ArrowLeft" || key === "ArrowRight") &&
            getComputedStyle(input).direction === "rtl"
        )
            key = key === "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
        if (event.key === "Backspace") {
            if (!input.value && index > 0) {
                const previous = this.#inputs[index - 1];
                previous?.focus();
                if (previous) previous.value = "";
            } else {
                input.value = "";
            }
        } else if (key === "ArrowLeft" && index > 0) {
            this.#inputs[index - 1]?.focus();
        } else if (key === "ArrowRight" && index < this.#inputs.length - 1) {
            this.#inputs[index + 1]?.focus();
        }
    }
}
