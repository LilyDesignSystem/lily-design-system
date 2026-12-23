# TreeList

TreeList is a headless hierarchical list component that uses the ARIA `tree` role with full keyboard navigation. It provides an accessible container for displaying nested or flat tree structures such as file browsers, organizational charts, or navigation menus.

The outer ordered list has `role="tree"`. A nested `TreeList` uses `role="group"` and participates in the same keyboard navigation. Give a separate widget `role="tree"` explicitly when it needs its own tab stop.

## Implementation Notes

- Only one available tree item is in the tab order. Arrow keys skip hidden, disabled and collapsed content.
- Collapsing a branch while its child has focus moves focus back to the visible parent. Hide the branch content in your application when you collapse it.
- Nested controls keep their own keys. To cancel a navigation key, call `event.preventDefault()` in `onKeyDown`.

## Props

- `label`: string (required) -- accessible name for the tree via `aria-label`
- `children`: ReactNode (required) -- tree item elements with `role="treeitem"` to render inside the list
- `...restProps`: unknown -- additional attributes spread onto the `<ol>` element

## Usage

```tsx
<TreeList label="File browser">
  <li
    role="treeitem"
    tabIndex={0}
  >
    Documents
  </li>
  <li
    role="treeitem"
    tabIndex={-1}
  >
    Photos
  </li>
</TreeList>
```

## Keyboard Interactions

- ArrowDown: Moves focus to the next tree item; wraps to the first item after the last
- ArrowUp: Moves focus to the previous tree item; wraps to the last item before the first
- Home: Moves focus to the first tree item
- End: Moves focus to the last tree item

## ARIA

- `role="tree"` -- identifies the container as a tree widget for hierarchical data
- `aria-label={label}` -- provides an accessible name describing the purpose of the tree

## References

- WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/TreeList/
- WAI-ARIA tree role: https://www.w3.org/TR/wai-aria-1.2/#tree
