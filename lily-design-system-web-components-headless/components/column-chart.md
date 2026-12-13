# ColumnChart

A `<figure>` holding a role="img" graphic wrapper containing an inline vertical-column `<svg>`, plus an optional accessible data-table fallback. Structural sibling of BarChart, but columns run vertically (value read along the y-axis).

- Element: `<lily-column-chart>`

## Usage

From the Storybook story, `components/column-chart.stories.ts`.

```html
<lily-column-chart
  label="Sales by day"
  categories='[{"label":"Mon","value":4},{"label":"Tue","value":9},{"label":"Wed","value":6}]'
></lily-column-chart>
```

## Attributes

- `label` — accessible name of the image wrapper, via aria-label.
- `description` — optional extended description, via aria-describedby (rendered as a `<figcaption>`; this package ships no CSS, so "visually hidden" is the consumer's rule to apply to `.column-chart-description`).
- `categories` — JSON-encoded array of { label, value }. Also settable as a real `categories` property for programmatic use.

A `dataTable` slot (a light-DOM child marked `slot="data-table"`) is placed in `<div class="column-chart-data-table">`, a SIBLING of the image wrapper (never inside it: role="img" makes descendants presentational), for consumers who want a real fallback `<table>`.

## References

- `components/column-chart/index.md` (canonical contract)
