# PinInputDiv

A headless PIN input that renders a group of single-character numeric inputs for entering PINs, verification codes, or one-time passwords (OTPs). Each digit occupies its own input field, creating a segmented entry experience that communicates the expected code length. Focus auto-advances on digit entry and retreats on Backspace. Commonly used in two-factor authentication, SMS verification, and secure PIN entry interfaces.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for the group of inputs via aria-label.
- `length` — number, default 4. Number of digit inputs to render.
- `value` — string, default "". Combined string of all entered digits.
- `disabled` — boolean, default false. Whether all inputs are disabled.
- `onChange` — callback, optional. Called with the combined digit string when value changes.
- `...restProps` — additional HTML attributes spread onto the group `<div>`.

## Usage

```tsx
<PinInputDiv
  label="Enter PIN"
  value={pin}
  onChange={setPin}
/>
```

```tsx
<PinInputDiv label="Enter PIN" value={pin} onChange={setPin} />
<PinInputDiv label="Verification Code" length={6} value={code} onChange={setCode} />
<PinInputDiv label="Locked PIN" disabled />
```

## Keyboard

- Digit entry: enters value and auto-focuses next input
- Backspace: clears current digit or moves to previous input if empty
- ArrowLeft: focuses previous input
- ArrowRight: focuses next input
- Tab: standard tab navigation in/out of the group

## Accessibility

- role="group" with aria-label on the container identifies the PIN group
- Each input is named by `digitLabel(position, length)` when given (e.g. "Digit 2 of 4"), else by `label`
- inputmode="numeric" ensures numeric keyboard on mobile devices
- maxlength="1" restricts each input to a single character

## Internationalization

- The label prop is consumer-provided for the group name
- Each digit's name comes from the consumer's `digitLabel`; without it the group `label` is used. No English default

## References

- WAI-ARIA Group Role: https://www.w3.org/TR/wai-aria-1.2/#group
