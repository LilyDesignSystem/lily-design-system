# BreadcrumbList

The `<ol>` inside a BreadcrumbNav. Part of the P8-T7 pilot for the *List/*ListItem families in this catalog.

Content model matters here: an `<ol>` may contain only `<li>` children (HTML content model; axe rules `list` / `listitem`). This component therefore relies on BreadcrumbListItem's "upgrade in place" pattern — each `<lily-breadcrumb-list-item>` child replaces ITSELF with a real `<li>` when it upgrades, so no custom-element host ever sits between this `<ol>` and its `<li>` children. Parser order guarantees the outer list upgrades first (moving the not-yet-upgraded item hosts into the `<ol>`), then each item upgrades and swaps itself out.

- Element: `<lily-breadcrumb-list>`

## Usage

From the Storybook story, `components/breadcrumb-list.stories.ts`.

```html
<lily-breadcrumb-list
  ><lily-breadcrumb-list-item><a href="/">Home</a></lily-breadcrumb-list-item
  ><lily-breadcrumb-list-item><a href="/docs">Docs</a></lily-breadcrumb-list-item
  ><lily-breadcrumb-list-item current>This page</lily-breadcrumb-list-item></lily-breadcrumb-list
>
```

## Attributes

none of its own; everything passes through to the `<ol>`.

## References

- `components/breadcrumb-list/index.md` (canonical contract)
- WAI-ARIA Breadcrumb Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/
