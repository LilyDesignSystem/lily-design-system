# EnglandNationalHealthServiceNumberInput

A headless input for entering England's National Health Service Number (NHS).

- Element: `<lily-england-national-health-service-number-input>`

## Usage

From the Storybook story, `components/england-national-health-service-number-input.stories.ts`.

```html
<lily-england-national-health-service-number-input
  label="National Health Service Number"
></lily-england-national-health-service-number-input>
```

## Format

10 digits in 3-3-4 format with a Modulus-11 check digit, allocated through the Personal Demographics Service.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/england-national-health-service-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/NHS_number
