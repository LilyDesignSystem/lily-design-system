# LuxembourgMatriculeInput

A headless input for entering Luxembourg's Numéro d'Identification Nationale (Matricule).

- Element: `<lily-luxembourg-matricule-input>`

## Usage

From the Storybook story, `components/luxembourg-matricule-input.stories.ts`.

```html
<lily-luxembourg-matricule-input
  label="Numéro d'Identification Nationale (Matricule)"
></lily-luxembourg-matricule-input>
```

## Format

Thirteen digits, YYYYMMDDNNNCC: date of birth, sequence number, a Luhn check digit, then a Verhoeff check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/luxembourg-matricule-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Luxembourg
