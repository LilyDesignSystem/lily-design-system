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

import { pinKey } from "../lib/pin-keys.js";
import { applySelfClassName } from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";
import { followReset } from "../lib/after-form-reset.js";

export class PinInputDiv extends HTMLElement {
    #inputs: HTMLInputElement[] = [];
    /** Holds the whole code for a form, when the element has a name. */
    #hidden: HTMLInputElement | null = null;
    // `form` may put the owner elsewhere, so the browser does not reset the boxes: put them back, then the field.
    #follow = followReset(() => {
        for (const input of this.#inputs) input.value = input.defaultValue;
        this.#publish();
    });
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
        return ["label", "length", "value", "disabled", "class", "name", "form"];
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
            this.#publish();
            return;
        }
        const initial = this.getAttribute("value") ?? "";
        this.#inputs.forEach((input, index) => {
            this.#nameInput(input, index);
            input.defaultValue = initial[index] ?? "";
            input.disabled = this.hasAttribute("disabled");
        });
        this.#publish();
    }

    #publish(): void {
        const name = this.getAttribute("name");
        if (!name) {
            this.#hidden?.remove();
            this.#hidden = null;
            this.#follow(null);
            return;
        }
        const hidden = (this.#hidden ??= document.createElement("input"));
        hidden.type = "hidden";
        hidden.name = name;
        setOrRemove(hidden, "form", this.getAttribute("form"));
        hidden.value = this.value;
        hidden.disabled = this.hasAttribute("disabled");
        if (hidden.parentElement !== this) this.append(hidden);
        this.#follow(hidden.form);
    }

    disconnectedCallback(): void {
        this.#follow(null);
    }

    connectedCallback(): void {
        if (this.#inputs.length > 0) {
            this.#publish();
            return;
        }

        applySelfClassName(this, "pin-input-div");
        this.setAttribute("role", "group");
        const label = this.getAttribute("label");
        if (label) this.setAttribute("aria-label", label);
        this.#build();
        this.#publish();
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
        this.#publish();
    }

    #onInput(index: number, event: Event): void {
        // A length change can replace the boxes while an event is in flight.
        const input = this.#inputs[index];
        if (input !== event.currentTarget) return;
        if (input.matches(":disabled") || input.readOnly) return;
        const text = input.value;
        if (!/^[0-9]*$/.test(text)) {
            input.value = "";
            this.#publish();
            return;
        }
        if (!text) {
            this.#publish();
            return;
        }
        const end = Math.min(index + text.length, this.#inputs.length);
        for (let i = index; i < end; i++) this.#inputs[i].value = text[i - index];
        this.#inputs[Math.min(end, this.#inputs.length - 1)].focus();
        this.#publish();
    }

    #onKeydown(index: number, event: KeyboardEvent): void {
        const input = this.#inputs[index];
        if (input !== event.currentTarget) return;
        const action = pinKey(event, input, index, this.#inputs.length);
        if (action === "Backspace") {
            const target = !input.value && index > 0 ? index - 1 : index;
            this.#inputs[target].value = "";
            if (target !== index) this.#inputs[target].focus();
            this.#publish();
        } else if (action !== undefined) this.#inputs[action].focus();
    }
}
