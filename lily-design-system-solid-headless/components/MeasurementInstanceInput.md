# MeasurementInstanceInput

A headless text input for entering a specific measurement instance value, such as "72 kg", "98.6 F", or "120/80 mmHg". A measurement instance is an individual recorded measurement combining a numeric value with its unit. The component renders an `<input type="text">` with aria-label for accessible naming and a bindable value for reactive form integration.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the input via aria-label.
- `value` — string, default "". Bindable measurement instance value via controlled.
- `required` — boolean, default false. Whether the field is required.
- `disabled` — boolean, default false. Whether the field is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<MeasurementInstanceInput
  label="Weight"
  value={value}
  onChange={setValue}
/>
```

```tsx
<MeasurementInstanceInput
  label="Temperature"
  value={value}
  onChange={setValue}
  required
/>
```

## Keyboard

- Native `<input type="text">` keyboard behavior (typing, selection, clipboard-copy-button).

## Accessibility

- aria-label provides the accessible name from the label prop
- Supports required and disabled HTML states

## Internationalization

- The label prop accepts any translated string
- No hardcoded user-facing strings

## References

- HTML input element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/text
