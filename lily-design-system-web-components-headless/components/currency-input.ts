// CurrencyInput component
//
// A locale-aware currency input: native <input type="text"
// inputmode="decimal">. Formatting, symbols, and separators are left
// entirely to the consumer (typically via Intl.NumberFormat); this
// component only carries the numeric value and reflects the ISO 4217
// currency code as data-currency-code so consumer CSS/JS can read it
// back off the DOM.
//
// Attributes:
//   label — optional when visible text names it. Accessible name, via aria-label.
//   value — numeric string; also exposed as a live numeric `value`
//     property (undefined when empty) that proxies to the inner <input>.
//   currency-code — REQUIRED ISO 4217 code, never defaulted; reflected as
//     data-currency-code. When absent, no data-currency-code is rendered.
//   locale — optional BCP 47 locale: the `value` property reads the text with its separators ("12,50" in fr-FR is
//     12.5) and no more decimals than the currency has; without it, the text is read as a JavaScript number. Text that
//     cannot be read gives undefined (never NaN), stays as typed, and sets data-amount-invalid on the input to
//     "not-a-number" or "decimals" (tasks.md P54-T2).
//   min, max — optional limits, never clamping: an amount beyond one sets data-amount-out-of-range to "min" or "max".
//   min-error, max-error — optional; your words for that. With them the input is invalid and the form does not submit.
//   required, disabled — presence-based booleans.
//   ...rest — spread onto the <input> (id, name, placeholder, …).
//
// References:
//   - components/currency-input/index.md (canonical contract)
//   - Intl.NumberFormat: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat
//   - ISO 4217 Currency Codes: https://www.iso.org/iso-4217-currency-codes.html

import { followInput, passThroughAttributes, rootClassName } from "../lib/dom-utils.js";
import { setOrRemove } from "../lib/live-element.js";
import { afterFieldReset } from "../lib/after-form-reset.js";
import { formatAmountText, readCurrencyText, watchAmountRange } from "../lib/amount-text.js";

const HANDLED = new Set([
    "label",
    "value",
    "currency-code",
    "locale",
    "min",
    "max",
    "min-error",
    "max-error",
    "required",
    "disabled",
]);

export class CurrencyInput extends HTMLElement {
    #input: HTMLInputElement | null = null;
    #stop: (() => void) | null = null;

    // A change to label, value (the default), currency-code, min, max, required, disabled or class is shown (tasks.md P50-T28).
    static get observedAttributes(): string[] {
        return [...HANDLED, "class"];
    }

    attributeChangedCallback(name: string, old: string | null): void {
        const input = this.#input;
        if (!input) return;
        const amount = name === "locale" ? this.#read(old).value : undefined;
        followInput(this, input, "currency-input", { range: true });
        input.defaultValue = this.#shown(this.getAttribute("value"));
        // In a new locale typed text would read as another amount ("12,50" is 1250 in English), so it is written again
        // (P98-T16). A field nobody has typed in already shows the new default.
        if (amount !== undefined) {
            const text = formatAmountText(amount, this.getAttribute("locale") ?? undefined);
            if (input.value !== text) input.value = text;
        }
        setOrRemove(input, "data-currency-code", this.getAttribute("currency-code"));
        this.#watch();
    }

    // Holds the field to min and max, with min-error and max-error as the consumer's words (tasks.md P65-T18).
    #watch(): void {
        this.#stop?.();
        const limit = (name: string) => {
            const text = this.getAttribute(name);
            return text === null || text.trim() === "" ? undefined : Number(text);
        };
        const input = this.#input!;
        const stopRange = watchAmountRange(input, {
            locale: this.getAttribute("locale") ?? undefined,
            min: limit("min"),
            max: limit("max"),
            minError: this.getAttribute("min-error") ?? undefined,
            maxError: this.getAttribute("max-error") ?? undefined,
        });
        const stopReset = afterFieldReset(input, () => this.#validate(), input);
        this.#stop = () => {
            stopReset();
            stopRange();
        };
    }

    #validate(): void {
        setOrRemove(this.#input!, "data-amount-invalid", this.#read().invalid ?? null);
    }

    disconnectedCallback(): void {
        this.#stop?.();
        this.#stop = null;
    }

    connectedCallback(): void {
        if (this.#input) {
            this.#watch();
            return;
        }

        const input = document.createElement("input");
        input.type = "text";
        input.inputMode = "decimal";
        input.className = rootClassName(this, "currency-input");
        const label = this.getAttribute("label");
        if (label) input.setAttribute("aria-label", label);
        const value = this.getAttribute("value");
        if (value !== null) input.defaultValue = this.#shown(value);
        const currencyCode = this.getAttribute("currency-code");
        if (currencyCode !== null) input.setAttribute("data-currency-code", currencyCode);
        const min = this.getAttribute("min");
        if (min !== null) input.min = min;
        const max = this.getAttribute("max");
        if (max !== null) input.max = max;
        if (this.hasAttribute("required")) input.required = true;
        if (this.hasAttribute("disabled")) input.disabled = true;
        passThroughAttributes(this, input, HANDLED);

        input.addEventListener("input", () => this.#validate());

        this.appendChild(input);
        this.#input = input;
        this.#watch();
    }

    // The `value` attribute is a number written as HTML writes one ("12.5"); with a locale the field shows it as a person of
    // that locale would type it (tasks.md P65-T1). Anything else is text and is left alone.
    #shown(value: string | null): string {
        const locale = this.getAttribute("locale");
        if (value === null) return "";
        return locale && /^-?\d+(\.\d+)?$/.test(value)
            ? formatAmountText(Number(value), locale)
            : value;
    }

    #read(locale = this.getAttribute("locale")): {
        value: number | undefined;
        invalid?: "not-a-number" | "decimals";
    } {
        const text = this.#input?.value ?? this.getAttribute("value") ?? "";
        return readCurrencyText(
            text,
            locale ?? undefined,
            this.getAttribute("currency-code") ?? "",
        );
    }

    get value(): number | undefined {
        return this.#read().value;
    }

    set value(v: number | undefined) {
        if (this.#input) {
            this.#input.value = formatAmountText(v, this.getAttribute("locale") ?? undefined);
            this.#input.removeAttribute("data-amount-invalid");
            this.#watch();
        } else this.setAttribute("value", v === undefined ? "" : String(v));
    }
}
