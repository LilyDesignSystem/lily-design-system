# AustraliaTaxFileNumberInput

A headless input for entering Australia's Tax File Number (TFN).

- Element: `<lily-australia-tax-file-number-input>`

## Usage

From the Storybook story, `components/australia-tax-file-number-input.stories.ts`.

```html
<lily-australia-tax-file-number-input
  label="Tax File Number (TFN)"
></lily-australia-tax-file-number-input>
```

## Format

Nine digits, written 123 456 782 (older numbers have eight). The digits are multiplied by the weights 1,4,3,7,5,8,6,9,10 and summed, and the sum must be a multiple of 11.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/australia-tax-file-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Australia
