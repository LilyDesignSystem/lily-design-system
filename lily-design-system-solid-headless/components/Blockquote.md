# Blockquote

A block-level quotation with an optional source citation. Renders a semantic `<blockquote>` element with an optional cite URL and an optional visible citation footer.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `cite` — string, optional. URL of the source (rendered as the cite attribute on the `<blockquote>`).
- `citationText` — string, optional. Visible attribution text rendered inside a `<footer>` (e.g., "— Author Name, Source").
- `label` — string, optional. aria-label override.
- `children` — JSX.Element, optional. The quotation content.
- `...restProps` — additional HTML attributes spread onto the root.

## Usage

```tsx
<Blockquote
  cite="https://example.com/source"
  citationText="— Jane Doe, The Source"
>
  Quotation content here.
</Blockquote>
```

## Accessibility

- Uses a semantic `<blockquote>` element
- Optional aria-label overrides the implicit accessible name

## Internationalization

- All visible text (children, citationText, label) is consumer-supplied

## References

- MDN `<blockquote>`: https://developer.mozilla.org/docs/Web/HTML/Element/blockquote
