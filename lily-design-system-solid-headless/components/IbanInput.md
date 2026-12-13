# IbanInput

A headless input for entering an International Bank Account Number (IBAN). Format: Up to 34 letters and digits: a two-letter country code, two check digits, then the national account number.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `value` — string, default "". Bindable input value; supports value + onChange.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<IbanInput
  label="IBAN"
  value={value}
  onChange={setValue}
/>
```

## Accessibility

- aria-label provides the accessible name for screen readers
- autoComplete="off" protects sensitive account numbers
- required and disabled states are conveyed to assistive technology

## References

- https://en.wikipedia.org/wiki/International_Bank_Account_Number
