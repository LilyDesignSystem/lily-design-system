# PasswordInput

A native `<input type="password">`, with autocomplete="current-password" by default so password managers can offer autofill.

- Element: `<lily-password-input>`

## Usage

From the Storybook story, `components/password-input.stories.ts`.

```html
<lily-password-input label="Password"></lily-password-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also a live `value` property.
- `autocomplete` — default "current-password"; consumer may override.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>`.

## References

- `components/password-input/index.md` (canonical contract)
