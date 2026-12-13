# RomaniaCodNumericPersonalInput

A headless input for entering Romania's Cod Numeric Personal (CNP).

- Element: `<lily-romania-cod-numeric-personal-input>`

## Usage

From the Storybook story, `components/romania-cod-numeric-personal-input.stories.ts`.

```html
<lily-romania-cod-numeric-personal-input
  label="Cod Numeric Personal (CNP)"
></lily-romania-cod-numeric-personal-input>
```

## Format

13 digits: gender and century (1/3/5/7 male; 2/4/6/8 female; 9 foreigner), date of birth (YYMMDD), country zone (01-52, or 99 for Bucharest sectors), serial (3 digits), and a Modulus-11 checksum digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/romania-cod-numeric-personal-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Romania
