# EspanaCodigoDeIdentificacionFiscalInput

A headless input for entering Spain's Código de Identificación Fiscal (CIF). Format: 9 characters: 8 numbers and a control letter (the letters I, Ñ, O, and U are not used).

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `value` — string, default "". Bindable input value; supports value + onChange.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<EspanaCodigoDeIdentificacionFiscalInput
  label="Tax Identification Code"
  value={value}
  onChange={setValue}
/>
```

## Accessibility

- aria-label provides the accessible name for screen readers
- autoComplete="off" protects sensitive identifiers
- required and disabled states are conveyed to assistive technology

## References

- https://en.wikipedia.org/wiki/VAT_identification_number#Spain
