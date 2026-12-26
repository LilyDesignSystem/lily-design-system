# Currency Input

CurrencyInput is a headless text input for a money amount in a currency the consumer states (any ISO 4217 code). It shows no currency symbol and adds no separators, and the text stays as the person typed it. Give it the `locale` and it reads that text as that locale writes a number: its decimal mark, its digits, and grouping only where it puts grouping, so `12,50` is 12.5 in `fr-FR` and is refused in `en-GB`, never read as 1250. Without a `locale` it reads a plain number (`12.50`). Text it cannot read gives no value and says why.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

Use CurrencyInput for payment forms, price fields, budget inputs, and any form field that accepts monetary values. The component uses `inputmode="decimal"` for appropriate mobile keyboards and keeps the displayed text in native form submissions. Use the parsed value when your application needs a number.

## Implementation Notes

- Renders a native `<input>` element with `type="text"` and `inputmode="decimal"`
- Uses `aria-label` for an accessible name describing the input purpose
- The `value` prop uses two-way binding with an initial undefined state
- An amount beyond `min` or `max` keeps its value and sets `data-amount-out-of-range` to `min` or `max`; nothing is clamped, and the limits themselves are allowed. With `minError` / `maxError` (your words; `min-error` / `max-error` in Web Components, `options.minError` in Alpine) the input also takes that text as its custom validity, so the form does not submit. Blazor has no `minError`: it sets `aria-invalid="true"` instead, and the words and holding back the form are yours (tasks.md P65-T18)
- Supports `required` and `disabled` boolean states
- Spreads `restProps` onto the input for consumer customization (e.g., `id`, `name`, `placeholder`)
- The `currencyCode` prop is **required** and has no default: the component does not pick a currency (see AGENTS/internationalization.md). It accepts ISO 4217 codes (e.g., "USD", "EUR", "GBP", "JPY")
- Formatting is handled by the consumer or by using the Intl.NumberFormat API
- With `locale`, the typed text is read with that locale's separators ("12,50" in fr-FR is 12.5, "1 234,5" is 1234.5) and no more decimals than the currency has (none for JPY); without it, as a plain number ("12.50"). Shared logic: `shared/amount-text.ts` (`readCurrencyText`), `AmountText` in Blazor (tasks.md P54-T2)
- Text that cannot be read gives no value (`undefined`, `null` in Blazor), stays on screen as typed, and sets `data-amount-invalid` to `not-a-number` or `decimals`, so the consumer can show its own error words beside it; it never passes for an empty field. A value set from outside replaces the text
- In Svelte, React, Solid, Vue, Angular, Web Components and Blazor, changing the currency checks the typed digits again without converting the amount. With `locale="en-GB"`, switching from EUR to JPY flags `2.50` as `decimals`. Switching back restores the number 2.5 and keeps both decimal places on screen.
- A locale change rewrites a readable amount using the new separators. Unreadable text keeps its original locale for parsing and range checks until the next edit or a successful conversion. For example, French `1,234` has too many decimal places for EUR. Switching to English and then KWD gives `1.234`, preserving the original decimal comma’s meaning.
- A grouping separator is read only where the locale puts one, so another locale's decimal mark is refused, not removed. The locale's own digits and direction marks are read (tasks.md P65-T1, T6)
- A value set from outside is written with the locale's decimal mark and digits, without grouping (`formatAmountText`; `AmountText.Format` in Blazor). In Web Components the `value` attribute is a number written as HTML writes one (`12.5`). Angular's `value` is the text, so the consumer writes it
- Angular keeps `value` as the text and gives the read number as the bindable `amount`; Blazor reads on change (blur), the others on input
- pattern: `two-way binding` for the value prop

## Props

- `label`: string (required) -- accessible name for the input via `aria-label`
- `value`: number | undefined (default: `undefined`) -- current numeric value; bindable with two-way binding
- `currencyCode`: string (required, no default) -- ISO 4217 currency code for formatting; the component never assumes a currency, so a missing code is a defect in the caller
- `locale`: string (optional) -- a BCP 47 locale (a culture name in Blazor) whose separators the typed text is read with; without it the text is read as a plain number
- `min`: number (optional) -- the smallest amount allowed
- `max`: number (optional) -- the largest amount allowed
- `minError`: string (optional) -- your words for an amount below `min`; not in Blazor
- `maxError`: string (optional) -- your words for an amount above `max`; not in Blazor
- `required`: boolean (default: `false`) -- whether the input is required
- `disabled`: boolean (default: `false`) -- whether the input is disabled
- `...restProps`: unknown -- additional attributes spread onto the `<input>` element

