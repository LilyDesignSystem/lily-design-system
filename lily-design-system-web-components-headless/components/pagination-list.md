# PaginationList

An ordered list of PaginationListItem components, intended to live inside a PaginationNav landmark (the nav usually supplies the accessible name, so `label` here is typically omitted).

- Element: `<lily-pagination-list>`

## Usage

From the Storybook story, `components/pagination-list.stories.ts`.

```html
<lily-pagination-list
  ><li><a href="/page/1">1</a></li>
  <li>
    <a
      href="/page/2"
      aria-current="page"
      >2</a
    >
  </li>
  <li><a href="/page/3">3</a></li></lily-pagination-list
>
```

## Attributes

- `label` — optional. Accessible name, via aria-label.
- `...rest` — spread onto the `<ol>`.

## References

- `components/pagination-list/index.md` (canonical contract)
- HTML ol element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ol
