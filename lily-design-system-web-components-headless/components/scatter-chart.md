# ScatterChart

A `<figure>` holding a role="img" graphic wrapper containing an inline `<svg>` rendering of dots positioned at `(x, y)` coordinates for one or more data series, plus an optional accessible data-table fallback. Structural sibling of BarChart, adapted for continuous `{ x, y }` series data.

- Element: `<lily-scatter-chart>`

## Usage

From the Storybook story, `components/scatter-chart.stories.ts`.

```html
<lily-scatter-chart
  label="Heights vs weights"
  series='[{"name":"Sample","points":[{"x":1,"y":2},{"x":2,"y":4},{"x":3,"y":3},{"x":4,"y":5}]}]'
></lily-scatter-chart>
```

## Attributes

- `label` — accessible name of the image wrapper, via aria-label.
- `description` — optional extended description, via aria-describedby (rendered as a `<figcaption>`; this package ships no CSS, so "visually hidden" is the consumer's rule to apply to `.scatter-chart-description`).
- `series` — JSON-encoded array of { name, points: { x, y }[] }. Also settable as a real `series` property for programmatic use.

A `dataTable` slot (a light-DOM child marked `slot="data-table"`) is placed in `<div class="scatter-chart-data-table">`, a SIBLING of the image wrapper (never inside it: role="img" makes descendants presentational), for consumers who want a real fallback `<table>`.

## References

- `components/scatter-chart/index.md` (canonical contract)
