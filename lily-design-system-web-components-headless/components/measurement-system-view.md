# MeasurementSystemView

A read-only `<span>` display of a measurement system name (e.g. "metric", "imperial", "SI"). Companion: measurement-system-input.

- Element: `<lily-measurement-system-view>`

## Usage

From the Storybook story, `components/measurement-system-view.stories.ts`.

```html
<lily-measurement-system-view
  value="SI"
  label="International System of Units"
></lily-measurement-system-view>
```

## Attributes

- `value` — REQUIRED. The measurement system name to display, as text content.
- A visible caption names the value, or label renders as hidden text; a plain span cannot take aria-label. (e.g. labeling "SI" as "International System of Units").
- `...rest` — spread onto the `<span>`.

DEVIATION FROM ONE READING OF THE CANONICAL CONTRACT (flagged, not hidden): this component's own AGENTS.md Metadata says "HTML tag: `<div>`", but its own Implementation Notes ("Renders as a `<span>` element") and the static html-headless port (`<span class="measurement-system-view">`) both use `<span>`. Followed here per this batch's instruction to cross-check html-headless when a component's own AGENTS.md is internally inconsistent.

## References

- `components/measurement-system-view/index.md` (canonical contract)
