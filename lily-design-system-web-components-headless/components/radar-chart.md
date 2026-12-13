# RadarChart

A headless wrapper for a multi-axis chart plotting several values as a polygon around a centre. Renders a `<figure>` holding a role="img" graphic wrapper around the consumer-supplied inline `<svg>`. No drawing happens here (headless).

- Element: `<lily-radar-chart>`

## Usage

From the Storybook story, `components/radar-chart.stories.ts`.

```html
<lily-radar-chart label="RadarChart"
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
></lily-radar-chart>
```

## Attributes

- `label` — REQUIRED. Accessible name of the image wrapper, via aria-label.
- Other attributes (id, data-_, aria-_) are passed through to the `<figure>`.

## Data table alternative

a child marked slot="data-table" is the accessible table alternative. It is moved into `<div class="radar-chart-data-table">`, a SIBLING of the image wrapper — never inside it: role="img" makes descendants presentational, so a table inside would be invisible to assistive technology. The wrapper exists only when such a child is present.

Deviation from bar-chart.ts: bar-chart draws its own bars from a `categories` attribute; this chart (like the Svelte canonical) draws nothing — the consumer's svg children are moved into the graphic wrapper.

## References

- `components/radar-chart/index.md` (canonical contract)
