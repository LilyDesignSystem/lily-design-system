# MeasurementInstanceView

A read-only `<span>` display of a specific measured value (e.g. "72 kg", "98.6 F", "120/80 mmHg"). Companion: measurement-instance-input.

- Element: `<lily-measurement-instance-view>`

## Usage

From the Storybook story, `components/measurement-instance-view.stories.ts`.

```html
<lily-measurement-instance-view
  value="72 kg"
  label="Patient weight"
></lily-measurement-instance-view>
```

## Attributes

- `value` — REQUIRED. The measurement value to display, as text content.
- A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label. (e.g. labeling "72 kg" as "Patient weight").
- `...rest` — spread onto the `<span>`.

DEVIATION FROM ONE READING OF THE CANONICAL CONTRACT (flagged, not hidden): this component's own AGENTS.md Metadata says "HTML tag: `<div>`", but its own Implementation Notes ("Renders as a `<span>` element") and the static html-headless port (`<span class="measurement-instance-view">`) both use `<span>`. Followed here per this batch's instruction to cross-check html-headless when a component's own AGENTS.md is internally inconsistent.

## References

- `components/measurement-instance-view/index.md` (canonical contract)
