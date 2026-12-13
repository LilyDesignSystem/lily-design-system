# MeasurementSystemInput

A headless text input for entering a measurement system name, such as "metric", "imperial", or "SI". A measurement system is a collection of units and rules for measuring physical quantities. The component renders an `<input type="text">` with aria-label for accessible naming and a bindable value for reactive form integration.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the input via aria-label.
- `value` — string, default "". Bindable measurement system name via controlled.
- `required` — boolean, default false. Whether the field is required.
- `disabled` — boolean, default false. Whether the field is disabled.
- `...restProps` — additional HTML attributes spread onto the `<input>`.

## Usage

```tsx
<MeasurementSystemInput
  label="Measurement system"
  value={value}
  onChange={setValue}
/>
```

```tsx
<MeasurementSystemInput
  label="System"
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
