# ScreenReaderSpan

A visually hidden span of text intended for screen readers.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible label via aria-label.
- `children` — JSX.Element, required. Component content.
- `...restProps` — additional HTML attributes spread onto the `<span>`.

## Accessibility

- native `<span>` semantics
- aria-label exposes a screen-reader name when label is provided

## References

- HTML span element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/span
