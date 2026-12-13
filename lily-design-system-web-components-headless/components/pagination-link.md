# PaginationLink

A simple semantic `<a>` element for pagination navigation. Designed to be used inside a PaginationListItem.

- Element: `<lily-pagination-link>`

## Usage

From the Storybook story, `components/pagination-link.stories.ts`.

```html
<lily-pagination-link href="?page=2">2</lily-pagination-link>
```

## Attributes

- `href` — REQUIRED. The URL to navigate to.
- `label` — optional accessible label override, via aria-label.
- `...rest` — spread onto the `<a>`.

## References

- `components/pagination-link/index.md` (canonical contract)
