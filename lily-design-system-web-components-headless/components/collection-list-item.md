# CollectionListItem

CollectionListItem component — "upgrade in place" (see breadcrumb-list-item.ts for the full rationale). A `<ul>` may only contain `<li>` children, so this component builds the real `<li>`, moves the host's attributes/children into it, then replaces itself.

- Element: `<lily-collection-list-item>`

## Usage

From the Storybook story, `components/collection-list-item.stories.ts`.

```html
<ul class="collection-list">
  <lily-collection-list-item
    heading="Getting started with Lily"
    href="/articles/1"
    meta="January 1, 2026"
    description="A short summary of the article."
  ></lily-collection-list-item>
</ul>
```

## Attributes

- `heading` — REQUIRED. Rendered inside an `<h3 class="collection-list-item-heading">`.
- `href` — optional; when present, wraps the heading text in an `<a>`.
- `meta` — optional. Rendered in `<p class="collection-list-item-meta">`.
- `description` — optional. Rendered in `<p class="collection-list-item-description">`.
- `image-url`, `image-alt` — optional; when image-url is present, renders an `<img class="collection-list-item-image">`.
- `label` — optional; sets aria-label on the `<li>`.
- `...rest` — spread onto the `<li>`. Remaining light-DOM children render after the description.

## References

- `components/collection-list-item/index.md` (canonical contract)
- US Web Design System Collection: https://designsystem.digital.gov/components/collection/
