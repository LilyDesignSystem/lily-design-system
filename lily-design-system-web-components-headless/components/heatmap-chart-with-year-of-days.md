# HeatmapChartWithYearOfDays

A headless wrapper for a grid chart where cell colour encodes the value at each row and column. Renders a `<figure>` holding a role="img" graphic wrapper around the consumer-supplied inline `<svg>`. No drawing happens here (headless).

- Element: `<lily-heatmap-chart-with-year-of-days>`

## Usage

From the Storybook story, `components/heatmap-chart-with-year-of-days.stories.ts`.

```html
<lily-heatmap-chart-with-year-of-days
  label="HeatmapChartWithYearOfDays"
  year="2026"
  week-start="0"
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
></lily-heatmap-chart-with-year-of-days>
```

## Attributes

- `label` — REQUIRED. Accessible name of the image wrapper, via aria-label.
- `year` — REQUIRED. The calendar year shown; reflected as data-year.
- `week-start` — REQUIRED. First weekday row, 0 = Sunday … 6 = Saturday; reflected as data-week-start. No default (locale-dependent).
- Other attributes (id, data-_, aria-_) are passed through to the `<figure>`.

## Data table alternative

a child marked slot="data-table" is the accessible table alternative. It is moved into `<div class="heatmap-chart-with-year-of-days-data-table">`, a SIBLING of the image wrapper — never inside it: role="img" makes descendants presentational, so a table inside would be invisible to assistive technology. The wrapper exists only when such a child is present.

Deviation from bar-chart.ts: bar-chart draws its own bars from a `categories` attribute; this chart (like the Svelte canonical) draws nothing — the consumer's svg children are moved into the graphic wrapper.

## References

- `components/heatmap-chart-with-year-of-days/index.md` (canonical contract)
