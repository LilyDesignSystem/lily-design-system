# Password Input Or Text Input Div

PasswordInputOrTextInputDiv is a headless component that wraps a native `<input type="password">` and `<input type="text">` element with accessible labelling and an optional toggle button to show or hide the password text. The input automatically includes `autocomplete="current-password"` for proper browser password manager integration.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

This component is useful for login forms, registration forms, account settings, or any interface requiring secure password entry. The show/hide toggle improves usability by letting users verify their input, while the `aria-pressed` attribute on the toggle button communicates the visibility state to assistive technologies.

## Implementation Notes

- Renders a wrapper `<div>` containing the password input and an optional toggle button
- The input type dynamically switches between `"password"` and `"text"` based on the `visible` state
- Uses reactive state to track password visibility internally
- Supports two-way binding on the `value` prop
- The toggle button uses `aria-pressed` to indicate the current visibility state
- Includes `autocomplete="current-password"` on the input for browser password manager support
- Supports `required` and `disabled` boolean states on the input
- Spreads `restProps` onto the wrapper `<div>` for consumer customization

## Props

- `label`: string (optional when `inputId` and a `<label for>` name it) -- accessible name for the password input via `aria-label` An empty label renders no `aria-label`.
- `labelledBy`: string (optional) -- the id of a visible label that is not a `<label>` (a heading, a legend), set as `aria-labelledby` on the inner control; an `aria-labelledby` passed through the rest props lands on the root (tasks.md P85-T24; Svelte so far).
- `inputId`: string (optional) -- the id of the inner control, so a visible `<label for>` (such as `Field`'s `inputId`) names it (tasks.md P85-T24).
- `value`: string (default: `""`) -- current password value; bindable with two-way `value` binding
- `showToggle`: boolean (default: `true`) -- whether to render the show/hide toggle button
- `toggleLabel`: string (required) -- accessible label for the toggle button
- `required`: boolean (default: `false`) -- whether the input is required
- `disabled`: boolean (default: `false`) -- whether the input is disabled
- `name`, `form`: string (optional) -- put on the inner control, so a form submits what was typed (tasks.md P96-T58).
- `...restProps`: unknown -- additional attributes spread onto the wrapper `<div>`

## Usage

```svelte
<Field label="Password">
  <PasswordInputOrTextInputDiv
    label="Password"
    {value}
  />
</Field>

<Field label="Create a password">
  <Hint>Must be at least 12 characters</Hint>
  <PasswordInputOrTextInputDiv
    label="Create a password"
    toggleLabel="Show password"
    {value}
  />
</Field>

<Field label="Confirm password">
  <PasswordInputOrTextInputDiv
    label="Confirm password"
    toggleLabel="Show password"
    value={confirmValue}
  />
</Field>
```

## Keyboard Interactions

- Enter/Space on the toggle button: Toggles password visibility between masked and plain text

## ARIA

- `aria-label={label}` -- provides an accessible name for the password input
- `aria-label={toggleLabel}` -- provides an accessible name for the toggle button
- `aria-pressed={visible}` -- indicates whether the password is currently visible (on the toggle button)

## When to Use

- Use when you need a password field with an explicit show/hide toggle button that switches the input type between password and text
- Use when the toggle behaviour needs to be visible as a button alongside the input
- Use for login forms, registration flows, and account settings where users benefit from verifying their password entry
- Use when you want the consumer to have full control over the toggle button styling and positioning

## When Not to Use

- Do not use when a standard PasswordInput with built-in show/hide is sufficient
- Do not use for non-password fields -- use TextInput for plain text or PinInputDiv for codes
- Do not use for MFA codes, one-time passwords, or PINs -- use PinInputDiv instead

## Headless

The PasswordInputOrTextInputDiv headless component provides a `<div>` wrapping a native `<input>` with dynamic type switching between `password` and `text`, `aria-label` for accessible naming, `aria-pressed` on the toggle button, and `autocomplete="current-password"`. The consumer provides all visual styling for the input, toggle button, and wrapper layout.

## Styles

The consumer provides all CSS styling. The component renders with a `.password-input-or-text-input-div` class for targeting. Common styling includes positioning the toggle button within or beside the input field.

## Testing

- Verify the component renders a wrapper `<div>` containing an `<input>` element
- Verify the input `type` is `"password"` by default
- Verify `aria-label` is set from the `label` prop
- Verify the toggle button switches the input type between `"password"` and `"text"`
- Verify `aria-pressed` on the toggle button reflects the visibility state
- Verify `disabled` and `required` attributes propagate correctly
- Verify pass-through attributes are applied to the wrapper `<div>`

## Advice

- **Designers**: Position the show/hide toggle button clearly within or beside the input field, using a recognizable eye icon with sufficient contrast.
- **Developers**: Set `autocomplete` to `"new-password"` for registration forms by overriding via `restProps` to help password managers distinguish between login and signup flows.

## Security and privacy

- The input has `spellcheck="false"` in both states. Revealed as `type="text"`, a password would otherwise reach an enhanced spellchecker, which can send it to a cloud service; each catalog's test checks it before and after the toggle.
- `autocomplete="current-password"` lets a password manager fill it. Do not set it to `off`.
- Revealing is the user's choice, and should end when the form is submitted or the page is left; the component does not reveal on its own.
- Do not log the value, send it to analytics, or keep it in any client storage; submit it in the body of a POST over HTTPS.

## Related components

- `password-input` — an input for entering a password with obscured text <input type="password">
- `text-input` — a single-line text input field <input type="text">
- `pin-input-div` — a series of single-digit inputs for entering a PIN or OTP code

## Known limitations

None known.

## References

- HTML password input: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/password
- WAI-ARIA Button Pattern (toggle): https://www.w3.org/WAI/ARIA/apg/patterns/button/

---

Lily™ and Lily Design System™ are trademarks.
