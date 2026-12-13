# TreeNav

A `<nav>` landmark for hierarchical / tree-style navigation. Its own canonical doc is explicit that this component is "purely a structural wrapper" with "no internal state" — the actual `role="tree"` semantics and keyboard navigation (ArrowUp/ArrowDown/Home/End, already implemented) live on the nested TreeList (see tree-list.ts), matching breadcrumb-nav / section-nav's identical Nav/List/ListItem split.

- Element: `<lily-tree-nav>`

## Usage

From the Storybook story, `components/tree-nav.stories.ts`.

```html
<lily-tree-nav label="Documentation sidebar"
  ><lily-tree-list label="Docs sections"
    ><li
      role="treeitem"
      tabindex="0"
      aria-expanded="true"
    >
      Getting Started
      <ul role="group">
        <li
          role="treeitem"
          tabindex="-1"
        >
          Installation
        </li>
        <li
          role="treeitem"
          tabindex="-1"
        >
          Quick Start
        </li>
      </ul>
    </li>
    <li
      role="treeitem"
      tabindex="-1"
      aria-expanded="false"
    >
      Components
    </li>
    <li
      role="treeitem"
      tabindex="-1"
    >
      API Reference
    </li></lily-tree-list
  ></lily-tree-nav
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the navigation landmark, via aria-label.

## References

- `components/tree-nav/index.md` (canonical contract)
- WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
- WAI-ARIA Navigation Role: https://www.w3.org/TR/wai-aria-1.2/#navigation
