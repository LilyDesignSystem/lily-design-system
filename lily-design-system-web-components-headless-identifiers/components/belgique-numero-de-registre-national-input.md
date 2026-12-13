# BelgiqueNumeroDeRegistreNationalInput

A headless input for entering Belgium's Numéro de Registre National / Rijksregisternummer (NRN).

- Element: `<lily-belgique-numero-de-registre-national-input>`

## Usage

From the Storybook story, `components/belgique-numero-de-registre-national-input.stories.ts`.

```html
<lily-belgique-numero-de-registre-national-input
  label="Numéro de Registre National"
></lily-belgique-numero-de-registre-national-input>
```

## Format

11 digits where the first 6 are the date of birth (YYMMDD), the next 3 are an ordering number (uneven for men, even for women) and the last 2 a check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/belgique-numero-de-registre-national-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Belgium
