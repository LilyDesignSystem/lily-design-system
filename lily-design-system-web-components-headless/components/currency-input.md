# CurrencyInput

A locale-aware currency input: native `<input type="text" inputmode="decimal">`. Formatting, symbols, and separators are left entirely to the consumer (typically via Intl.NumberFormat); this component only carries the numeric value and reflects the ISO 4217 currency code as data-currency-code so consumer CSS/JS can read it back off the DOM.

- Element: `<lily-currency-input>`

## Usage

From the Storybook story, `components/currency-input.stories.ts`.

```html
<lily-currency-input
  label="Price"
  currency-code="USD"
  value="19.99"
></lily-currency-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — numeric string; also exposed as a live numeric `value` property (undefined when empty) that proxies to the inner `<input>`.
- `currency-code` — REQUIRED ISO 4217 code, never defaulted; reflected as data-currency-code. When absent, no data-currency-code is rendered.
- `locale` — optional BCP 47 locale: the `value` property reads the text with its separators ("12,50" in fr-FR is 12.5) and no more decimals than the currency has; without it, the text is read as a JavaScript number. Text that cannot be read gives undefined (never NaN), stays as typed, and sets data-amount-invalid on the input to "not-a-number" or "decimals" (tasks.md P54-T2).
- `min`, `max` — optional limits, never clamping: an amount beyond one sets data-amount-out-of-range to "min" or "max".
- `min-error`, `max-error` — optional; your words for that. With them the input is invalid and the form does not submit.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (id, name, placeholder, …).

## References

- `components/currency-input/index.md` (canonical contract)
- Intl.NumberFormat: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat
- ISO 4217 Currency Codes: https://www.iso.org/iso-4217-currency-codes.html
