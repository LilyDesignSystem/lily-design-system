# PIN Input

A PIN input is a specialized form component that presents a series of
single-character input fields for entering Personal Identification Numbers
(PINs), verification codes, one-time passwords (OTPs), or similar short numeric
codes. Each digit occupies its own input field, creating a segmented entry
experience that clearly communicates the expected code length to the user.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

The component automatically advances focus to the next field when a digit is
entered, supports Backspace to move back to the previous field, and allows Arrow
key navigation between fields. The combined value of all digit fields is
available as a single bindable string. This pattern is commonly used in
two-factor authentication flows, SMS verification, and secure PIN entry
interfaces. Each individual input field has an accessible label indicating its
position (e.g., "Digit 1 of 4", supplied through `digitLabel` in the page's language) to support screen reader users.

## Implementation Notes

- Renders as `<div role="group">` containing individual single-digit `<input>` elements
- Uses reactive state for internal digits array and two-way binding for combined value
- Auto-focuses next input on digit entry
- Backspace in empty input moves focus to previous input
- ArrowLeft/ArrowRight navigate between inputs
- Only accepts numeric characters (0-9)
- `inputmode="numeric"` ensures numeric keyboard on mobile devices
- `maxlength="1"` restricts each input to a single character

## Props

- `label`: string -- accessible label for the group via aria-label. Optional when `aria-labelledby` names the group; an empty label renders no `aria-label` (tasks.md P85-T24).
- `length`: number (default: 4) -- number of digit inputs
- `digitLabel`: (position: number, length: number) => string (optional) -- each input's accessible name; defaults to `label`
- `value`: string (default: "") -- bindable combined string of all digits
- `name`, `form`: string (optional) -- a form then submits the whole code, from a hidden field inside the group (tasks.md P103-T8). In HTML and Alpine, put your own `<input type="hidden" name="…">` in the group; Nunjucks already names each box.
- `disabled`: boolean (default: false) -- disables all inputs
- `...restProps`: Any additional HTML attributes on the group div

## Usage

Basic 4-digit PIN input:

```svelte
<PinInputDiv
  label="Enter PIN"
  value={pin}
/>
<p>Entered PIN: {pin}</p>
```

6-digit verification code for two-factor authentication:

```svelte
<PinInputDiv
  label="Verification Code"
  length={6}
  value={code}
/>
```

PIN input in a login verification form:

```svelte
<Form
  label="Verify your identity"
  onsubmit={handleVerify}
>
  <p>Enter the 6-digit code sent to your phone.</p>
  <Field label="Verification code">
    <PinInputDiv
      label="Verification code"
      length={6}
      value={verificationCode}
    />
  </Field>
  <Button type="submit">Verify</Button>
  <ActionLink href="/resend">Resend code</ActionLink>
</Form>
```

Disabled state while verifying:

```svelte
<PinInputDiv
  label="Verifying code"
  length={6}
  value={code}
  disabled
/>
<Loading>Verifying...</Loading>
```

## Keyboard Interactions

- Digit entry: enters value and auto-focuses next input
- Backspace: clears current or moves to previous input
- ArrowLeft: focuses previous input
- ArrowRight: focuses next input
- Tab: standard tab navigation in/out of the group

## ARIA

- `role="group"` with `aria-label` on the container
- Each input's `aria-label` comes from the optional `digitLabel(position, length)` (e.g. "Digit 1 of 4"); without it each input is named by `label` — no English default
- `inputmode="numeric"` for numeric keyboard on mobile

## When to Use

- Use for two-factor authentication, SMS verification codes, and OTP entry flows.
- Use when you need a segmented input that clearly communicates the expected code length.
- Use for MFA flows where the user enters a time-based code from an authenticator app.
- Use for account verification during sign-up or password reset.

## When Not to Use

- Do not use for passwords -- use PasswordInput instead.
- Do not use for general numeric entry -- use NumberInput instead.
- Do not use for reference numbers or codes longer than 8 digits -- use TextInput with `inputmode="numeric"` instead.

## Headless

The PinInputDiv headless component provides a `<div role="group">` containing individual `<input>` fields with `inputmode="numeric"`, `maxlength="1"`, per-digit `aria-label` attributes, and auto-focus navigation. The consumer provides all visual styling for the digit fields, spacing, and container layout.

## Styles

The consumer provides all CSS styling. The component renders with a `.pin-input-div` class for targeting. No default styles are included — this is a fully headless component.

## Testing

- Verify the component renders a `<div>` element with class `pin-input-div`
- Verify role="group"`with`aria-label` on the container
- Verify each input's `aria-label` comes from `digitLabel`, or is `label` without it
- Verify keyboard interactions work correctly
- Verify pass-through attributes are applied

## Advice

- **Designers**: Space digit fields evenly and make each field large enough for easy touch input; consider visual separators between groups (e.g., after the third digit in a 6-digit code).
- **Developers**: Handle paste events to distribute a pasted code across all digit fields, and auto-submit the form when all digits are entered for a smoother user experience.

## Related components

- `password-input` — an input for entering a password with obscured text <input type="password">
- `input-with-mask` — an input displaying a format mask placeholder for the user to fill in

## Known limitations

None known.

## References

- WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group

---

Lily™ and Lily Design System™ are trademarks.
