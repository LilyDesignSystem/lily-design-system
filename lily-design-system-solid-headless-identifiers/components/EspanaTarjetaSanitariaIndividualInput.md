# EspanaTarjetaSanitariaIndividualInput

A headless input for entering a España Tarjeta Sanitaria Individual (TSI), the unique Spanish national healthcare identifier (CIP-SNS). The format varies by Autonomous Community but typically starts with 4 region digits followed by alphanumeric characters.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label for screen readers via aria-label.
- `value` — string, default "". Bindable input value; supports value + onChange.
- `required` — boolean, default false. Whether the input is required for form submission.
- `disabled` — boolean, default false. Whether the input is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<EspanaTarjetaSanitariaIndividualInput
  label="TSI"
  value={value}
  onChange={setValue}
/>
```

```tsx
<EspanaTarjetaSanitariaIndividualInput
  label="TSI"
  required
/>
```

```tsx
<EspanaTarjetaSanitariaIndividualInput
  label="TSI"
  disabled
/>
```

## Keyboard

- Standard text input keyboard behavior

## Accessibility

- aria-label provides the accessible name for screen readers
- autocomplete="off" protects sensitive health identifiers
- required and disabled states are conveyed to assistive technology

## Internationalization

- The label prop externalizes user-facing text for translation
- No hardcoded strings in the component

## References

- Ministerio de Sanidad: https://www.sanidad.gob.es/
