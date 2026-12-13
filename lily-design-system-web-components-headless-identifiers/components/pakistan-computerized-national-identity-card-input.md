# PakistanComputerizedNationalIdentityCardInput

A headless input for entering Pakistan's Computerized National Identity Card Number (CNIC).

- Element: `<lily-pakistan-computerized-national-identity-card-input>`

## Usage

From the Storybook story, `components/pakistan-computerized-national-identity-card-input.stories.ts`.

```html
<lily-pakistan-computerized-national-identity-card-input
  label="Computerized National Identity Card Number (CNIC)"
></lily-pakistan-computerized-national-identity-card-input>
```

## Format

Thirteen digits, written 12345-1234567-1: a five-digit locality code (province, division, district and tehsil), a seven-digit family number, and a final digit that is odd for a male and even for a female. There is no check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/pakistan-computerized-national-identity-card-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Pakistan
