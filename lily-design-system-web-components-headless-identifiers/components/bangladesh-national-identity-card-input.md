# BangladeshNationalIdentityCardInput

A headless input for entering Bangladesh's National ID (NID) number.

- Element: `<lily-bangladesh-national-identity-card-input>`

## Usage

From the Storybook story, `components/bangladesh-national-identity-card-input.stories.ts`.

```html
<lily-bangladesh-national-identity-card-input
  label="National ID (NID) number"
></lily-bangladesh-national-identity-card-input>
```

## Format

Three lengths are in use: 13 digits on the older laminated cards, 17 digits (the 13-digit number with the four-digit year of birth in front) and 10 digits on the smart card since 2016, nine of them random and the last a check digit whose algorithm is not published. Accept all three lengths.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/bangladesh-national-identity-card-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identity_card_(Bangladesh)
