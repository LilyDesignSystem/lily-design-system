# Tile

A grouping container that presents related content as a structured area.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible label via aria-label.
- `children` — JSX.Element, required. Component content.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Accessibility

- native `<div>` semantics
- aria-label exposes a screen-reader name when label is provided

## References

- HTML div element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div
