# CeskoRodneCisloInput

A headless input for entering Czech Republic's Rodné číslo (RČ). Format: nine or ten digits in the format YYXXDD/SSSC where XX=MM for males and MM+50 for females; the ten-digit form ends in a check digit and is usually divisible by 11.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `value` — string, default "". Bindable input value; supports value + onChange.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<CeskoRodneCisloInput
  label="Czech Personal Number"
  value={value}
  onChange={setValue}
/>
```

## Accessibility

- aria-label provides the accessible name for screen readers
- autoComplete="off" protects sensitive identifiers
- required and disabled states are conveyed to assistive technology

## References

- https://en.wikipedia.org/wiki/National_identification_number#Czech_Republic
