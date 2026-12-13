# MauritiusNationalIdentityCardNumberView

A headless read-only display of Mauritius's National Identity Card number.

- Element: `<lily-mauritius-national-identity-card-number-view>`

## Usage

From the Storybook story, `components/mauritius-national-identity-card-number-view.stories.ts`.

```html
<lily-mauritius-national-identity-card-number-view
  label="National Identity Card number"
  value="A0101801234567"
></lily-mauritius-national-identity-card-number-view>
```

## Format

Fourteen characters: the first letter of the surname at birth, the date of birth as DDMMYY, a six-digit serial and a check character. The check character comes from the alphabet 0-9A-Z: sum each of the first thirteen characters' positions in that alphabet times the weights 14 down to 2, and take the character at (17 - sum) modulo 17.

## Attributes

- `label` — string, optional. Hidden text naming the value. Leave it out when a visible caption, such as a dt or a SummaryListItem term, already names it.
- `value` — the identifier string to display, as text content.
- `...rest` — spread onto the `<span>`.

## References

- `components/mauritius-national-identity-card-number-view/index.md` (canonical contract)
- https://arthurdejong.org/python-stdnum/doc/2.2/stdnum.mu.nid
