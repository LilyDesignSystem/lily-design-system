# MeasurementInstanceInput

A native `<input type="text">` for a specific measured value (e.g. "72 kg", "98.6 F"). Companion: measurement-instance-view.

- Element: `<lily-measurement-instance-input>`

## Usage

From the Storybook story, `components/measurement-instance-input.stories.ts`.

```html
<lily-measurement-instance-input
  label="Weight"
  value="72 kg"
></lily-measurement-instance-input>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label.
- `value` — initial value; also a live `value` property.
- `required`, `disabled` — presence-based booleans.
- `...rest` — spread onto the `<input>`.

## References

- `components/measurement-instance-input/index.md` (canonical contract)
