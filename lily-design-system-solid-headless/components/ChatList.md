# ChatList

An ordered list of chat list items.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible label via aria-label.
- `children` — JSX.Element, required. Component content.
- `...restProps` — additional HTML attributes spread onto the `<ol>`.

## Accessibility

- native `<ol>` semantics
- aria-label exposes a screen-reader name when label is provided

## References

- HTML ol element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ol
