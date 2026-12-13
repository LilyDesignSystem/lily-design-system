# Figure

A `<figure role="img">` structural wrapper. The consumer supplies the actual visualization (SVG, canvas, an `<img>`, a charting library's output, …) as light-DOM children; this component contributes only the semantic container and the accessible name.

- Element: `<lily-figure>`

## Usage

From the Storybook story, `components/figure.stories.ts`.

```html
<lily-figure label="Sales chart"
  ><svg
    width="100"
    height="40"
    role="presentation"
    aria-hidden="true"
  >
    <rect
      width="100"
      height="40"
      fill="currentColor"
    ></rect></svg
></lily-figure>
```

## Attributes

- `label` — REQUIRED. Accessible name describing the figure content, via aria-label.

## References

- `components/figure/index.md` (canonical contract)
