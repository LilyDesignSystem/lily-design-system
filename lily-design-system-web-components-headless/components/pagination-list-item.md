# PaginationListItem

PaginationListItem component — "upgrade in place" (see breadcrumb-list-item.ts for the full rationale). An `<ol>` may only contain `<li>` children, so this component builds the real `<li>`, moves the host's attributes/children into it, then replaces itself.

No dedicated props: the consumer's link/button content carries its own aria-current="page" when relevant, passing through unchanged.

- Element: `<lily-pagination-list-item>`

## Usage

From the Storybook story, `components/pagination-list-item.stories.ts`.

```html
<ol class="pagination-list">
  <lily-pagination-list-item
    ><a
      href="/page/2"
      aria-current="page"
      >2</a
    ></lily-pagination-list-item
  >
</ol>
```

## Attributes

- `...rest` — spread onto the `<li>`. Children move into the `<li>` unchanged.

## References

- `components/pagination-list-item/index.md` (canonical contract)
