// CurrencyInput component
//
// A locale-aware currency input rendered as a native <input type="text"
// inputmode="decimal"> so mobile keyboards show the numeric keypad while
// allowing the user to type a decimal separator. The component does not
// format the displayed value itself — formatting (Intl.NumberFormat,
// locale-specific separators, currency symbol placement) is the
// consumer's responsibility, since formatting rules vary by locale and
// design context. The currencyCode prop is exposed to the consumer
// purely so it can be passed straight through to Intl.NumberFormat.
//
// Props:
//   class    — string, optional. CSS class name.
//   label        — string, required. Accessible name via aria-label.
//   value        — number | undefined. Current numeric value (controlled).
//   onChange     — callback, optional. Receives the parsed number, or
//                  undefined if the input is empty / non-numeric.
//   currencyCode — string, required, no default (the component never
//                  assumes a currency). ISO 4217 currency code.
//   min, max     — number, optional. Min/max allowed value (constraints,
//                  not enforced clamping; consumer may layer that on).
//   required     — boolean, default false.
//   disabled     — boolean, default false.
//   ...restProps — additional HTML attributes spread onto the <input>.
//
// Accessibility:
//   - aria-label provides the accessible name (no visible <label> wrap)
//   - inputmode="decimal" triggers numeric keypad on mobile
//
// Claude rules:
//   - Headless: no CSS, no styles — consumer provides all styling
//   - No locale formatting baked in — consumer chooses how to display
//
// References:
//   - HTML text input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text
//   - Intl.NumberFormat: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat
//   - ISO 4217 Currency Codes: https://www.iso.org/iso-4217-currency-codes.html

import { createEffect, createSignal, omit } from "solid-js";
import { formatAmountText, readCurrencyText } from "./amount-text";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
export interface CurrencyInputProps {
    class?: string;
    /** Accessible name via aria-label. */
    label: string;
    /** Current numeric value. */
    value?: number;
    /** Fired when the parsed number changes. */
    onChange?: (value: number | undefined) => void;
    /** ISO 4217 currency code (required; passed through for consumer formatting). */
    currencyCode: string;
    /**
     * BCP 47 locale (optional): the text is read with its separators ("12,50" in fr-FR is 12.5) and no more decimals than
     * the currency has. Without it, the text is read as a JavaScript number. Unreadable text gives `undefined`, stays on
     * screen as typed, and sets data-amount-invalid to "not-a-number" or "decimals" (tasks.md P54-T2).
     */
    locale?: string;
    /** Minimum allowed value. */
    min?: number;
    /** Maximum allowed value. */
    max?: number;
    /** Whether the input is required. */
    required?: boolean;
    /** Whether the input is disabled. */
    disabled?: boolean;
    [key: string]: unknown;
}

export default function CurrencyInput(props: CurrencyInputProps) {
    const p = withDefaults({ class: "" as const, required: false, disabled: false }, props);
    const restProps = omit(
        p,
        "class",
        "label",
        "value",
        "onChange",
        "currencyCode",
        "locale",
        "min",
        "max",
        "required",
        "disabled",
    );
    // The text on screen is what the person typed, kept even when it cannot be read; it is replaced only when `value`
    // changes from outside to something the text does not already say.
    const [text, setText] = createSignal(formatAmountText(p.value, p.locale));
    const [read, setRead] = createSignal<number | undefined>(p.value);
    const [invalid, setInvalid] = createSignal<"not-a-number" | "decimals" | undefined>(undefined);
    // Only a change of the prop is followed (an app that does not pass `value` back keeps the typed text), and a change back
    // to an earlier value, such as an undo, is one (tasks.md P65-T5).
    createEffect(
        () => p.value,
        (value) => {
            if (Object.is(value, read())) return;
            setRead(value);
            setText(formatAmountText(value, p.locale));
            setInvalid(undefined);
        },
    );
    const handleChange = (event: Event & { currentTarget: HTMLInputElement }) => {
        const next = readCurrencyText(event.currentTarget.value, p.locale, p.currencyCode);
        setText(event.currentTarget.value);
        setRead(next.value);
        setInvalid(next.invalid);
        p.onChange?.(next.value);
    };

    return (
        <input
            type="text"
            inputmode="decimal"
            class={`currency-input ${p.class}`}
            aria-label={p.label}
            data-currency-code={attr(p.currencyCode)}
            data-amount-invalid={invalid()}
            value={text()}
            defaultValue={formatAmountText(p.value, p.locale)}
            onInput={handleChange}
            min={p.min}
            max={p.max}
            required={p.required}
            disabled={p.disabled}
            {...restProps}
        />
    );
}
