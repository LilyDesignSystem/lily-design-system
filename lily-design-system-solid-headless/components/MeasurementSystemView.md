# MeasurementSystemView

A headless display component that shows a measurement system name in a `<span>` element. A measurement system is a collection of units and rules for measuring physical quantities, such as "metric", "imperial", or "SI". This is a read-only display component, part of the Input/View pattern for measurement data.

## Props

- `class` — string, optional. CSS class name.
- `value` — string, required. The measurement system name to display.
- `label` — string, optional. Accessible name via aria-label for additional context.
- `...restProps` — additional HTML attributes spread onto the `<span>`.

## Usage

```tsx
<MeasurementSystemView value="metric" />
```

```tsx
<MeasurementSystemView
  value="SI"
  label="International System of Units"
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