## Usage

Price input (the consumer states the currency):

```html
<CurrencyInput
  label="Price"
  value="{amount}"
  currencyCode="USD"
/>
```

EUR budget input with min/max constraints:

```html
<CurrencyInput
  label="Annual budget"
  value="{budget}"
  currencyCode="EUR"
  min="{0}"
  max="{10000}"
/>
```

JPY total input (no decimal places):

```html
<CurrencyInput
  label="Total"
  value="{total}"
  currencyCode="JPY"
  required
/>
```

Currency input in a payment form:

```html
<form
  label="Payment details"
  onsubmit="{handlePayment}"
>
  <Field
    label="Payment amount"
    required
  >
    <CurrencyInput
      label="Payment amount"
      value="{paymentAmount}"
      currencyCode="GBP"
      min="{1}"
      required
    />
  </Field>
  <Field label="Tip (optional)">
    <CurrencyInput
      label="Tip amount"
      value="{tipAmount}"
      currencyCode="GBP"
      min="{0}"
    />
  </Field>
  <button type="submit">Pay now</button>
</form>
```

## Keyboard Interactions

None at the component level. Keyboard behavior is handled natively by the browser's text input implementation. Consumers may add increment/decrement via arrow keys if desired.

## ARIA

- `aria-label={label}` -- provides an accessible name describing the purpose of the currency input
- `data-amount-invalid` is for the consumer's CSS and words; the consumer sets `aria-invalid` and links its error message with `aria-describedby`
- `inputmode="decimal"` -- triggers a numeric keyboard with decimal point on mobile devices

## When to Use

- Use for form fields that accept monetary values, such as prices, budgets, payment amounts, or salary fields.
- Use when you need locale-aware currency formatting with proper symbols and separators.
- Use in checkout flows, invoicing forms, or financial dashboards where currency context matters.
- Use when the ISO 4217 currency code needs to be associated with the input value.

## When Not to Use

- Do not use for non-currency numbers -- use NumberInput instead.
- Do not use for displaying formatted amounts in read-only context -- format the text inline instead.
- Do not use for entering quantities or measurements -- use NumberInput or MeasurementInstanceInput instead.

## Headless

This headless component wraps a native `<input type="text">` with `inputmode="decimal"`, `aria-label` for accessible naming, two-way bindable value, and optional `min`, `max` limits. The consumer provides all visual styling, including currency symbol display, input dimensions, borders, and validation error display. Formatting logic (thousand separators, decimal places, currency symbols) can be implemented by the consumer using Intl.NumberFormat or similar APIs.

## Styles

The consumer provides all CSS styling. The component renders with a `.currency-input` class for targeting. Common styling concerns include right-aligned text, currency symbol positioning (prefix or suffix), and `font-variant-numeric: tabular-nums` for consistent digit widths.

## Testing

- Verify the component renders an `<input>` element with `type="text"`
- Verify `aria-label` is set from the `label` prop
- Verify `inputmode="decimal"` is present for mobile keyboard support
- Verify `disabled` and `required` attributes propagate correctly
- Verify pass-through attributes are applied to the input
- Verify `currencyCode` is required, reaches `data-currency-code`, and is never defaulted (omitting it renders no code, never `USD`)

## Advice

- **Designers**: Display the currency symbol clearly near the input. Use right-aligned text and tabular numbers for consistent formatting. Show the expected currency format as placeholder text.
- **Developers**: Use `Intl.NumberFormat` with the appropriate locale and currency code for formatting display values. Be aware that different currencies have different decimal place requirements (e.g., JPY uses 0, USD uses 2). Validate and clamp values on blur rather than on every keystroke.

## Related components

- `text-input` — a single-line text input field <input type="text">

## Known limitations

- The HTML and Nunjucks versions are markup only: they check no limits.
- Blazor's input does not take part in browser form validation for `min` and `max`.

## References

- HTML text input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text
- Intl.NumberFormat: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat
- ISO 4217 Currency Codes: https://www.iso.org/iso-4217-currency-codes.html

---

Lily™ and Lily Design System™ are trademarks.
