# BarChart

A categorical visualization with bars running horizontally, used to compare a measured value across a set of named categories. Horizontal orientation works particularly well when category labels are long or numerous, since each label sits on its own row and stays legible without rotation.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

The component is a headless wrapper around an inline `<svg>`: it renders a `<figure>` holding a `<div class="bar-chart-graphic" role="img" aria-label>` containing the bars, names the graphic with `aria-label` (from `label`), and renders an optional `dataTable` beside the graphic. The data table is the canonical accessible alternative — screen readers and exports both benefit from a real `<table>` rendering of the same numbers, and Lily™ encourages always providing it.

For the same comparison with vertical bars (better for short labels and time-ordered categories) use `ColumnChart`. For trends over continuous data use `LineChart` or `AreaChart`. For tiny inline summaries use `Sparkline`.

## Implementation Notes

- Renders a `<figure>` holding a `<div class="bar-chart-graphic" role="img" aria-label>` containing an inline `<svg>` rendering of horizontal bars
- The consumer draws the chart as an inline `<svg>` passed as children; the component handles no data, scales or colours
- Bars run horizontally; values are read along the x-axis
- An optional accessible data table is rendered via the `dataTable` slot
- Spreads `restProps` onto the root `<figure>`

## Props

| Prop           | Type              | Default | Description                                                                      |
| -------------- | ----------------- | ------- | -------------------------------------------------------------------------------- |
| `label`        | string (required) | —       | Accessible name                                                                  |
| `children`     | slot (required)   | —       | The consumer-drawn inline `<svg>`; the component draws nothing and takes no data |
| `dataTable`    | slot              | —       | Optional fallback `<table>`                                                      |
| `...restProps` | HTML attributes   | —       | Spread onto the root `<figure>`                                                  |

## Usage

```svelte
<BarChart label="Top services by usage">
  <svg viewBox="0 0 300 100">…</svg>
  {#snippet dataTable()}
    <table>…</table>
  {/snippet}
</BarChart>
```

## Keyboard Interactions

- No keyboard interactions on the rendered bars
- Data table (when rendered) follows native table keyboard behaviour

## ARIA

- `role="img"` exposes the chart as a single image
- `aria-label` and `aria-describedby` provide the accessible name and description

## When to Use

- Comparing many categorical values where category labels are long (horizontal bars give labels more room)
- Ranking lists

## When Not to Use

- Use `ColumnChart` (vertical bars) when category labels are short and you have many time-series-like categories
- Use `LineChart` for continuous data

## Headless

This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.

## Styles

The component renders with `.bar-chart` as the root class. No default styles are included.

## Data table alternative (added 2026-10-05)

The graphic is wrapped in `<div class="bar-chart-graphic" role="img" aria-label>`; `role="img"` is **not** on the `<figure>` any more. The optional `dataTable` (a snippet in Svelte, a prop in React, a named slot in Vue, a projected `[dataTable]` element in Angular, a `DataTable` render fragment in Blazor, `params.dataTable` in Nunjucks, a `slot="data-table"` child in Web Components) renders the accessible table in `<div class="bar-chart-data-table">`, a **sibling** of the graphic and never inside it: `role="img"` makes its descendants presentational, so a table inside would be invisible to assistive technology. Without a data table the wrapper is not rendered (except Angular, noted above). **Breaking** for consumers that styled or queried `role="img"` on the figure.

## Related components

- `column-chart` — vertical column equivalent
- `line-chart` / `area-chart` — continuous-data alternatives
- `graphic-block` — chart wrapper with title/notes

## Known limitations

None known.

## References

- [MDN figure element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/figure)

---

Lily™ and Lily Design System™ are trademarks.
