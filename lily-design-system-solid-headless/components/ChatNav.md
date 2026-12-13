# ChatNav

A navigation container for chat information.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible label via aria-label.
- `children` — JSX.Element, required. Component content.
- `...restProps` — additional HTML attributes spread onto the `<nav>`.

## Accessibility

- native `<nav>` semantics
- aria-label exposes a screen-reader name when label is provided

## References

- HTML nav element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/nav
