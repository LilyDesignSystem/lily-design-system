# MeasurementUnitInput

A native `<input type="text">` for a measurement unit (e.g. "kg", "lb", "cm", "inch"). Companion: measurement-unit-view.

- Element: `<lily-measurement-unit-input>`

## Usage

From the Storybook story, `components/measurement-unit-input.stories.ts`.

```html
<lily-measurement-unit-input
  label="Unit"
  value="kg"
></lily-measurement-unit-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>`.

## References

- `components/measurement-unit-input/index.md` (canonical contract)
