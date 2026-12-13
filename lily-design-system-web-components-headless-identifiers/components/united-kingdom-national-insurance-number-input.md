# UnitedKingdomNationalInsuranceNumberInput

A headless input for entering United Kingdom's National Insurance Number (NINO).

- Element: `<lily-united-kingdom-national-insurance-number-input>`

## Usage

From the Storybook story, `components/united-kingdom-national-insurance-number-input.stories.ts`.

```html
<lily-united-kingdom-national-insurance-number-input
  label="National Insurance number"
></lily-united-kingdom-national-insurance-number-input>
```

## Format

two prefix letters, six digits, and a suffix letter (A, B, C, or D) — e.g. AB123456A; the letters D, F, I, Q, U, V and the prefix-2 letter O are excluded.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/united-kingdom-national-insurance-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_Insurance_number
