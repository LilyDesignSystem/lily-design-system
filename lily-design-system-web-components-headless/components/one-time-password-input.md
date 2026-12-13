# OneTimePasswordInput

A headless one-time-password (OTP / verification code) field. It is ONE real native `<input>`, not a row of segmented boxes (see PinInputDiv), so SMS / password-manager autofill (autocomplete="one-time-code") and paste work. The consumer owns verification; nothing is validated or submitted.

- Element: `<lily-one-time-password-input>`

## Usage

From the Storybook story, `components/one-time-password-input.stories.ts`.

```html
<lily-one-time-password-input
  label="Verification code"
  length="6"
></lily-one-time-password-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `length` — REQUIRED number of characters (maxlength, data-length). No default.
- `value` — initial value; also a live `value` property proxying the `<input>`.
- `inputmode` — virtual keyboard hint, default "numeric" (use "text" for alphanumeric codes).
- `pattern` — allowed characters, default "[0-9]*".
- `name`, `required`, `disabled` — as native.
- `...rest` — spread onto the `<input>`.

## Keyboard

none beyond native `<input>` text editing.

## References

- `components/one-time-password-input/index.md` (canonical contract)
