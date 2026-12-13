# MeasurementSystemInput

A native `<input type="text">` for a measurement system name (e.g. "metric", "imperial", "SI"). Companion: measurement-system-view.

- Element: `<lily-measurement-system-input>`

## Usage

From the Storybook story, `components/measurement-system-input.stories.ts`.

```html
<lily-measurement-system-input
  label="Measurement system"
  value="metric"
></lily-measurement-system-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>`.

## References

- `components/measurement-system-input/index.md` (canonical contract)
