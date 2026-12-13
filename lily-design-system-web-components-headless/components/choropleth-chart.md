# ChoroplethChart

A headless wrapper for a map chart that shades regions by the value of a measure. Renders a `<figure>` holding a role="img" graphic wrapper around the consumer-supplied inline `<svg>`. No drawing happens here (headless).

- Element: `<lily-choropleth-chart>`

## Usage

From the Storybook story, `components/choropleth-chart.stories.ts`.

```html
<lily-choropleth-chart label="ChoroplethChart"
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
></lily-choropleth-chart>
```

## Attributes

- `label` — optional. Accessible name of the image wrapper, via aria-label.
- Other attributes (id, data-_, aria-_) are passed through to the `<figure>`.

## Data table alternative

a child marked slot="data-table" is the accessible table alternative. It is moved into `<div class="choropleth-chart-data-table">`, a SIBLING of the image wrapper — never inside it: role="img" makes descendants presentational, so a table inside would be invisible to assistive technology. The wrapper exists only when such a child is present.

## References

- `components/choropleth-chart/index.md` (canonical contract)
