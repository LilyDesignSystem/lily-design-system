# DanmarkPersonnummerInput

A headless input for entering Denmark's Personnummer (CPR-nummer) (CPR). Format: 10 digits in the format DDMMYYXXXX where the first 6 are the date of birth (DDMMYY).

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `value` — string, default "". Bindable input value; supports value + onChange.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<DanmarkPersonnummerInput
  label="Personal Identity Code"
  value={value}
  onChange={setValue}
/>
```

## Accessibility

- aria-label provides the accessible name for screen readers
- autoComplete="off" protects sensitive identifiers
- required and disabled states are conveyed to assistive technology

## References

- https://en.wikipedia.org/wiki/Personal_identification_number_(Denmark)
