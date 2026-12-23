# FileTree

A headless WAI-ARIA tree (APG Tree View) for file/folder hierarchies. The consumer supplies `<li role="treeitem">` descendants (folders carry aria-expanded and a nested `<ul role="group">`); the root owns the keyboard model over the treeitems using a ROVING TABINDEX (exactly one item has tabindex=0).

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name via aria-label.
- `children` — JSX.Element. Tree items.
- `...restProps` — spread onto the root `<ul>`.

## Keyboard

- ArrowDown / ArrowUp -- next / previous visible item ArrowRight -- closed folder opens; open folder moves to first child ArrowLeft -- open folder closes; otherwise moves to parent Home / End -- first / last visible item * -- expands all closed sibling folders at the focused level printable characters -- typeahead on the item's own text Enter / Space -- activate (click) the focused item
- Solid note (deviation, same behaviour): open/close and the roving tabindex are applied to the consumer's rendered DOM nodes (setAttribute), exactly as the Svelte canonical does; Solid does not reset attributes it does not own. A consumer that wants to observe/own folder state should render aria-expanded itself and listen for changes with its own MutationObserver or click handlers; if it re-renders aria-expanded with a different value, its value wins on that render.

## Changing the tree

The tree keeps one tab stop among the available items as folders expand, collapse or receive new children. It skips items marked hidden, inert or disabled, including those inside a closed folder. A nested tree or an editor inside an item handles its own keys.

Type part of a name to move focus. A half-second pause starts a new search. A repeated initial cycles between matches. For an icon-only item, supply an accessible name with `aria-label`.
