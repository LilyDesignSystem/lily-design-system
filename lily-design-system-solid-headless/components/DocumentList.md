# DocumentList

A list of documents. Renders a `<ul>` with the `document-list` hook; items are DocumentListItem.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, optional. Accessible name, rendered as aria-label on the root.
- `children` — JSX.Element, required. The DocumentListItem children.
- `...restProps` — additional HTML attributes spread onto the root `<ul>`.

## Usage

```tsx
<DocumentList label="…">…</DocumentList>
```

```tsx
<DocumentList label="Reports">
  <DocumentListItem>…</DocumentListItem>
</DocumentList>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- aria-label comes from `label` when given

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<ul>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul
