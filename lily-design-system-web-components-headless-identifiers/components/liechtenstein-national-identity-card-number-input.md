# LiechtensteinNationalIdentityCardNumberInput

A headless input for entering Liechtenstein's national identity card number.

- Element: `<lily-liechtenstein-national-identity-card-number-input>`

## Usage

From the Storybook story, `components/liechtenstein-national-identity-card-number-input.stories.ts`.

```html
<lily-liechtenstein-national-identity-card-number-input
  label="National Identity Card Number"
></lily-liechtenstein-national-identity-card-number-input>
```

## Format

2 letters followed by 8 digits (e.g. ID022143586); changes with each renewed card.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/liechtenstein-national-identity-card-number-input/index.md` (canonical contract)
- https://en.wikipedia.org/wiki/National_identity_card
