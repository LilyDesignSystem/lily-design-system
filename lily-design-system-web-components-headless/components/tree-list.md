# TreeList

A hierarchical list using the ARIA tree role with keyboard navigation between `[role="treeitem"]` descendants: ArrowDown/ArrowUp move focus (wrapping), Home/End jump to the first/last item. For a fully labelled tree landmark, wrap this inside TreeNav.

- Element: `<lily-tree-list>`

## Usage

From the Storybook story, `components/tree-list.stories.ts`.

```html
<lily-tree-list label="File browser"
  ><li
    role="treeitem"
    tabindex="0"
  >
    Documents
  </li>
  <li
    role="treeitem"
    tabindex="-1"
  >
    Photos
  </li>
  <li
    role="treeitem"
    tabindex="-1"
  >
    Videos
  </li></lily-tree-list
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the tree, via aria-label.
- `...rest` — spread onto the `<ol>`.

## Keyboard

- `ArrowDown` — focus the next tree item, wrapping to the first.
- `ArrowUp` — focus the previous tree item, wrapping to the last.
- `Home` — focus the first tree item.
- `End` — focus the last tree item.
- `ArrowRight` — expand a collapsed branch, or move to the first child of an expanded one.
- `ArrowLeft` — collapse an expanded branch, or move to the parent. Both are swapped in right-to-left.

## References

- `components/tree-list/index.md` (canonical contract)
- WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
- WAI-ARIA tree role: https://www.w3.org/TR/wai-aria-1.2/#tree
