# ChatListItem

One chat list item, typically containing a chat message.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible label via aria-label.
- `children` — JSX.Element, required. Component content.
- `...restProps` — additional HTML attributes spread onto the `<li>`.

## Accessibility

- native `<li>` semantics
- aria-label exposes a screen-reader name when label is provided

## References

- HTML li element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/li
