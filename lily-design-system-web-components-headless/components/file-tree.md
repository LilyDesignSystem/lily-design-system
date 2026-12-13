# FileTree

A `<ul role="tree">` of consumer-supplied `<li role="treeitem">` items (nested `<ul role="group">` for folders) with the WAI-ARIA APG tree keyboard model over the VISIBLE items, using a roving tabindex (exactly one item has tabindex="0"). Opening and closing is by toggling aria-expanded; consumer CSS hides the group of a closed folder. No event is dispatched beyond native focus/click.

- Element: `<lily-file-tree>`

## Usage

From the Storybook story, `components/file-tree.stories.ts`.

```html
<lily-file-tree label="Files"
  ><li
    role="treeitem"
    aria-expanded="true"
  >
    src
    <ul role="group">
      <li role="treeitem">app.ts</li>
    </ul>
  </li>
  <li role="treeitem">readme.md</li></lily-file-tree
>
```

## Attributes

- `label` — REQUIRED. Accessible name for the tree, via aria-label.
- `...rest` — spread onto the `<ul>`.

## Keyboard

- ArrowDown / ArrowUp — next / previous visible item (no wrapping).
- `ArrowRight` — closed folder: open it; open folder: first child.
- `ArrowLeft` — open folder: close it; otherwise: parent folder.
- Home / End — first / last visible item.
- - — expand every closed sibling folder at the focused level.
- Printable characters — typeahead on the item's own text.
- Enter / Space — activate (click) the focused item.

**Authoring note:** the tree is a plain `<ul>` built from the host's children, so consumer markup is `<lily-file-tree label="Files">`<li role="treeitem">`…`.

## References

- `components/file-tree/index.md` (canonical contract)
- WAI-ARIA Tree View Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/treeview/
