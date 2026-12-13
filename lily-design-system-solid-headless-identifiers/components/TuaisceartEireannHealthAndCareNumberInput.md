# TuaisceartEireannHealthAndCareNumberInput

A headless input for entering a Tuaisceart Eireann Health and Care (H&C) Number, a 10-digit identifier displayed as XXX XXX XXXX, used by HSC Tuaisceart Eireann to uniquely identify patients.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `value` — string, default "". Bindable input value; supports value + onChange.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<TuaisceartEireannHealthAndCareNumberInput
  label="H&C Number"
  value={value}
  onChange={setValue}
/>
```

```tsx
<TuaisceartEireannHealthAndCareNumberInput
  label="H&C Number"
  required
/>
```

```tsx
<TuaisceartEireannHealthAndCareNumberInput
  label="H&C Number"
  disabled
/>
```

## Keyboard

- Standard text input keyboard behavior

## Accessibility

- aria-label provides the accessible name for screen readers
- inputMode="numeric" hints mobile devices to show numeric keyboard
- pattern="[0-9]{3} [0-9]{3} [0-9]{4}" validates 3-3-4 digit format
- autoComplete="off" protects sensitive health identifiers
- required and disabled states are conveyed to assistive technology

## Internationalization

- The label prop externalizes user-facing text for translation
- No hardcoded strings in the component

## References

- HSC NI: https://online.hscni.net/
