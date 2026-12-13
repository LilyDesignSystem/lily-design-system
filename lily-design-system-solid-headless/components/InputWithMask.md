# InputWithMask

A text input that displays a format mask placeholder (such as "(_**) _**-****" for a phone number) which the user fills in. The mask is rendered as a decorative `<span aria-hidden>` next to the input so it can be visually overlaid by consumer CSS. Accessibility relies on the input's required aria-label; the mask is not part of the accessible name.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `label` — string, REQUIRED. aria-label for the input.
- `mask` — string, REQUIRED. Format mask (e.g., "(_**) _**-****").
- `value` — string, default "". Input value.
- `placeholder` — string, optional. HTML placeholder.
- `disabled` — boolean, default false.
- `onInput` — (event: Event) => void, optional.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<InputWithMask
  label="Phone number"
  mask="(___) ___-____"
  value={phone}
  onInput={(e) => setPhone((e.target as HTMLInputElement).value)}
/>
```

## Accessibility

- aria-label on the `<input>` is the accessible name (REQUIRED)
- The mask span is decorative (aria-hidden="true")
- The mask is also exposed as a data-mask attribute on the root for consumer styling/JS

## Internationalization

- label is consumer-supplied for localized accessible names
- mask string itself is consumer-supplied (varies by locale)

## References

- USWDS Input mask: https://designsystem.digital.gov/components/input-mask/
