# PasswordInputOrTextInputDiv

A password field with an optional reveal button. The field starts masked. A form reset, disabling the field or removing the toggle masks it again.

## Field accessibility

The control receives `aria-describedby`, `aria-invalid` and `aria-errormessage`. Without `label`, `labelledBy` or `inputId`, use `aria-label` or `aria-labelledby` to name it. A wrapper with an explicit role keeps its own ARIA attributes.

## Usage

```tsx
<PasswordInputOrTextInputDiv
  label="Password"
  toggleLabel="Show password"
  required
/>
```

## Props and behavior

- Name the input with `label`, a visible label targeting `inputId`, or `labelledBy`.
- Supply `toggleLabel` as the button's visible and accessible name. Enter and Space toggle visibility. The name stays the same and `aria-pressed` reports whether the password is visible.
- Set `showToggle={false}` to omit the button. Set `disabled` to disable both controls.
- Omit `value` for native editing. To control the text, update `value` from the string passed to `onChange`.
- `required` applies to the input. Other HTML attributes go on the wrapper.

The input uses `autocomplete="current-password"` and keeps spellchecking off in both modes.
