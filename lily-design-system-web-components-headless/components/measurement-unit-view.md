# MeasurementUnitView

A headless read-only display of a measurement unit (e.g. "kg", "lb", "cm", "inch") in a native `<span>`. Part of the Input/View pattern — pairs with MeasurementUnitInput.

- Element: `<lily-measurement-unit-view>`

## Usage

From the Storybook story, `components/measurement-unit-view.stories.ts`.

```html
<lily-measurement-unit-view
  value="kg"
  label="Weight in kilograms"
></lily-measurement-unit-view>
```

## Attributes

- `value` — REQUIRED. The measurement unit to display, as text content.
- A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label.
- `...rest` — spread onto the `<span>`.

## References

- `components/measurement-unit-view/index.md` (canonical contract)
