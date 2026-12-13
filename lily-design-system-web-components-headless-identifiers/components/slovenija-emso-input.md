# SlovenijaEmsoInput

A headless input for entering Slovenia's Enotna Matična Številka Občana (EMŠO).

- Element: `<lily-slovenija-emso-input>`

## Usage

From the Storybook story, `components/slovenija-emso-input.stories.ts`.

```html
<lily-slovenija-emso-input
  label="Enotna Matična Številka Občana (EMŠO)"
></lily-slovenija-emso-input>
```

## Format

13 digits: the first 7 are the date of birth (DDMMYYY), digits 8-9 the register, 10-12 a sex-and-serial component (000-499 male, 500-999 female), 13 a check digit.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/slovenija-emso-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Unique_Master_Citizen_Number
