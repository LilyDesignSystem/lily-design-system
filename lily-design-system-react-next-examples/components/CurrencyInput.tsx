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
//   className    — string, optional. CSS class name.
//   label        — string, required. Accessible name via aria-label.
//   value        — number | undefined. Current numeric value (controlled).
//   onChange     — callback, optional. Receives the parsed number, or
//                  undefined if the input is empty / non-numeric.
//   currencyCode — string, required, no default (the component never
//                  assumes a currency). ISO 4217 currency code.
//   locale       — string, optional. Reads the text with that locale's separators; see the prop's comment (P54-T2).
//   min, max     — number, optional. Limits, never clamping: an amount beyond one sets data-amount-out-of-range to
//                  "min" or "max" and keeps its value (tasks.md P65-T18).
//   minError, maxError — string, optional. Your words for that; with them the input is invalid and the form does not
//                  submit.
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

import { useFormReset } from "./form-reset";
import { resolveLabel } from "./resolve-label";
import React, { useEffect, useImperativeHandle, useRef, useState } from "react";
import { formatAmountText, readCurrencyText, watchAmountRange } from "./amount-text";

export interface CurrencyInputProps {
    className?: string;
    /** Accessible label (optional when aria-labelledby, an associated <label for> or a wrapping <label> names it; an empty label renders no aria-label, so it never overrides visible text; tasks.md P85-T24). */
    label?: string;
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
    /**
     * The consumer's words for an amount below `min`: with them, the form does not submit. Either way the input says
     * data-amount-out-of-range="min" (tasks.md P65-T18).
     */
    minError?: string;
    /** The same for an amount above `max`. */
    maxError?: string;
    /** Whether the input is required. */
    required?: boolean;
    /** Whether the input is disabled. */
    disabled?: boolean;
    [key: string]: unknown;
}

export default function CurrencyInput({
    className = "",
    label,
    value = undefined,
    onChange = undefined,
    currencyCode,
    locale = undefined,
    min,
    max,
    minError,
    maxError,
    required = false,
    disabled = false,
    ...restProps
}: CurrencyInputProps) {
    const field = useRef<HTMLInputElement>(null);
    // The consumer's ref still reaches the input.
    useImperativeHandle(restProps.ref as React.Ref<HTMLInputElement>, () => field.current!, []);
    // The text on screen is what the person typed, kept even when it cannot be read; it is replaced only when `value`
    // changes from outside to something the text does not already say.
    const [text, setText] = useState(formatAmountText(value, locale));
    const [read, setRead] = useState<number | undefined>(value);
    const [invalid, setInvalid] = useState<"not-a-number" | "decimals" | undefined>(undefined);
    const initial = useRef(value);
    const takeReset = useFormReset(field, () => {
        setText(formatAmountText(initial.current, locale));
        setRead(initial.current);
        setInvalid(undefined);
    });
    const [lastLocale, setLastLocale] = useState(locale);
    // The prop as last seen. Only a change of it is followed (an app that does not pass `value` back keeps the typed text),
    // and a change back to an earlier value, such as an undo, is one (tasks.md P65-T5).
    const [seen, setSeen] = useState<number | undefined>(value);
    if (locale !== lastLocale) {
        setLastLocale(locale);
        if (!invalid && read !== undefined) setText(formatAmountText(read, locale));
    }
    if (!Object.is(value, seen)) {
        setSeen(value);
        if (!Object.is(value, read)) {
            setRead(value);
            setText(formatAmountText(value, locale));
            setInvalid(undefined);
        }
    }

    useEffect(
        () => watchAmountRange(field.current!, { locale, min, max, minError, maxError }),
        [text, locale, min, max, minError, maxError],
    );

    const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        takeReset();
        const next = readCurrencyText(event.target.value, locale, currencyCode);
        setText(event.target.value);
        setRead(next.value);
        setInvalid(next.invalid);
        onChange?.(next.value);
    };

    return (
        <input
            type="text"
            inputMode="decimal"
            className={`currency-input ${className}`}
            data-currency-code={currencyCode}
            data-amount-invalid={invalid}
            value={text}
            onChange={handleChange}
            min={min}
            max={max}
            required={required}
            disabled={disabled}
            {...restProps}
            aria-label={resolveLabel(label, restProps["aria-label"])}
            ref={field}
        />
    );
}
