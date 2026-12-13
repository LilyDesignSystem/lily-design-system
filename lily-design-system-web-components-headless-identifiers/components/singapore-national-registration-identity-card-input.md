# SingaporeNationalRegistrationIdentityCardInput

A headless input for entering Singapore's National Registration Identity Card Number / Foreign Identification Number (NRIC/FIN).

- Element: `<lily-singapore-national-registration-identity-card-input>`

## Usage

From the Storybook story, `components/singapore-national-registration-identity-card-input.stories.ts`.

```html
<lily-singapore-national-registration-identity-card-input
  label="National Registration Identity Card Number / Foreign Identification Number (NRIC/FIN)"
></lily-singapore-national-registration-identity-card-input>
```

## Format

One letter (S or T for citizens/permanent residents; F or G for long-term foreign residents; M for newer FIN series), seven digits, and a trailing check letter. The check letter is computed by multiplying the seven digits by fixed weights (2,7,6,5,4,3,2), summing the products (adding 4 for a G/T prefix or 3 for an M prefix), taking the sum Modulus 11, and mapping (10 - remainder) through a lookup table to a letter.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/singapore-national-registration-identity-card-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_Registration_Identity_Card
