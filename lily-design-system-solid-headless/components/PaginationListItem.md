# PaginationListItem

A single entry within a PaginationList navigation component. It renders as a semantic `<li>` element designed for use inside the PaginationList's `<ul>` structure. The item typically contains a link or button for a specific page number, previous/next controls, or an ellipsis indicator.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. Item content, typically a link or button.
- `...restProps` — additional HTML attributes spread onto the `<li>`.

## Usage

```tsx
<PaginationListItem>
  <a href="/page/1">1</a>
</PaginationListItem>
```

```tsx
<PaginationListItem>
  <a
    href="/page/2"
    aria-current="page"
  >
    2
  </a>
</PaginationListItem>
```

## Keyboard

- None directly — keyboard interaction is handled by the contained links or buttons.

## Accessibility

- Implicit listitem role from the semantic `<li>` element
- Consumer should set aria-current="page" on the active page link within the item

## Internationalization

- All text content comes through the children prop
- No hardcoded user-facing strings

## References

- HTML li element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/li
