# PasswordInputOrTextInputDiv

A headless password input with an optional show/hide toggle button. It renders a wrapper `<div>` containing an `<input>` that dynamically switches between type="password" and type="text", plus a toggle button with aria-pressed state. Includes autocomplete="current-password" for browser password manager support. Commonly used in login forms, registration forms, and account settings.

The password is hidden again when you remove the toggle, set `disabled`, or reset the native form. Cancelling the reset leaves visibility unchanged. Keep the toggle label stable so that `aria-pressed` communicates whether the password is visible.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the password input via aria-label.
- `value` — string, default "". Current password value; bindable with value + onChange.
- `showToggle` — boolean, default true. Whether to render the show/hide toggle button.
- `toggleLabel` — string, required. No default: the words are yours. Accessible label for the toggle button.
- `required` — boolean, default false. Whether the input is required.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the wrapper `<div>`.

## Usage

```tsx
<PasswordInputOrTextInputDiv
  label="Password"
  toggleLabel="Show password"
  value={value}
  onChange={setValue}
/>
```

```tsx
<PasswordInputOrTextInputDiv
  label="Password"
  toggleLabel="Show password"
  value={value}
  onChange={setValue}
  showToggle={false}
/>
```

```tsx
<PasswordInputOrTextInputDiv
  label="Mot de passe"
  value={value}
  onChange={setValue}
  toggleLabel="Afficher le mot de passe"
/>
```

## Keyboard

- Enter/Space on the toggle button: toggles password visibility

## Accessibility

- aria-label on the input provides the accessible name
- aria-label on the toggle button describes its purpose
- aria-pressed on the toggle button indicates current visibility state
- autocomplete="current-password" enables browser password manager integration

## Internationalization

- The label and toggleLabel props are the only user-facing strings
- No other hardcoded user-facing strings

## References

- HTML password input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/password
- WAI-ARIA Button Pattern (toggle): https://www.w3.org/WAI/ARIA/apg/patterns/button/
