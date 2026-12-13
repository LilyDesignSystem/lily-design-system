# GaugeChart

A headless wrapper for a dial chart showing one value within a range, with optional thresholds. Renders a `<figure>` holding a role="img" graphic wrapper around the consumer-supplied inline `<svg>`. No drawing happens here (headless).

- Element: `<lily-gauge-chart>`

## Usage

From the Storybook story, `components/gauge-chart.stories.ts`.

```html
<lily-gauge-chart label="GaugeChart"
  ><svg
    viewBox="0 0 10 10"
    width="120"
    height="120"
  >
    <circle
      cx="5"
      cy="5"
      r="4"
    ></circle></svg
></lily-gauge-chart>
```

## Attributes

- `label` — REQUIRED. Accessible name of the image wrapper, via aria-label.
- Other attributes (id, data-_, aria-_) are passed through to the `<figure>`.

## Data table alternative

a child marked slot="data-table" is the accessible table alternative. It is moved into `<div class="gauge-chart-data-table">`, a SIBLING of the image wrapper — never inside it: role="img" makes descendants presentational, so a table inside would be invisible to assistive technology. The wrapper exists only when such a child is present.

Deviation from bar-chart.ts: bar-chart draws its own bars from a `categories` attribute; this chart (like the Svelte canonical) draws nothing — the consumer's svg children are moved into the graphic wrapper.

## References

- `components/gauge-chart/index.md` (canonical contract)
