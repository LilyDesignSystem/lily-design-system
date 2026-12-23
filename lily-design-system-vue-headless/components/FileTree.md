# FileTree

a tree of folders and files with full APG tree keyboard support

## Implementation Notes

- Root `<ul role="tree">`; consumer supplies `<li role="treeitem">` items (nested `<ul role="group">` for folders)
- Roving tabindex managed by the root (a `MutationObserver` keeps exactly one visible tab stop)
- Open/close is by toggling `aria-expanded`; consumer CSS hides closed groups

## Props

- `label`: string (required)
- default slot: tree items

## Usage

```vue
<FileTree label="Files"><li role="treeitem">readme.md</li></FileTree>
```

## Changing the tree

The tree keeps one tab stop among the available items as folders expand, collapse or receive new children. It skips items marked hidden, inert or disabled, including those inside a closed folder. A nested tree or an editor inside an item handles its own keys.

Type part of a name to move focus. A half-second pause starts a new search. A repeated initial cycles between matches. For an icon-only item, supply an accessible name with `aria-label`.

## Keyboard Interactions

- ArrowDown / ArrowUp: next / previous visible item
- ArrowRight: open closed folder, or move to first child
- ArrowLeft: close open folder, or move to parent
- Home / End: first / last visible item
- `*`: expand all closed siblings at this level
- Printable characters: typeahead
- Enter / Space: activate the item

Canonical documentation: ../../components (see the component's `components/{slug}/index.md`).
