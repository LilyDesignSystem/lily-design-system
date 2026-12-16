# Lessons from the MUI X Data Grid (planned work)

## Summary

A review on 2026-12-16 of the [MUI X Data Grid](https://mui.com/x/react-data-grid/), read from its documentation
source in [mui/mui-x](https://github.com/mui/mui-x) (`docs/data/data-grid/`, pushed 2026-12-16): a styled React data
grid, open core. `@mui/x-data-grid` is MIT; `x-data-grid-pro` and `x-data-grid-premium` need a commercial licence
and carry the larger features (header filters, list view, row and column reordering, tree data, grouping,
aggregation, pivoting, clipboard paste, formulas, an AI assistant, server-side grouping and lazy loading). Pages read:
accessibility, server-side data, localization, list view, header filters, overlays, editing persistence, state, undo and
redo, row updates and layout.

Unlike TanStack Table ([lessons](../../tanstack/table/index.md)), MUI ships the markup, styling and ARIA, as Lily's
`data-grid` does, so its lessons are about behaviour a screen-reader or keyboard user meets. It targets WCAG 2.2 AA;
Lily targets AAA. Its words default to English (United States), with about forty locales of `localeText` and a script
that drafts translations with a language model; Lily ships no default and marks 63 of its 64 packs as unreviewed
drafts.

Lily already has much of what MUI documents: `rowHeader` columns (`<th scope="row">`), column moving by Alt+Arrow with
an announcement, `busy`, an `empty` snippet, undo and redo, multi-sort with Shift, bindable sort, filter, order and
page, and export. Nothing here is built yet. The tasks are in
[tasks.md](../../../../tasks.md#phase-89--lessons-from-the-mui-x-data-grid-2026-12-16).

## Advice

### Adopt

1. **A save that can fail (P89-T1).** MUI's `processRowUpdate` may return a promise; while it runs the edit waits, and a
   rejection calls `onProcessRowUpdateError` with the row unchanged. Lily's `onCellEdit` returns nothing, so a failed
   save on the server leaves the grid showing a value that was never stored, a clinical-safety problem. Let `onCellEdit`
   return a promise: the cell is `aria-busy` until it settles; a rejection keeps the editor open with the draft, marks
   it invalid and shows the consumer's error text.
2. **Server mode per state slice (with P88-T1).** MUI sets `sortingMode`, `filterMode` and `paginationMode` to
   `"server"` one at a time, so a grid can page on the server and still sort the page in the browser. Fold this into
   P88-T1 rather than one flag.
3. **Keys that say themselves (P89-T2).** MUI describes the move keys on each column header, read when it takes focus,
   and announces the reason when a column cannot move further. Lily announces a move but says nothing at the end of the
   row and nothing about Alt+Arrow. Add both, the words from the label packs.
4. **A list layout for narrow screens (P89-T3).** MUI's list view (Pro) renders each row as one cell of a single
   column below a breakpoint, keeping sort, filter and pagination. Lily's answer today is a `horizontal-scroller`,
   which meets WCAG 1.4.10 but is hard to use on a phone. Research a list rendering of the same state (a real list with
   each value labelled, not a table restyled with `display: block`, which loses table semantics in some browsers).

### Consider later

5. **Row moving by keyboard.** MUI (Pro) moves rows with Alt+Arrow Up and Down, announced. Lily lists drag-to-reorder
   rows as a non-goal; a keyboard-first move with an announcement, as the columns already have, could replace it. Wait
   for an adopter.
6. **Pasting a range.** MUI (Premium) pastes a copied block into editable cells. With Lily's validation and undo, one
   paste would be one undo step. Wait for an adopter.

### Decline

- **A data source that fetches** (`dataSource.getRows` with caching and de-duplication): fetching is the consumer's
  (AGENTS/headless.md); the server mode keeps the grid's side to state and events.
- **`tabNavigation` modes** that make Tab move between cells: the APG grid pattern keeps one tab stop, and Lily keeps it.
- **Header filters**: the `filter` helper covers it without a second row of controls inside the grid's keyboard model.
- **Pivoting, formulas, charts integration, the AI assistant**: application features, not a headless grid's.
- **Loading-overlay variants** (skeleton, bar, spinner): a look; Lily's `busy` is the contract and the look is the
  consumer's CSS.

## Sources

- https://mui.com/x/react-data-grid/ and its source, `docs/data/data-grid/` in https://github.com/mui/mui-x (read
  2026-12-16 through the GitHub API; nothing installed or run)

---

Lily™ and Lily Design System™ are trademarks.
