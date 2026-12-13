# BreadcrumbNav

A `<nav>` landmark for a breadcrumb trail. Composes BreadcrumbList > BreadcrumbListItem (WAI-ARIA APG Breadcrumb pattern). Part of the P8-T7 pilot: the first *Nav/*List/*ListItem family in this catalog.

- Element: `<lily-breadcrumb-nav>`

## Usage

From the Storybook story, `components/breadcrumb-nav.stories.ts`.

```html
<lily-breadcrumb-nav label="Breadcrumb"
  ><lily-breadcrumb-list
    ><lily-breadcrumb-list-item><a href="/">Home</a></lily-breadcrumb-list-item
    ><lily-breadcrumb-list-item><a href="/docs">Docs</a></lily-breadcrumb-list-item
    ><lily-breadcrumb-list-item current>This page</lily-breadcrumb-list-item></lily-breadcrumb-list
  ></lily-breadcrumb-nav
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the landmark, via aria-label, so multiple navs on a page are distinguishable (e.g. "Breadcrumb").

## References

- `components/breadcrumb-nav/index.md` (canonical contract)
- WAI-ARIA Breadcrumb Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/
