# ComposedChart

A headless wrapper for a chart that combines several chart types, such as bars and a line, on shared axes. Renders a `<figure>` holding a role="img" graphic wrapper around the consumer-supplied inline `<svg>`. No drawing happens here.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name of the chart image.
- `children` — JSX.Element, required. The inline `<svg>` (and any extra markup).
- `dataTable` — JSX.Element, optional. The accessible table alternative, rendered in `<div class="composed-chart-data-table">`, a SIBLING of the role="img" graphic wrapper: role="img" makes descendants presentational, so a table inside it would be invisible to assistive technology.
- `...restProps` — additional HTML attributes spread onto the `<figure>`
- Markup: `<figure class="composed-chart">``<div class="composed-chart-graphic" role="img" aria-label>`…svg…`</div>`[`<div class="composed-chart-data-table">`…`</div>`]`</figure>`

## Keyboard

- None on the graphic; the data table follows native table behaviour.
