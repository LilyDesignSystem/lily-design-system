# CeskoCestovniPasInput

A headless input for entering Czech Republic's Cestovní pas. Format: usually 8 digits, sometimes longer, issued by the Ministry of the Interior.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `value` — string, default "". Bindable input value; supports value + onChange.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<CeskoCestovniPasInput
  label="Czech Passport"
  value={value}
  onChange={setValue}
/>
```

## Accessibility

- aria-label provides the accessible name for screen readers
- autoComplete="off" protects sensitive identifiers
- required and disabled states are conveyed to assistive technology

## References

- https://en.wikipedia.org/wiki/Czech_passport
