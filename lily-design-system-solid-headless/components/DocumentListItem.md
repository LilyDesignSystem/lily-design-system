# DocumentListItem

One document in a DocumentList. Renders an `<li>` with the `document-list-item` hook around the consumer's link, type and size.

## Props

- `class` — string, optional. CSS class name.
- `children` — JSX.Element, required. The document link and its details.
- `...restProps` — additional HTML attributes spread onto the root `<li>`.

## Usage

```tsx
<DocumentListItem>…</DocumentListItem>
```

```tsx
<DocumentList>
  <DocumentListItem>
    <a href="/report.pdf">Report</a>
  </DocumentListItem>
</DocumentList>
```

## Keyboard

- None -- not interactive; any interactive children handle their own keys

## Accessibility

- Native `<li>` semantics; the link inside the item carries its own name

## Internationalization

- No hardcoded user-facing strings

## References

- MDN `<li>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/li
