# NigeriaNationalIdentificationNumberInput

A headless input for entering Nigeria's National Identification Number (NIN).

- Element: `<lily-nigeria-national-identification-number-input>`

## Usage

From the Storybook story, `components/nigeria-national-identification-number-input.stories.ts`.

```html
<lily-nigeria-national-identification-number-input
  label="National Identification Number (NIN)"
></lily-nigeria-national-identification-number-input>
```

## Format

Eleven digits issued by the National Identity Management Commission (NIMC). No check-digit algorithm is published, so only the length and digits can be checked.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/nigeria-national-identification-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Nigeria
