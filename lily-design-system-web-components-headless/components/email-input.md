# EmailInput

A native `<input type="email">` for browser-native email validation. Same shape as TextInput, but no `placeholder` and no `autocomplete` set — unlike EmailAddressInput elsewhere in the catalog, this one is deliberately minimal.

- Element: `<lily-email-input>`

## Usage

From the Storybook story, `components/email-input.stories.ts`.

```html
<lily-email-input label="Email"></lily-email-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also a live `value` property.
- `required`, `disabled` — presence-based booleans.

## References

- `components/email-input/index.md` (canonical contract)
