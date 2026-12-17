# AreaChart

A continuous-data visualization where the area below a line is filled, emphasising the magnitude of values over time rather than just the shape of the trend. Use it when the cumulative size of the value matters — page views, revenue, energy consumption — particularly when comparing two or three stacked or overlaid series.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

The component is a headless wrapper around an inline `<svg>`: it renders a `<figure>` holding a `<div class="area-chart-graphic" role="img" aria-label>` with the chart inside, names the graphic with `aria-label` (from `label`), and renders an optional `dataTable` beside the graphic. The data table is the canonical accessible alternative — screen readers, users on text-only browsers, and exports all benefit from a real `<table>` rendering of the same numbers, and Lily™ encourages always providing it.

For trends without magnitude emphasis use `LineChart`; for categorical comparisons use `BarChart` or `ColumnChart`; for tiny inline trend marks use `Sparkline`.

## Implementation Notes

- Renders a `<figure>` holding a `<div class="area-chart-graphic" role="img" aria-label>` around the consumer's inline `<svg>` of the area chart
- The graphic has an accessible name from the `label` prop; a longer description is the consumer's own text, referenced with `aria-describedby`
- The consumer draws the chart as an inline `<svg>` passed as children; the component handles no data, scales or colours
- A textual data table can be rendered inside the same figure via the `dataTable` slot for screen readers and as a fallback when SVG is not available
- Spreads `restProps` onto the root `<figure>`

## Props

| Prop           | Type              | Default | Description                                                                      |
| -------------- | ----------------- | ------- | -------------------------------------------------------------------------------- |
| `label`        | string (required) | —       | Accessible name for the chart                                                    |
| `children`     | slot (required)   | —       | The consumer-drawn inline `<svg>`; the component draws nothing and takes no data |
| `dataTable`    | slot              | —       | Optional fallback `<table>` summarising the data                                 |
| `...restProps` | HTML attributes   | —       | Spread onto the root `<figure>`                                                  |

## Usage

```svelte
<AreaChart label="Daily visits, last 30 days">
  <svg viewBox="0 0 300 100">…</svg>
  {#snippet dataTable()}
    <table>…</table>
  {/snippet}
</AreaChart>
```

## Keyboard Interactions

- No keyboard interactions on the rendered area itself
- If a data table is rendered, it follows native table keyboard behaviour

## ARIA

- `role="img"` exposes the chart as a single image
- `aria-label` (from `label`) names the chart
- `aria-describedby` references the chart caption / data table

## When to Use

- Showing trends over time where the magnitude of the area emphasises the size of the value
- Comparing two or three series with stacked or overlaid areas

## When Not to Use

- Use `LineChart` when only the trend (not magnitude) matters
- Use `BarChart` or `ColumnChart` for discrete categorical data
- Use `Sparkline` for tiny inline trend indicators

## Headless

This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.

## Styles

The component renders with `.area-chart` as the root class. No default styles are included.

## Data table alternative (added 2026-10-05)

The graphic is wrapped in `<div class="area-chart-graphic" role="img" aria-label>`; `role="img"` is **not** on the `<figure>` any more. The optional `dataTable` (a snippet in Svelte, a prop in React, a named slot in Vue, a projected `[dataTable]` element in Angular, a `DataTable` render fragment in Blazor, `params.dataTable` in Nunjucks, a `slot="data-table"` child in Web Components) renders the accessible table in `<div class="area-chart-data-table">`, a **sibling** of the graphic and never inside it: `role="img"` makes its descendants presentational, so a table inside would be invisible to assistive technology. Without a data table the wrapper is not rendered (except Angular, noted above). **Breaking** for consumers that styled or queried `role="img"` on the figure.

## Related components

- `line-chart` — line chart for trend without area emphasis
- `bar-chart` / `column-chart` — categorical comparisons
- `scatter-chart` — relationship between two variables
- `graphic-block` — chart wrapper with title/notes
- `sparkline` — tiny inline trend

## Known limitations

None known.

## References

- [MDN figure element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/figure)

---

Lily™ and Lily Design System™ are trademarks.
