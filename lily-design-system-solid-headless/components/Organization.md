# Organization

An organization component containing organization-related information.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible label via aria-label.
- `children` — JSX.Element, required. Component content.
- `...restProps` — additional HTML attributes spread onto the `<article>`.

## Accessibility

- native `<article>` semantics
- aria-label exposes a screen-reader name when label is provided

## References

- HTML article element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/article
