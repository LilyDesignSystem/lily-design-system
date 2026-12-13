# QazaqstanZhekeSaikestendiruNomiriInput

A headless input for entering Kazakhstan's Individual Identification Number (IIN). Format: Twelve digits: the date of birth as YYMMDD, a digit for century and sex, a four-digit serial and a check digit. The check digit is the sum of the first eleven digits times the weights 1 to 11, modulo 11; if that is 10, repeat with the weights 3, 4, 5, 6, 7, 8, 9, 10, 11, 1, 2, and if it is 10 again the number is not issued.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `value` — string, default "". Bindable input value; supports value + onChange.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<QazaqstanZhekeSaikestendiruNomiriInput
  label="Individual Identification Number (IIN)"
  value={value}
  onChange={setValue}
/>
```

## Accessibility

- aria-label provides the accessible name for screen readers
- autoComplete="off" protects sensitive identifiers
- required and disabled states are conveyed to assistive technology

## References

- https://www.oecd.org/tax/automatic-exchange/crs-implementation-and-assistance/tax-identification-numbers/Kazakhstan-TIN.pdf
