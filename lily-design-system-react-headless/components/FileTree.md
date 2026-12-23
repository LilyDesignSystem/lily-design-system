# FileTree

A WAI-ARIA tree for file/folder hierarchies. Root `<ul role="tree">`; the consumer supplies `<li role="treeitem">` descendants (folders carry `aria-expanded` and a nested `<ul role="group">`). The root owns the keyboard model with a roving tabindex (exactly one item has `tabindex="0"`).

## Props

- `className`: string (optional)
- `label`: string (required) -- `aria-label`
- `children`: ReactNode -- tree items
- `...restProps` -- spread onto the root

## Implementation Notes

Opening/closing is by toggling `aria-expanded` on the item; consumer CSS hides a closed folder's group. No custom event is dispatched.

React can supply the initial `aria-expanded` state or change it later. Keep the same item keys across renders so the focused item retains its place.

## Changing the tree

The tree keeps one tab stop among the available items as folders expand, collapse or receive new children. It skips items marked hidden, inert or disabled, including those inside a closed folder. A nested tree or an editor inside an item handles its own keys.

Type part of a name to move focus. A half-second pause starts a new search. A repeated initial cycles between matches. For an icon-only item, supply an accessible name with `aria-label`.

## Keyboard Interactions

| Key                  | Action                                                 |
| -------------------- | ------------------------------------------------------ |
| ArrowDown / ArrowUp  | next / previous visible item (no wrap)                 |
| ArrowRight           | closed folder opens; open folder moves to first child  |
| ArrowLeft            | open folder closes; otherwise moves to parent          |
| Home / End           | first / last visible item                              |
| `*`                  | expand all closed sibling folders at the focused level |
| printable characters | typeahead on the item's own text                       |
| Enter / Space        | activate (click) the item                              |

## ARIA

`role="tree"`, `role="treeitem"`, `role="group"`, `aria-expanded`, `aria-selected` (consumer).

## Related components

`TreeList`, `TreeNav`.
