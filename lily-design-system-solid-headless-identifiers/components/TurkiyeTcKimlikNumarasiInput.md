# TurkiyeTcKimlikNumarasiInput

A headless input for entering Turkey's T.C. Kimlik Numarası. Format: Eleven digits, the first never zero. The tenth digit is the units digit of ((sum of digits 1,3,5,7,9) x 7) plus ((sum of digits 2,4,6,8) x 9); the eleventh digit is the units digit of the sum of the first ten digits. The eleventh digit is always even.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `value` — string, default "". Bindable input value; supports value + onChange.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<TurkiyeTcKimlikNumarasiInput
  label="T.C. Kimlik Numarası"
  value={value}
  onChange={setValue}
/>
```

## Accessibility

- aria-label provides the accessible name for screen readers
- autoComplete="off" protects sensitive identifiers
- required and disabled states are conveyed to assistive technology

## References

- https://en.wikipedia.org/wiki/Turkish_Identification_Number
