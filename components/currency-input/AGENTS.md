# CurrencyInput

## Metadata

- Component: currency-input
- PascalCase: CurrencyInput
- Description: a locale-aware currency input with automatic formatting, symbols, separators
- Purpose: Collects an amount of money, formatted for the locale and currency the consumer chooses.
- Status: beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows
- HTML tag: <input>
- CSS class: .currency-input
- Interactive: no

## Key Behaviors

- Renders a native `<input>` element with `type="text"` and `inputmode="decimal"`
- Uses `aria-label` for an accessible name describing the input purpose
- The `value` prop uses two-way binding with an initial undefined state
- An amount beyond `min` or `max` keeps its value and sets `data-amount-out-of-range` to `min` or `max`; nothing is clamped, and the limits themselves are allowed. With `minError` / `maxError` (your words; `min-error` / `max-error` in Web Components, `options.minError` in Alpine) the input also takes that text as its custom validity, so the form does not submit. Blazor has no `minError`: it sets `aria-invalid="true"` instead, and the words and holding back the form are yours (tasks.md P65-T18)
- Supports `required` and `disabled` boolean states
- Spreads `restProps` onto the input for consumer customization (e.g., `id`, `name`, `placeholder`)
- The `currencyCode` prop is required, with no default; it accepts ISO 4217 currency codes (e.g., "USD", "EUR", "GBP", "JPY")
- Formatting is handled by the consumer or by using the Intl.NumberFormat API
- With `locale`, the typed text is read with that locale's separators ("12,50" in fr-FR is 12.5, "1 234,5" is 1234.5) and no more decimals than the currency has (none for JPY); without it, as a plain number ("12.50"). Shared logic: `shared/amount-text.ts` (`readCurrencyText`), `AmountText` in Blazor (tasks.md P54-T2)
- Text that cannot be read gives no value (`undefined`, `null` in Blazor), stays on screen as typed, and sets `data-amount-invalid` to `not-a-number` or `decimals`, so the consumer can show its own error words beside it; it never passes for an empty field. A value set from outside replaces the text
- A grouping separator is read only where the locale puts one, so another locale's decimal mark is refused, not removed. The locale's own digits and direction marks are read (tasks.md P65-T1, T6)
- A value set from outside is written with the locale's decimal mark and digits, without grouping (`formatAmountText`; `AmountText.Format` in Blazor). In Web Components the `value` attribute is a number written as HTML writes one (`12.5`). Angular's `value` is the text, so the consumer writes it
- Angular keeps `value` as the text and gives the read number as the bindable `amount`; Blazor reads on change (blur), the others on input
- pattern: `two-way binding` for the value prop

## ARIA

- `aria-label={label}` -- provides an accessible name describing the purpose of the currency input
- `data-amount-invalid` is for the consumer's CSS and words; the consumer sets `aria-invalid` and links its error message with `aria-describedby`
- `inputmode="decimal"` -- triggers a numeric keyboard with decimal point on mobile devices

## Keyboard

- No keyboard interactions — this is a passive element

## Props

- `label`: string (optional when a visible `<label for>`, a wrapping `<label>` or `aria-labelledby` names it; tasks.md P85-T24) -- accessible name for the input via `aria-label`
- `value`: number | undefined (default: `undefined`) -- current numeric value; bindable with two-way binding
- `currencyCode`: string (required, no default) -- ISO 4217 currency code for formatting; the component never assumes a currency, so a missing code is a defect in the caller
- `locale`: string (optional) -- a BCP 47 locale (a culture name in Blazor) whose separators the typed text is read with; without it the text is read as a plain number
- In Svelte, React, Solid, Vue, Angular, Web Components and Blazor, changing the currency checks the typed digits again without converting the amount. With `locale="en-GB"`, switching from EUR to JPY flags `2.50` as `decimals`. Switching back restores the number 2.5 and keeps both decimal places on screen.
- A locale change rewrites a readable amount using the new separators. Unreadable text keeps its original locale for parsing and range checks until the next edit or a successful conversion. For example, French `1,234` has too many decimal places for EUR. Switching to English and then KWD gives `1.234`, preserving the original decimal comma’s meaning.
- `min`: number (optional) -- the smallest amount allowed
- `max`: number (optional) -- the largest amount allowed
- `minError`: string (optional) -- your words for an amount below `min`; not in Blazor
- `maxError`: string (optional) -- your words for an amount above `max`; not in Blazor
- `required`: boolean (default: `false`) -- whether the input is required
- `disabled`: boolean (default: `false`) -- whether the input is disabled
- `...restProps`: unknown -- additional attributes spread onto the `<input>` element

## Acceptance Criteria

- [ ] Renders <input> element with class="currency-input"
- [ ] Has aria-label attribute
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

- The HTML and Nunjucks versions are markup only: they check no limits.
- Blazor's input does not take part in browser form validation for `min` and `max`.

## References

- Documentation: index.md
- CSS class: .currency-input in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/currency-input.html
- HTML text input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text
- Intl.NumberFormat: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Intl/NumberFormat
- ISO 4217 Currency Codes: https://www.iso.org/iso-4217-currency-codes.html
