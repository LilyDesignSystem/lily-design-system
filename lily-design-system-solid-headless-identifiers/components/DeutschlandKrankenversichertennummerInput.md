# DeutschlandKrankenversichertennummerInput

A headless input for entering Germany's Krankenversichertennummer (KVNR). Format: a random capital letter followed by eight random digits and a Luhn check digit.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `value` — string, default "". Bindable input value; supports value + onChange.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<DeutschlandKrankenversichertennummerInput
  label="Health Insurance Number"
  value={value}
  onChange={setValue}
/>
```

## Accessibility

- aria-label provides the accessible name for screen readers
- autoComplete="off" protects sensitive identifiers
- required and disabled states are conveyed to assistive technology

## References

- https://de.wikipedia.org/wiki/Krankenversichertennummer
