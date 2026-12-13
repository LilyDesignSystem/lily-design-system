# Hero

A large box or image section with a title and description.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label via aria-label.
- `children` — JSX.Element, required. Component content.
- `...restProps` — additional HTML attributes spread onto the `<section>`.

## Accessibility

- native `<section>` semantics
- aria-label exposes a screen-reader name when label is provided

## References

- HTML section element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/section
