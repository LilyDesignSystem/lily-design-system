# HongKongIdentityCardInput

A headless input for entering Hong Kong's Identity Card Number.

- Element: `<lily-hong-kong-identity-card-input>`

## Usage

From the Storybook story, `components/hong-kong-identity-card-input.stories.ts`.

```html
<lily-hong-kong-identity-card-input
  label="Hong Kong Identity Card Number"
></lily-hong-kong-identity-card-input>
```

## Format

One or two letters, six digits and a check digit in parentheses, such as A123456(3). The check digit is 0 to 9 or A. Each letter counts as A=10 to Z=35, and a single letter is preceded by a space counted as 36; the eight values are multiplied by 9,8,7,6,5,4,3,2 and summed, and the check digit is 11 minus the sum's Modulus-11 remainder (0 when the remainder is 0, and A when the result is 10).

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/hong-kong-identity-card-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identification_number#Hong Kong
