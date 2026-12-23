# InputWithMask

A text input that displays a format mask placeholder (such as `(___) ___-____` for a phone number) which the user fills in. Inspired by the USWDS Input mask component.

## Implementation Notes

- Root element is `<div>` exposing `data-mask` for consumer CSS/JS
- Mask is rendered in a decorative `<span aria-hidden="true">` so consumers can position it as an overlay
- The mask is a visual hint. The component leaves formatting and validation to the caller. Include the expected format in the accessible name or visible instructions.

## Props

- Name the field with `label`, an external label targeting `inputId`, or `labelledBy`.
- `mask`: string (**required**) — format mask (e.g., `(___) ___-____`)
- Omit `value` to let the browser manage edits, or update `value` from `event.currentTarget.value` in `onInput`.
- `placeholder`: string (optional) — HTML placeholder
- `disabled`: boolean (default `false`)
- `onInput`: `(event: React.FormEvent<HTMLInputElement>) => void` (optional)
- `className`: string (optional) — appended after the root `input-with-mask` class
- `...restProps`: any additional HTML attributes passed to the root `<div>`

## Field accessibility

The control receives `aria-describedby`, `aria-invalid` and `aria-errormessage`. Without `label`, `labelledBy` or `inputId`, use `aria-label` or `aria-labelledby` to name it. A wrapper with an explicit role keeps its own ARIA attributes.

## Usage

```tsx
import { useState } from "react";
import InputWithMask from "./InputWithMask";

export function PhoneField() {
  const [phone, setPhone] = useState("");
  return (
    <InputWithMask
      label="Phone number"
      mask="(___) ___-____"
      value={phone}
      onInput={(e) => setPhone(e.currentTarget.value)}
    />
  );
}
```

## ARIA

- `aria-label` on the `<input>` is the accessible name
- The mask `<span>` is decorative (`aria-hidden="true"`)
- `data-mask` attribute on the root exposes the mask string for consumer styling

## References

- [USWDS Input mask](https://designsystem.digital.gov/components/input-mask/)
