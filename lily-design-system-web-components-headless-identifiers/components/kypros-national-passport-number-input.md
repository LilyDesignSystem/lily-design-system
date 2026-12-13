# KyprosNationalPassportNumberInput

A headless input for entering Kypros's National Passport Number.

- Element: `<lily-kypros-national-passport-number-input>`

## Usage

From the Storybook story, `components/kypros-national-passport-number-input.stories.ts`.

```html
<lily-kypros-national-passport-number-input
  label="National Passport Number"
></lily-kypros-national-passport-number-input>
```

## Format

passports before 13/12/2010 begin with 'E' followed by 6 digits (e.g. E123456); biometric passports issued after 13/12/2010 begin with 'K' followed by 8 digits (e.g. K12345678).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/kypros-national-passport-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Cypriot_passport
