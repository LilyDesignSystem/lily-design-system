# CollectionListItem

One item in a CollectionList with a required heading and optional image, meta, and description fields. When `href` is provided, the heading is wrapped in an anchor; otherwise the heading is rendered as plain text. Additional content can be supplied via children to extend or replace the default body.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `heading` — string, REQUIRED. Item heading.
- `meta` — string, optional. Meta line (e.g., date or category).
- `description` — string, optional. Body text.
- `imageUrl` — string, optional. Thumbnail image src.
- `imageAlt` — string, optional. Image alt text.
- `href` — string, optional. When provided, heading is wrapped in `<a>`.
- `label` — string, optional. aria-label override.
- `children` — JSX.Element, optional. Additional content rendered after defaults.
- `...restProps` — additional HTML attributes spread onto the `<li>`.

## Usage

```tsx
<CollectionListItem
  heading="Article title"
  meta="2026-04-27"
  description="Lorem ipsum…"
  href="/articles/1"
/>
```

## Accessibility

- The native `<li>` provides list-item semantics
- When href is provided the heading is a link
- aria-label optionally overrides the accessible name

## Internationalization

- All user-facing text is consumer-supplied via props

## References

- USWDS Collection: https://designsystem.digital.gov/components/collection/
