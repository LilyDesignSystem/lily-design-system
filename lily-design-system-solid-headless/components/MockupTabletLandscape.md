# MockupTabletLandscape

A box area that looks like a tablet computer in landscape mode. Renders a decorative `<div>` container that the consumer styles to look like the named device or surface; useful in marketing pages, documentation, and component galleries to frame a screenshot or video preview.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name.
- `children` — JSX.Element, required. The content rendered inside the device frame.
- `...restProps` — additional HTML attributes spread onto the `<div>`.

## Keyboard

- None — this is a passive decorative container.

## Accessibility

- role="img", named by `label`: the mockup reads as one image.

## References

- HTML div element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/div
