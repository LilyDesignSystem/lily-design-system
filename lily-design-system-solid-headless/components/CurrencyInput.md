# CurrencyInput

A locale-aware currency input rendered as a native `<input type="text" inputmode="decimal">` so mobile keyboards show the numeric keypad while allowing the user to type a decimal separator. The component does not format the displayed value itself — formatting (Intl.NumberFormat, locale-specific separators, currency symbol placement) is the consumer's responsibility, since formatting rules vary by locale and design context. The currencyCode prop is exposed to the consumer purely so it can be passed straight through to Intl.NumberFormat.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `value` — number | undefined. Current numeric value (controlled).
- `onChange` — callback, optional. Receives the parsed number, or undefined if the input is empty / non-numeric.
- `currencyCode` — string, required, no default (the component never assumes a currency). ISO 4217 currency code.
- `min, max` — number, optional. Limits, never clamping: an amount beyond one sets data-amount-out-of-range to "min" or "max" and keeps its value (tasks.md P65-T18).
- `minError, maxError` — string, optional. Your words for that; with them the input is invalid and the form does not submit.
- `required` — boolean, default false.
- `disabled` — boolean, default false.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Accessibility

- aria-label provides the accessible name (no visible `<label>` wrap)
- inputmode="decimal" triggers numeric keypad on mobile

## References

- HTML text input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text
- Intl.NumberFormat: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat
- ISO 4217 Currency Codes: https://www.iso.org/iso-4217-currency-codes.html
