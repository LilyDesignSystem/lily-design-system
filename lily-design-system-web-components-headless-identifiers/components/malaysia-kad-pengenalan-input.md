# MalaysiaKadPengenalanInput

A headless input for entering Malaysia's MyKad Number (NRIC).

- Element: `<lily-malaysia-kad-pengenalan-input>`

## Usage

From the Storybook story, `components/malaysia-kad-pengenalan-input.stories.ts`.

```html
<lily-malaysia-kad-pengenalan-input
  label="MyKad Number (NRIC)"
></lily-malaysia-kad-pengenalan-input>
```

## Format

Twelve digits, usually written YYMMDD-PB-NNNG: the date of birth (year, month, day), a two-digit code for the place of birth (a state or a country), and a four-digit serial whose last digit is odd for a male and even for a female. There is no check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/malaysia-kad-pengenalan-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Malaysia
