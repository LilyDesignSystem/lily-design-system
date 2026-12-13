# TreeMenu

A hierarchical tree menu with expandable branches, with keyboard navigation between `[role="treeitem"]` descendants (ArrowDown/ArrowUp move focus, wrapping; Home/End jump to first/last), the same navigation TreeList implements (see tree-list.ts). The contract's root is a `<ul role="tree">`; an autonomous custom element cannot be a `<ul>`, so the element itself carries role="tree" and the class hook (see lib/dom-utils.applySelfClassName), the catalog's documented limit for list roots. Give it role="treeitem" children, not bare `<li>`.

- Element: `<lily-tree-menu>`

## Usage

From the Storybook story, `components/tree-menu.stories.ts`.

```html
<lily-tree-menu label="File actions"
  ><li
    role="treeitem"
    tabindex="0"
    aria-expanded="true"
  >
    File
    <ul role="group">
      <li
        role="treeitem"
        tabindex="-1"
      >
        New
      </li>
      <li
        role="treeitem"
        tabindex="-1"
      >
        Open
      </li>
      <li
        role="treeitem"
        tabindex="-1"
      >
        Save
      </li>
    </ul>
  </li>
  <li
    role="treeitem"
    tabindex="-1"
    aria-expanded="false"
  >
    Edit
  </li>
  <li
    role="treeitem"
    tabindex="-1"
  >
    Help
  </li></lily-tree-menu
>
```

## Attributes

- `label` — REQUIRED. Accessible name via aria-label.

## Keyboard

- `ArrowDown` — focus the next tree item, wrapping to the first.
- `ArrowUp` — focus the previous tree item, wrapping to the last.
- `Home` — focus the first tree item.
- `End` — focus the last tree item.

## References

- `components/tree-menu/index.md` (canonical contract)
- WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
