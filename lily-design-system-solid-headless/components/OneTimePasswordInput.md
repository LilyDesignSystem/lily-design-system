# OneTimePasswordInput

A headless one-time-password (OTP / verification code) field: ONE native `<input type="text">` (not segmented boxes) so SMS autofill, paste and the platform numeric keypad all work. Length is capped natively via maxLength.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `length` — number, required. Characters in the code. No default.
- `value` — string, default "". Controlled; supports value + onChange.
- `inputMode` — string, default "numeric". Virtual keyboard hint.
- `pattern` — string, default "[0-9]*". Allowed characters.
- `name, required, disabled` — standard form props.
- `...restProps` — spread onto the `<input>`.

## Keyboard

- none beyond native text editing.

## Accessibility

- aria-label={label}; autocomplete="one-time-code".

## Internationalization

- label is consumer-supplied; no hardcoded strings.
