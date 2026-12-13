# MeasurementUnitView

A headless display component that shows a measurement unit in a `<span>` element. A measurement unit is a standard quantity used to express a physical measurement, such as "kg", "lb", "cm", or "inch". This is a read-only display component, part of the Input/View pattern for measurement data.

## Props

- `class` — string, optional. CSS class name.
- `value` — string, required. The measurement unit to display.
- `label` — string, optional. Accessible name via aria-label for additional context.
- `...restProps` — additional HTML attributes spread onto the `<span>`.

## Usage

```tsx
<MeasurementUnitView value="kg" />
```

```tsx
<MeasurementUnitView
  value="lb"
  label="Pounds"
/>
```

## Keyboard

- None — this is a display-only component with no interactive behavior.

## Accessibility

- A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label.
- Text content is inherently accessible to screen readers

## Internationalization

- All text comes through the value and label props
- No hardcoded user-facing strings

## References

- HTML span element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/span
