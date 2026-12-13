# TreeListItem

One item in a tree navigation list.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible label via aria-label.
- `children` — JSX.Element, required. Component content.
- `...restProps` — additional HTML attributes spread onto the `<li>`.

## Accessibility

- role='treeitem' on the wrapper
- aria-label exposes a screen-reader name when label is provided

## References

- HTML li element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/li
