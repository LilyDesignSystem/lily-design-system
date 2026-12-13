# AreaChart

A `<figure>` holding a role="img" graphic wrapper containing an inline `<svg>` filled-area rendering of one or more data series, plus an optional accessible data-table fallback. Structural sibling of BarChart, adapted for continuous `{ x, y }` series data instead of discrete categories.

- Element: `<lily-area-chart>`

## Usage

From the Storybook story, `components/area-chart.stories.ts`.

```html
<lily-area-chart
  label="Visitors over time"
  series='[{"name":"Visitors","points":[{"x":0,"y":1},{"x":1,"y":3},{"x":2,"y":2},{"x":3,"y":4}]}]'
></lily-area-chart>
```

## Attributes

- `label` — accessible name of the image wrapper, via aria-label.
- `description` — optional extended description, via aria-describedby (rendered as a `<figcaption>`; this package ships no CSS, so "visually hidden" is the consumer's rule to apply to `.area-chart-description`).
- `series` — JSON-encoded array of { name, points: { x, y }[] }. Also settable as a real `series` property for programmatic use.

A `dataTable` slot (a light-DOM child marked `slot="data-table"`) is placed in `<div class="area-chart-data-table">`, a SIBLING of the image wrapper (never inside it: role="img" makes descendants presentational), for consumers who want a real fallback `<table>`.

## References

- `components/area-chart/index.md` (canonical contract)
