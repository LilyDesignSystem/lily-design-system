# MaltaNationalIdentificationNumberInput

A headless input for entering Malta's national identification number.

- Element: `<lily-malta-national-identification-number-input>`

## Usage

From the Storybook story, `components/malta-national-identification-number-input.stories.ts`.

```html
<lily-malta-national-identification-number-input
  label="National Identification Number"
></lily-malta-national-identification-number-input>
```

## Format

8 characters: 7 digits and a letter (A, B, G, H, L, M, P, or Z) that encodes geographic origin and registration era.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/malta-national-identification-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Malta
