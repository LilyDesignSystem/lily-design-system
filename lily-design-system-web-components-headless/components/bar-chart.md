# BarChart

A `<figure>` holding a role="img" graphic wrapper containing an inline horizontal-bar `<svg>`, plus an optional accessible data-table fallback.

- Element: `<lily-bar-chart>`

## Usage

From the Storybook story, `components/bar-chart.stories.ts`.

```html
<lily-bar-chart
  label="Sales by day"
  categories='[{"label":"Mon","value":4},{"label":"Tue","value":9},{"label":"Wed","value":6}]'
></lily-bar-chart>
```

## Attributes

- `label` — accessible name of the image wrapper, via aria-label.
- `description` — optional extended description, via aria-describedby (rendered as a visually-hidden-by-convention `<figcaption>`; this package ships no CSS, so "visually hidden" is the consumer's rule to apply to `.bar-chart-description`).
- `categories` — JSON-encoded array of { label, value }. Also settable as a real `categories` property for programmatic use.

A `dataTable` slot (a light-DOM child marked `slot="data-table"`) is placed in `<div class="bar-chart-data-table">`, a SIBLING of the image wrapper (never inside it: role="img" makes descendants presentational), for consumers who want a real fallback `<table>` — this package renders the bars, not the table, since a real table needs consumer-specific columns.

## References

- `components/bar-chart/index.md` (canonical contract)
