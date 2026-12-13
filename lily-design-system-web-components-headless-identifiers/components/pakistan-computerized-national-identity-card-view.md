# PakistanComputerizedNationalIdentityCardView

A headless read-only display of Pakistan's Computerized National Identity Card Number (CNIC).

- Element: `<lily-pakistan-computerized-national-identity-card-view>`

## Usage

From the Storybook story, `components/pakistan-computerized-national-identity-card-view.stories.ts`.

```html
<lily-pakistan-computerized-national-identity-card-view
  label="Computerized National Identity Card Number (CNIC)"
  value="35202-1234567-1"
></lily-pakistan-computerized-national-identity-card-view>
```

## Format

Thirteen digits, written 12345-1234567-1: a five-digit locality code (province, division, district and tehsil), a seven-digit family number, and a final digit that is odd for a male and even for a female. There is no check digit.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/pakistan-computerized-national-identity-card-view/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Pakistan
