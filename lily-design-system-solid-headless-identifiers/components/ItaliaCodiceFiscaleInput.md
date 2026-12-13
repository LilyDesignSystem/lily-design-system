# ItaliaCodiceFiscaleInput

A headless input for entering Italy's Codice fiscale (CF). Format: 16 alphanumeric characters: 3 from the surname, 3 from the given name, 5 encoding date of birth and sex, 4 encoding place of birth, and 1 check character.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `value` — string, default "". Bindable input value; supports value + onChange.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<ItaliaCodiceFiscaleInput
  label="Italian Fiscal Code"
  value={value}
  onChange={setValue}
/>
```

## Accessibility

- aria-label provides the accessible name for screen readers
- autoComplete="off" protects sensitive identifiers
- required and disabled states are conveyed to assistive technology

## References

- https://en.wikipedia.org/wiki/Italian_fiscal_code
