# OneTimePasswordInput

A single text field for a verification code. Native editing preserves leading zeros and supports paste and one-time-code autofill.

## Implementation Notes

- Root is `<input type="text">` with `inputMode="numeric"`, `maxLength={length}`, `pattern="[0-9]*"`, `spellCheck={false}`, `autoCapitalize="off"`.
- `length` is required with no default; the consumer decides.
- Root class `one-time-password-input`; `data-length` mirrors `length`.

## Props

- `className`: string (optional)
- `label` supplies the accessible name when a visible label or `aria-labelledby` is unavailable.
- `length`: number (required) -- code length
- Supply `value` with `onChange(value)` to control the field, or omit `value` for native editing.
- `inputMode`: string (default `"numeric"`), `pattern`: string (default `"[0-9]*"`)
- `name`, `required`, `disabled`
- `...restProps` -- spread onto the `<input>`

## Usage

```tsx
<OneTimePasswordInput
  label="Verification code"
  length={6}
  name="verificationCode"
  required
/>
```

## Keyboard Interactions

Native text editing only.

## ARIA

`aria-label={label}`.

## Related components

`TextInput`, `PinInputDiv`.
