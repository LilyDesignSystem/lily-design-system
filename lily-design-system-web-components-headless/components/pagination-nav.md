# PaginationNav

A navigation landmark wrapping page navigation links (compose with a PaginationList of PaginationListItem elements, see AGENTS/components.md "Navigation pattern"). Renders a native `<nav>`.

- Element: `<lily-pagination-nav>`

## Usage

From the Storybook story, `components/pagination-nav.stories.ts`.

```html
<lily-pagination-nav label="Pagination"
  ><ol>
    <li><a href="?page=1">1</a></li>
    <li>
      <a
        href="?page=2"
        aria-current="page"
        >2</a
      >
    </li>
    <li><a href="?page=3">3</a></li>
  </ol></lily-pagination-nav
>
```

## Attributes

- `label` — REQUIRED. Accessible name, via aria-label, distinguishing this nav landmark from others on the page.

## References

- `components/pagination-nav/index.md` (canonical contract)
- WAI-ARIA Navigation Role: https://www.w3.org/TR/wai-aria-1.2/#navigation
