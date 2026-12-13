# BreadcrumbLink

A simple semantic `<a>` element for breadcrumb navigation. Designed to be used inside a BreadcrumbListItem.

- Element: `<lily-breadcrumb-link>`

## Usage

From the Storybook story, `components/breadcrumb-link.stories.ts`.

```html
<lily-breadcrumb-link href="/products">Products</lily-breadcrumb-link>
```

## Attributes

- `href` — REQUIRED. The URL to navigate to.
- `label` — optional accessible label override, via aria-label.
- `...rest` — spread onto the `<a>`.

## References

- `components/breadcrumb-link/index.md` (canonical contract)
- WAI-ARIA Breadcrumb Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/breadcrumb/
