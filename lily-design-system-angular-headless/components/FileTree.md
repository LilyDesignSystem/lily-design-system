# FileTree

a hierarchical tree of folders and files with expandable folders

This is the Angular headless implementation. See `components/file-tree/index.md`
for the full canonical documentation.

`ul role=tree` with APG keyboard and roving tabindex over projected `[role=treeitem]` items. Deviation: no rest-props spread.

## Changing the tree

The tree keeps one tab stop among the available items as folders expand, collapse or receive new children. It skips items marked hidden, inert or disabled, including those inside a closed folder. A nested tree or an editor inside an item handles its own keys.

Type part of a name to move focus. A half-second pause starts a new search. A repeated initial cycles between matches. For an icon-only item, supply an accessible name with `aria-label`.
