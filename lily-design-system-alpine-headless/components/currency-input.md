# CurrencyInput

A text input for a money amount in a stated currency; formatting and locale parsing are the consumer's.

- HTML tag: `<input>`
- CSS class: `currency-input`

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="currency-input"
  aria-label=""
  x-data="lilyCurrencyInput('GBP', 0, 100)"
  x-bind="input"
/>
```

## Keyboard

None (passive element); native text entry

## Accessibility

aria-label names the input; inputmode="decimal"; aria-invalid when unreadable or outside min / max; data-currency-code carries the ISO 4217 code

## Currency

lilyCurrencyInput(currencyCode, min, max, options) -- currencyCode is REQUIRED (ISO 4217), never defaulted; GBP below is only an example.

## Options

locale (BCP 47, whose separators the text is read with; without it the text is read as a plain number), minError and maxError (your words; the form then does not submit).

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
