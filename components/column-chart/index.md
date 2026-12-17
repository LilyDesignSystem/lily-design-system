# ColumnChart

A categorical visualization with bars running vertically, used to compare a measured value across a set of named categories. Vertical orientation reads naturally for time-ordered categories (months, quarters, releases) and works well when category labels are short.

**Status:** beta — implemented and unit-tested in all seven frameworks with an axe-clean demo page; not yet exercised in composed flows.

The component is a headless wrapper around an inline `<svg>`: it renders a `<figure>` holding a `<div class="column-chart-graphic" role="img" aria-label>` containing the columns, names the graphic with `aria-label` (from `label`), and renders an optional `dataTable` beside the graphic. The data table is the canonical accessible alternative — screen readers and exports both benefit from a real `<table>` rendering of the same numbers, and Lily™ encourages always providing it.

For the same comparison with horizontal bars (better for long labels) use `BarChart`. For trends over continuous data use `LineChart` or `AreaChart`. For tiny inline summaries use `Sparkline`.

## Implementation Notes

- Renders a `<figure>` holding a `<div class="column-chart-graphic" role="img" aria-label>` containing an inline `<svg>` rendering of vertical columns
- The consumer draws the chart as an inline `<svg>` passed as children; the component handles no data, scales or colours
- Columns run vertically; values are read along the y-axis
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
<ColumnChart label="Monthly revenue">
  <svg viewBox="0 0 300 100">…</svg>
  {#snippet dataTable()}
    <table>…</table>
  {/snippet}
</ColumnChart>
```

## Keyboard Interactions

- No keyboard interactions on the rendered columns
- Data table (when rendered) follows native table keyboard behaviour

## ARIA

- `role="img"` exposes the chart as a single image
- `aria-label` and `aria-describedby` provide the accessible name and description

## When to Use

- Comparing categorical values where the categories have short labels (months, quarters)
- Time series at low resolution

## When Not to Use

- Use `BarChart` (horizontal) when category labels are long
- Use `LineChart` or `AreaChart` for high-resolution time series

## Headless

This headless component renders semantic HTML with appropriate ARIA wiring. The consumer provides all visual styling — no CSS, animations, or layout assumptions are baked in.

## Styles

The component renders with `.column-chart` as the root class. No default styles are included.

## Data table alternative (added 2026-10-05)

The graphic is wrapped in `<div class="column-chart-graphic" role="img" aria-label>`; `role="img"` is **not** on the `<figure>` any more. The optional `dataTable` (a snippet in Svelte, a prop in React, a named slot in Vue, a projected `[dataTable]` element in Angular, a `DataTable` render fragment in Blazor, `params.dataTable` in Nunjucks, a `slot="data-table"` child in Web Components) renders the accessible table in `<div class="column-chart-data-table">`, a **sibling** of the graphic and never inside it: `role="img"` makes its descendants presentational, so a table inside would be invisible to assistive technology. Without a data table the wrapper is not rendered (except Angular, noted above). **Breaking** for consumers that styled or queried `role="img"` on the figure.

## Related components

- `bar-chart` — horizontal bar equivalent
- `line-chart` / `area-chart` — continuous-data alternatives
- `graphic-block` — chart wrapper with title/notes

## Known limitations

None known.

## References

- [MDN figure element](https://developer.mozilla.org/en-US/docs/Web/HTML/Element/figure)

---

Lily™ and Lily Design System™ are trademarks.
