# SectionNav

A `<nav>` landmark for section navigation links. Composes SectionList > SectionListItem > SectionLink, following the Nav/List/ListItem composition pattern (see breadcrumb-nav for the shipped exemplar).

- Element: `<lily-section-nav>`

## Usage

From the Storybook story, `components/section-nav.stories.ts`.

```html
<lily-section-nav label="In this section"
  ><ol>
    <li><a href="/section-a">Section A</a></li>
    <li>
      <a
        href="/section-b"
        aria-current="page"
        >Section B</a
      >
    </li>
  </ol></lily-section-nav
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the landmark, via aria-label.

## References

- `components/section-nav/index.md` (canonical contract)
