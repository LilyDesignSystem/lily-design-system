# OsterreichSozialversicherungsnummerInput

A headless input for entering Austria's Sozialversicherungsnummer (SVNR).

- Element: `<lily-osterreich-sozialversicherungsnummer-input>`

## Usage

From the Storybook story, `components/osterreich-sozialversicherungsnummer-input.stories.ts`.

```html
<lily-osterreich-sozialversicherungsnummer-input
  label="Sozialversicherungsnummer (SVNR)"
></lily-osterreich-sozialversicherungsnummer-input>
```

## Format

Ten digits, displayed as NNNN DDMMYY. The first three digits are a serial number followed by a Modulus-11 check digit as the fourth digit; the remaining six digits encode date of birth (DDMMYY).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/osterreich-sozialversicherungsnummer-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Austria
