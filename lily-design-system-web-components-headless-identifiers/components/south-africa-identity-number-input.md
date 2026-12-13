# SouthAfricaIdentityNumberInput

A headless input for entering South Africa's Identity Number.

- Element: `<lily-south-africa-identity-number-input>`

## Usage

From the Storybook story, `components/south-africa-identity-number-input.stories.ts`.

```html
<lily-south-africa-identity-number-input
  label="South African Identity Number"
></lily-south-africa-identity-number-input>
```

## Format

Thirteen digits in the form YYMMDDSSSSCAZ: the first six encode date of birth; the next four encode sex (0000-4999 female, 5000-9999 male); the eleventh digit encodes citizenship status (0 citizen, 1 permanent resident, 2 refugee); the twelfth is a legacy field fixed at 8 on modern cards; the thirteenth is a Luhn (Modulus-10) check digit over the preceding twelve.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/south-africa-identity-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/South_African_identity_card
