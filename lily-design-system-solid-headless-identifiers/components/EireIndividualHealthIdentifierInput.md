# EireIndividualHealthIdentifierInput

A headless input for entering an Eire Individual Health Identifier (IHI), a 10-digit clinical identifier used by the HSE to safely match patients with their medical records across different hospitals and GPs.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `value` — string, default "". Bindable input value; supports value + onChange.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<EireIndividualHealthIdentifierInput
  label="IHI"
  value={value}
  onChange={setValue}
/>
```

```tsx
<EireIndividualHealthIdentifierInput
  label="IHI"
  required
/>
```

```tsx
<EireIndividualHealthIdentifierInput
  label="IHI"
  disabled
/>
```

## Keyboard

- Standard text input keyboard behavior

## Accessibility

- aria-label provides the accessible name for screen readers
- inputMode="numeric" hints mobile devices to show numeric keyboard
- pattern="[0-9]{10}" validates 10-digit format
- autoComplete="off" protects sensitive health identifiers
- required and disabled states are conveyed to assistive technology

## Internationalization

- The label prop externalizes user-facing text for translation
- No hardcoded strings in the component

## References

- HSE: https://www.hse.ie/
