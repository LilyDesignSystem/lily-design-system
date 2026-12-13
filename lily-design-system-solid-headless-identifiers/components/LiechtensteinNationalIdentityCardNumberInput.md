# LiechtensteinNationalIdentityCardNumberInput

A headless input for entering Liechtenstein's Liechtenstein National Identity Card Number. Format: 2 letters followed by 8 digits (e.g. ID022143586); changes with each renewed card.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `value` — string, default "". Bindable input value; supports value + onChange.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<LiechtensteinNationalIdentityCardNumberInput
  label="Liechtenstein National Identity Card Number"
  value={value}
  onChange={setValue}
/>
```

## Accessibility

- aria-label provides the accessible name for screen readers
- autoComplete="off" protects sensitive identifiers
- required and disabled states are conveyed to assistive technology

## References

- https://en.wikipedia.org/wiki/National_identity_card
