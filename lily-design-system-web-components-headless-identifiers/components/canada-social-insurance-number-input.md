# CanadaSocialInsuranceNumberInput

A headless input for entering Canada's Social Insurance Number (SIN).

- Element: `<lily-canada-social-insurance-number-input>`

## Usage

From the Storybook story, `components/canada-social-insurance-number-input.stories.ts`.

```html
<lily-canada-social-insurance-number-input
  label="Social Insurance Number (SIN)"
></lily-canada-social-insurance-number-input>
```

## Format

Nine digits, usually displayed in three groups of three (NNN NNN NNN). The leading digit denotes the region of registration (1 Atlantic, 2-3 Quebec, 4-5 Ontario, 6 Prairies, 7 Pacific, 9 temporary residents), the following seven digits are a serial number, and the final digit is a Luhn (Modulus-10) check digit over the first eight.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/canada-social-insurance-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/Social_Insurance_Number
