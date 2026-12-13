# TreeLink

A simple semantic `<a>` element for tree navigation. Designed to be used inside a TreeListItem.

- Element: `<lily-tree-link>`

## Usage

From the Storybook story, `components/tree-link.stories.ts`.

```html
<lily-tree-link href="#src">src</lily-tree-link>
```

## Attributes

- `href` — REQUIRED. The URL to navigate to.
- `label` — optional accessible label override, via aria-label.
- `...rest` — spread onto the `<a>`.

## References

- `components/tree-link/index.md` (canonical contract)
- WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
