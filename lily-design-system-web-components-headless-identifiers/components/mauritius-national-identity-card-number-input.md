# MauritiusNationalIdentityCardNumberInput

A headless input for entering Mauritius's National Identity Card number.

- Element: `<lily-mauritius-national-identity-card-number-input>`

## Usage

From the Storybook story, `components/mauritius-national-identity-card-number-input.stories.ts`.

```html
<lily-mauritius-national-identity-card-number-input
  label="National Identity Card number"
></lily-mauritius-national-identity-card-number-input>
```

## Format

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also exposed as a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>` (except autocomplete, which this component always forces to "off" to protect the sensitive identifier).

## References

- `components/mauritius-national-identity-card-number-input/index.md` (canonical contract)
- https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid
