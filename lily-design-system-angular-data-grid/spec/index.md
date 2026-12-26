# DataGrid — Specification (Angular helper)

Canonical contract for `@lilydesignsystem/angular-data-grid`, ported from the canonical
[`@lilydesignsystem/svelte-data-grid`](../../lily-design-system-svelte-data-grid/spec/index.md)
(the reference implementation; see [spec/helpers/index.md § data-grid contract](../../spec/helpers/index.md)
for the cross-catalog contract). Same behaviour, Angular idioms. Where this file is silent the Svelte spec decides:
markup (its §4), behaviour (§6), accessibility (§7), non-goals (§9), cell editing and virtualization (§13),
export (§14, and [excel-export](../../lily-design-system-svelte-data-grid/spec/excel-export/index.md)) and the twelve
[cell types](../../lily-design-system-svelte-data-grid/spec/cell-types/index.md).

## 1. Purpose

A headless interactive data grid over `@lilydesignsystem/angular-headless`'s unmodified `DataTable` family. It owns state and
behaviour; it ships no CSS and no English.

## 2. Composition

`DataGrid` renders `DataTable`, `DataTableHead`, `DataTableBody`, `DataTableFoot`, `DataTableRow`, `DataTableTH` and
`DataTableTD` from `@lilydesignsystem/angular-headless` (a real dependency, never vendored). `cell-types.ts` and `export-data.ts` are
byte-for-byte copies of the Svelte modules (pure TypeScript) and ship with their own tests.

## 3. Angular idioms

- **Models and outputs.** `selected`, `filter`, `sort`, `columnOrder` and `page` are `model()`s; notifications are outputs (`cellEdit`, `filesSelected`, `fileRemove`, `rowActivate`, `exportFile`). `exportHandler` is an input because it must return `false` to stop the save; `activateRows` stands in for "a listener is attached", which an Angular output cannot report.
- **Templates.** `empty`, `failed`, `footer` and a column's `cell`, `headerCell`, `avatar`, `personEditor` are `TemplateRef`s (context `$implicit`).
- **The table root.** The headless `lily-data-table` renders a plain `<table>` with no `role`, so the grid sets `role`, `aria-rowcount` and `aria-busy` on that inner table after each render. Body cells and rows are the native `td`/`tr`, so their roles and tabindex are bound directly.
- **Attributes.** `rowAttrs` and a column's `cellAttrs` are applied by the `lilyDataGridAttrs` directive (a template cannot spread a record). Extra attributes belong on the `<lily-data-grid>` host.
- **Cell cache, persistence.** Each cell's value and formatted text are read once per row object and column (reset when the columns change); `storageKey` restores widths, hidden columns and sort in an effect and writes in another.

## 4. Acceptance criteria

§8.1–§8.119 are the Svelte reference's clauses, each exercised in this package's tests with the same section number
(the `export-data` tests §8.57–§8.66, §8.78 and §8.115 run unchanged). The tests mount the component with TestBed and drive it with `@testing-library/dom`; the Svelte suite's callbacks map to outputs and models, and its snippets to `TemplateRef`s from a small host component.

## 5. Relationship to the headless layer

Depends on `@lilydesignsystem/angular-headless` as a regular dependency. In local dev/test `vitest.config.ts` aliases it to the ng-packagr output of `../lily-design-system-angular-headless/`, so build that first (`bin/list-helper-packages angular`).

## 6. Release notes

See [CHANGELOG.md](../CHANGELOG.md). 0.9.0 is the first release: it is at the version of the Svelte package it ports.

## 18. Search (0.10.0, 2026-10-17)

Tests §8.90–§8.94. Shared across the data grid, kanban board, Gantt chart and calendar (`search-text.ts`, a pure module with its own tests: `foldText`, `searchTerms`, `matchesSearch`, `highlightSegments`).

- **Words**: a query is split on whitespace; every word must appear (AND), in any order, ignoring case and diacritics ("cafe" finds "Café"). A blank query matches everything.
- **In the data grid**: the filter (`filter`, a `model()`; `labels.search` names the field) narrows the rows. Every word must appear somewhere in the row (any order, any filterable cells), ignoring case and diacritics; `filterText` still sets a column's text. No match highlighting: cells are rendered by their cell type, so the grid marks nothing inside them.
- Highlighting uses `<mark>` only while a search is active and works on the original text (never the folded one); where folding would change a string's length it marks nothing rather than the wrong span.

## Filtering and sorting (0.10.0, 2026-10-17)

- **`rowFilter(row)`** hides rows it rejects, combining with the text `filter` (both must pass).
- **Multi-column sort**: `thenBy` (a `model()`, with `onThenByChange`) holds further sort keys after `sort`. Shift+click on another sortable header adds it (ascending → descending → off); a plain click sets `sort` alone and clears `thenBy`. Each sort is read once per row per key and ties fall to the next key; missing values still sort last. Headers carry `aria-sort` for every key and `data-sort-order` (1 = primary) while more than one key is set; `labels.sortAnnouncement` announces the change.

## Export: copy to clipboard (0.10.0, 2026-10-17)

- **Copy to clipboard**: `labels.copy` names a button (`data-…-export-format="copy"`; for the kanban board, Gantt chart and calendar it also needs `labels.exportHeaders`, like the downloads) that puts exactly what a download would hold — the same rows, scope and order, header row first — on the clipboard as tab-separated text (`toClipboardText`: no byte-order mark, formula text defused), ready to paste into a spreadsheet. `copyToClipboard` uses the async Clipboard API and falls back to a `copy` event that carries the text (`execCommand("copy")`), so it also works in a modal dialog and never moves focus; it never throws. `labels.copyAnnouncement(rowCount)` is announced, `labels.copyFailed` when neither path worked, and the `copy` output and `copyHandler({ text, rowCount })` may return `false` to take over (nothing is copied).

## Keyboard: page keys and type-ahead (0.10.0, 2026-10-17)

- **Type-ahead**: letters typed in quick succession (within 700 ms) move the cursor to the next row whose cell text, in the column the cursor is in, starts with them (`findTypeaheadMatch`; the text is what the cell shows, ignoring case and diacritics). The same letter pressed again steps through the rows that start with it; a Ctrl, Alt or Meta key, and a prefix that matches nothing, do nothing. PageUp / PageDown already moved a page.

The matching is the pure `typeahead.ts` (`isTypeaheadKey`, `nextTypeaheadState`, `findTypeaheadMatch`), shared by the three grids and tested on its own.

## In-place edit: validation, undo and redo (0.10.0, 2026-10-17)

- `validate` and `aria-invalid` on a refused cell were already there; undo and redo are new.
- **Undo and redo**: every accepted edit is remembered (the latest 100). Ctrl/Cmd+Z puts the earlier value back and Ctrl/Cmd+Shift+Z (or Ctrl+Y) re-applies one, both **through the `cellEdit` output** with the restored value and the one it replaced — the consumer owns the data, so an undo is reported like an edit, and an undo is not itself recorded. A new edit ends the redo chain. Inside a field editor the browser's own undo is left alone; nothing happens in a `readonly` component or without the `cellEdit` output. `labels.undoAnnouncement(header, text)` / `labels.redoAnnouncement(header, text)` are announced. The stacks are the pure `edit-history.ts` (`recordEdit`, `undoEdit`, `redoEdit`, `historyKey`).

## Defaults, locale, fields, labels and direction (0.10.0, 2026-10-17)

- **Empty values.** `emptyValue` (grid) and a column's own `emptyValue` give a missing value (`null`, `undefined` or `""`) visible text such as `"—"`; Lily ships none. The cell always carries `data-empty` for CSS, and an export is unaffected. `nulls` (`"last"` default, or `"first"`) says where missing values sort, in both directions.
- **Locale-aware sorting.** With a `locale` (or a column's own), plain text sorts with `Intl.Collator(locale, { numeric: true })` — "Item 2" before "Item 10", an accented letter with its base letter. Without a locale text sorts by code point, as before. A column's own `compare` always wins; typed columns keep their type's comparison.
- **Numbers typed in the reader's language** (tasks.md P80-T1). With a `locale` (or a column's own), a number editor is a text box with `inputmode="decimal"` that starts with the locale's decimal sign and reads what is typed with the locale's decimal and group signs, minus sign and digits (`parseLocaleNumber`): German "1,5" is 1.5, French "1 234,5" is 1234.5, Hindi "1,23,456.7" is 123456.7, and a "." is a decimal point too unless it sits where the locale's groups go. Without one it is the browser's number box, read as before. Pass a locale wherever people type numbers: the browser's number box follows the browser's language, not the page's, and drops a "1,5" it cannot read.
- **An open number editor** keeps the input type and locale it started with. Changes to the grid or column locale take effect on the next edit. The built-in parser reads the editor's signed exponent notation (for example, `1.234e-7`) with a decimal point in every locale. Clearing the field yields `null`. A non-finite result keeps the draft open with `aria-invalid`, even on a column with no explicit type. It never enters undo history or triggers an edit callback.
- **An edit interrupted by a refresh** (§8.160). Enter, blur and custom person editors check the current row and column before parsing or validating. A locked cell closes with the cancellation announcement. If the value changed since editing started, the grid keeps the newer value and announces `editConflict(header)` when supplied, falling back to `editCancelAnnouncement(header)`. Neither case reports an edit or records history.
- **Delayed person lookups** (§8.161). Each opening of an editor has its own commit and cancel callbacks. Once that edit ends, those callbacks have no effect, even if the same cell is open again.
- **A saved view survives a change of shape** (tasks.md P80-T5). What `storageKey` restores is checked entry by entry (`readViewState`): a width that is not a positive number, an entry for a column the grid no longer has, and a sort that is not `{ columnId, direction }` are dropped, and the rest is kept; unreadable text is ignored without an error. The view is saved with `version: 1`. A view saved before versions has the same fields and is read as version 0; one from another version goes to `storageUpgrade(saved, version)`, which returns it in today's shape (checked like any saved view) or null to ignore it, and is ignored when there is no hook.
- **Field-specific search.** `filterField` (a `model()`, `onFilterFieldChange`) limits the text filter to one column; `labels.searchField` (the select's name) with `labels.searchAllFields` (its first option) shows the select, listing the filterable columns. Without a field the whole row is searched.
- **`movableColumns`** makes every column movable (Alt+Arrow on the header, or drag), unless a column's `movable` is `false`.
- **Right-to-left.** The horizontal arrows are visual, so in a right-to-left layout (the nearest `dir`, else the computed direction) ArrowLeft goes to the next cell and ArrowRight to the previous, and Alt+Arrow moves a column the way the arrow points. Vertical keys, Home, End and the page keys do not change. The pure `isRtl` / `logicalKey` are exported.
- **Labels.** `DataGridLabels` is the one bundle of every string. What each feature needs is listed in `CONTROL_LABELS` (labels that _name a control_) and `ANNOUNCEMENT_LABELS` (live-region messages), and `requiredLabels(features)` / `missingLabels(features, labels)` compute it, so an app can assert in a test that its bundle for a locale is complete. In development the grid logs once, naming the labels its features call for that `labels` leaves out (`warnMissingLabels={false}` silences it; it never logs in production). Lily has no English fallback: a missing label is a control with no name or an announcement never made. `sortAnnouncement` receives the ARIA token (`ascending`, `descending`, `none`), which the bundle turns into its own words.
- **Row attributes.** `rowAttrs(row)` returns attributes spread onto each body row — the way to put test ids (`data-testid`), data attributes and other hooks on rows (`rowAttrs={(row) => ({ "data-testid": `row-${row.id}` })}`); `rowClass` does the same for classes, and a column's `cellAttrs` / `cellClass` for cells.

Tests §8.117–§8.148.

## Saved views, selection and live rows (Phase 100)

Criteria §8.162–§8.168, tasks.md P100-T1 to P100-T6.

- **A saved view never hides a column for good** (§8.162, P100-T1). A hidden column in a saved view is dropped when the column is no longer `hidable`, or when `labels.columnVisibility` is missing, because then no control could bring it back. A column that is hidden and stops being `hidable` is shown again.
- **What a restore did** (§8.163, P100-T6). The `viewRestore` output (`{ applied, dropped }`) says which parts of the view saved under `storageKey` now apply and which were left out, each with its reason: `invalid`, `unknown-column`, `not-hidable`, `version` or `unreadable`. It is not called when nothing was saved.
- **"Selected" means every selected row** (§8.164, P100-T2). With `exportScope="selected"`, export and copy take every selected row in the current sort, also those a filter hides. `labels.selectionAnnouncement(selectedCount, hiddenCount)` is told how many of the selected rows the filter hides. The label packs say only how many are selected, so write your own to say both.
- **What select-all covers** (§8.165, P100-T2). Every row the filter leaves, on every page, unless `selectAllScope="page"` limits it to the page on screen. Rows it does not cover stay as they were. `labels.selectAll` may be a function of the row count, so its name can say how many rows it selects.
- **Sorted by a hidden column** (§8.166, P100-T3). `labels.hiddenSort(header, direction)` gives a sentence shown above the rows (`p.data-grid-hidden-sort`) and read as part of the table's description, for each sorted column that is hidden. Without it, nothing on screen says what orders the rows.
- **Rows that stay put while they are updated** (§8.167, P100-T4). With `holdOrder`, new rows change values in place. Rows that arrive, would move or no longer pass the filter wait, and a removed row leaves at once. The `pendingRows` output (`{ added, moved, leaving }`) counts what waits. When the hold ends, the waiting rows take their places and focus stays on its record. A sort or search the person makes applies at once. It needs a `rowId` that reads a real key.
- **A batch of changes** (§8.168, P100-T5). `applyRowChanges(rows, { add, update, remove }, rowId)` makes a feed's changes in one step and returns `{ rows, added, updated, removed, skipped }`. A change it could not make is reported with its reason: `unknown-id`, `duplicate-id` or `no-id`. It never changes the rows you pass in.
