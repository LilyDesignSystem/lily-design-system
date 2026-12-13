# ColumnChart

A headless wrapper for a vertical column chart visualization for displaying data. Renders a `<figure>` holding a role="img" graphic wrapper around the consumer-supplied inline `<svg>`. No drawing happens here.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name of the chart image.
- `children` — JSX.Element, required. The inline `<svg>` (and any extra markup).
- `dataTable` — JSX.Element, optional. The accessible table alternative, rendered in `<div class="column-chart-data-table">`, a SIBLING of the role="img" graphic wrapper: role="img" makes descendants presentational, so a table inside it would be invisible to assistive technology.
- `...restProps` — additional HTML attributes spread onto the `<figure>`
- Markup: `<figure class="column-chart">``<div class="column-chart-graphic" role="img" aria-label>`…svg…`</div>`[`<div class="column-chart-data-table">`…`</div>`]`</figure>`

## Keyboard

- None on the graphic; the data table follows native table behaviour.
