# SankeyChart

A headless wrapper for a flow chart where link width encodes the quantity moving between nodes. Renders a `<figure>` holding a role="img" graphic wrapper around the consumer-supplied inline `<svg>`. No drawing happens here.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the chart.
- `children` — JSX.Element, required. The inline `<svg>` (and any extra markup).
- `...restProps` — additional HTML attributes spread onto the `<figure>`

## Keyboard

- None — the chart is a single image to assistive technology.

## Accessibility

- role="img" exposes the chart as one image; aria-label names it
- aria-describedby (via restProps) should reference a text description or a real `<table>` carrying the same data
- dataTable — optional. The accessible table alternative, rendered in a `<div class="sankey-chart-data-table">` that is a SIBLING of the role="img" graphic wrapper: role="img" makes descendants presentational, so a table inside it would be invisible to assistive technology. Markup: `<figure class="sankey-chart">``<div class="sankey-chart-graphic" role="img" aria-label>`…svg…`</div>`[`<div class="sankey-chart-data-table">`…`</div>`]`</figure>`
