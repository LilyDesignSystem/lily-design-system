# TreeList

## Metadata

- Component: tree-list
- PascalCase: TreeList
- Description: a hierarchical list with nested expandable items
- Purpose: Shows a hierarchy that can be opened and closed, with arrow-key navigation.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <ol>
- CSS class: .tree-list
- Interactive: yes

## Composition

- Pattern: Nav/List/ListItem
- Parent: tree-nav
- Children: tree-list-item

## Key Behaviors

- Renders an `<ol>` element used as the root of (or nested inside) a hierarchical tree
- Children are `TreeListItem` elements, each of which may contain its own nested `TreeList`
- Stateless — expand/collapse state lives on each item or in the consumer's data
- For a fully labelled tree landmark, wrap inside `TreeNav`
- Spreads `restProps` onto the `<ol>`

## ARIA

- `role="tree"` -- identifies the container as a tree widget for hierarchical data
- `aria-label={label}` -- provides an accessible name describing the purpose of the tree

## Keyboard

- ArrowDown: Moves focus to the next visible tree item (items inside a collapsed `aria-expanded="false"` item are skipped); wraps to the first item after the last
- ArrowUp: Moves focus to the previous visible tree item; wraps to the last item before the first
- Home: Moves focus to the first tree item
- End: Moves focus to the last visible tree item
- ArrowRight / ArrowLeft: handled by each [TreeListItem](../tree-list-item/) (expand, collapse, move to child or parent)
- A typed letter: moves to the next visible item whose name starts with it; repeating it cycles
- Enter, Space: activate the item with a click; which item is selected is the consumer's, from that click

## Props

| Prop           | Type            | Default    | Description                                                         |
| -------------- | --------------- | ---------- | ------------------------------------------------------------------- |
| `label`        | `string`        | (required) | Accessible name for the tree via `aria-label`                       |
| `children`     | `slot`          | (required) | Tree item elements with `role="treeitem"` to render inside the list |
| `...restProps` | HTML attributes |            | Additional attributes spread onto the `<ul>` element                |

- Wrapping (fixed): the arrow keys wrap from either end to the other.

## Acceptance Criteria

- [ ] Renders <ol> element with class="tree-list"
- [ ] Has aria-label attribute
- [ ] Has role="tree"
- [ ] Keyboard navigation works correctly
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .tree-list in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/tree-list.html
- WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
- WAI-ARIA tree role: https://www.w3.org/TR/wai-aria-1.2/#tree
