# Changelog — DataGrid (React)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** committing a half-typed number, date or time ("12e", a date with its day removed) no longer saves a blank over the value. The editor stays open and marked invalid, with `messages.invalidValue`.

## 0.12.2 — 2026-12-29

- The code is unchanged from 0.12.1. Released straight to npm `latest`.

## 0.12.1 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).

## 0.12.0 — 2026-12-27

- **Fixed:** resizing a column did nothing on screen when the columns were too wide to fit together. A resized column now also has its width as `min-width`, so the table scrolls (Svelte spec §8.184; tasks.md P88-T6).
- **Added:** server mode. `processing="server"` shows `rows` as your server filtered, sorted and paged them, and `totalRows` sets the pager and `aria-rowcount`. The grid still fetches nothing (Svelte spec §8.180–§8.183; tasks.md P88-T1b).
- **Changed:** `onPageChange` is no longer called with 1 when a search changes and the page is 1 already.
- **Added:** `columnFacets(rows, column, locale)` lists a column's different values with their labels and counts, how many rows have none, and the lowest and highest of a number or date column, for building a filter menu (tasks.md P88-T4).
- **Added:** `labels.columnMoveHint` tells a screen reader which keys move a column, on each movable header, and `labels.columnMoveBlocked` announces that a column is already at the end (tasks.md P89-T2).
- **Added:** a save that can fail. `onCellEdit` may return a promise; the cell is `aria-busy` and its editor stays open until it settles, and a rejection keeps the draft and shows `labels.saveFailed` or your own reason. `labels.savingEdit` is announced meanwhile (tasks.md P89-T1).
- **Changed:** an `onCellEdit` that is already `async` is now waited for. Before, its edit closed at once and was announced as made, even when the save then failed.
- **Added:** the `failed` prop (a node; `null`, `false` and `""` mean no failure) takes your words when the rows could not be loaded. They replace every row and the empty row, in one `role="alert"`, and the table carries `data-failed`, so a load that failed is never read as "no rows" (tasks.md P91-T1).
- **Fixed:** A saved view no longer hides a column that the person cannot show again.
- **Fixed:** Exporting or copying the selected rows takes every selected row, including rows a filter hides.
- **Fixed:** Focus stays on its record when new rows change the order, and typing in the search field no longer loses its focus to the grid.
- **Added:** `holdOrder` keeps rows in place while they are updated, and `onPendingRows({ added, moved, leaving })` counts what waits.
- **Added:** `labels.hiddenSort(header, direction)` says what orders the rows when that column is hidden.
- **Added:** `selectAllScope="page"` limits select-all to the page. `labels.selectAll` may be a function of the row count, and the selection announcement is told how many selected rows a filter hides.
- **Added:** `onViewRestore({ applied, dropped })` reports what a saved view applied and what was left out.
- **Added:** `applyRowChanges(rows, { add, update, remove }, rowId)` applies a batch of row changes and reports what it skipped.
- **Fixed:** a click on a sort button, a checkbox or another row while a cell was being edited could be lost, or reach another record, because the edit was saved on the press. It is saved just before the control acts (tasks.md P89-T1f).
- **Changed:** leaving a cell editor with Tab or a click no longer pulls the focus back to the cell. Enter and Escape still give it to the cell.
- **Fixed:** after Enter, when the saved edit moved its row, the focus went to the record that took its place. It stays on the record that was edited (tasks.md P89-T1f).

## 0.11.5 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Numeric edits retain their starting locale and reject invalid numbers. Stale edits can no longer overwrite refreshed values or locked cells.
- **Fixed:** Cancelling a column drag stops the resize and releases the pointer listeners.
- **Fixed:** Column ordering now ranks each ID once and retains the first occurrence of duplicate IDs.
- **Fixed:** Zoned time comparisons reuse sort keys and preserve reference years below 100.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).

## 0.11.4 — 2026-12-24

- **Fixed (accessibility):** Enter on a cell whose first control is disabled, hidden or inert goes to the next one that takes focus. A cell with none left is no longer marked entered, and Enter activates its row (tasks.md P98-T10).
- **Fixed:** a Shift-click selected the wrong rows when the grid was sorted, filtered or given new rows after the first click, because the start of the range was kept as a place, not as a row (tasks.md P98-T4).
- **Fixed:** undo and redo wrote to a column that could no longer be edited. The step is now dropped, as it is when the cell changed since (tasks.md P98-T5).

## 0.11.3 — 2026-12-10

- Fixed: a real date in a year below 100 was reported as not a date (tasks.md P65-T22).
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- Fixed: a `time-zone` value near a clock change was ordered, and exported as UTC, an hour out (P65-T14). The offset is now the
  one in force at that instant, and a time the clocks showed twice is the first of the two.
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).

## 0.11.2 — 2026-11-06

- Depends on `react-headless` ^0.8.0.

## 0.11.1 — 2026-11-05

- Depends on `react-headless` ^0.7.0.

## 0.11.0 — 2026-10-18

- Added: the footer receives `allRows` (every row that passes the filter) and an `aggregate(columnId, kind)` reduction over them, so a footer total does not change with the page; a pinned column gets `--data-grid-pinned-offset` (px) from the widths of the pinned columns before it, for `inset-inline-start` / `-end`; `storageKey` also remembers `columnOrder`. Ported from the Svelte package.

## 0.10.0 — 2026-10-17

- Added `labels.pagination`: the pager becomes a labelled `<nav>` landmark, the headless `PaginationNav` (without it the pager is the plain `<div>` it was). The search field is the headless `SearchInput`.
- Ported from the Svelte 0.10.0: `emptyValue` (and a column's own) with `data-empty`, `nulls`, locale-aware sorting of plain text, field-specific search (`filterField`, `labels.searchField`), `movableColumns`, right-to-left arrow keys, the missing-label check (`requiredLabels`, `missingLabels`, `warnMissingLabels`), undo and redo of cell edits, type-ahead, copy to the clipboard, `rowFilter`, multi-column sort (`thenBy`, Shift+click), and multi-word, diacritic-blind search with Escape to clear.
- The shared pure modules now come from `shared/` (`bin/sync-shared-modules`).

## 0.9.0 — 2026-10-16

- Added the five remaining cell types, ported from the Svelte 0.9.0: `time-zone`, `person` (`avatar`, `personEditor` render props), `file` (`onFilesSelected`, `onFileRemove`; nothing is uploaded), `rollup` (read-only, `aggregate` / `reduce` / `relation`) and `formula` (the consumer's `evaluate`; no engine, no string evaluation). Rollup and formula results are computed once per row each time `rows` or `columns` change. New exports: `aggregateValues`, `isZonedTime`, `isValidTimeZone`, `zonedMinutes`, `peopleOf`, `personName`, `filesOf`.
- Also built, ported from the Svelte 0.9.0: `time-zone` `exportUtc` (with `labels.exportUtcHeader` and a `referenceDate`), person `exportAs: "email"`, files dropped on an editable file cell, and `exportFormulas` (`.xlsx` keeps `<f>` with the result cached; CSV and TSV carry the result). `export-data.ts` is again a copy of the Svelte module.

## 0.8.0 — 2026-10-16

- Added `column.type`, ported from the Svelte 0.8.0: `"text" | "number" | "link" | "date" | "time" | "select" | "radio"`, a bundle of defaults for `format`, `compare`, `filterText`, `exportValue`, `align` and `editor` plus each type's markup; your own props win. `data-cell-type` on the header and cells. New column props `locale`, `options`, `sortBy`, `exportAs`, `numberFormat`, `dateFormat`, `timeFormat`, `filterText`; a grid `locale` prop (never defaulted).
- link renders an `<a>` for `http:`, `https:`, `mailto:`, `tel:` and relative addresses only (anything else is text); date and time render `<time datetime>`; select edits with a native `<select>`; radio renders a `fieldset` of radios and commits on change. Typed values are checked on commit (`labels.invalidValue`).
- Exported `cell-types.ts` helpers: `resolveColumn`, `safeHref`, `linkParts`, `linkLabel`, `isCivilDate`, `isCivilTime`, `civilDateToDate`, `isInvalidForType`.

## 0.7.0 — 2026-10-16

- Added export to CSV, TSV and Excel (.xlsx), ported from the Svelte 0.7.0: `labels.exportCsv` / `exportTsv` / `exportExcel` gate one button each inside a group named by `labels.export`; the file holds the visible, `exportable` columns for the filtered, sorted rows across every page (`exportScope="selected"` for the selected rows only). `exportFilename`, `column.exportValue`, `column.exportable`, `onExport(file)` (return `false` to keep the grid from saving it), `labels.exportAnnouncement`.
- Fixed the cell editor committing when Enter confirmed an input-method (IME) candidate: keys during composition (`isComposing`, or `keyCode` 229) are ignored.
- The writers are exported as pure functions (`toCsv`, `toTsv`, `toDelimited`, `toXlsx`, `exportBlob`, `exportFilename`, `downloadBlob`, `cellText`, `columnName`, `zipStore`, `crc32`), the same dependency-free module as the Svelte package.

## 0.6.0 — 2026-10-16

- Added inline cell editing, ported from the Svelte 0.6.0: `column.editable` (with `editor: "text" | "number"`, `parse`, `validate`), F2 or Enter on a focused cell, a double click, or the `labels.editCell` button; Enter commits, Escape cancels, leaving the field commits; `onCellEdit({ rowId, row, columnId, value, previous })`, the grid never mutates `rows`; `validate` keeps the cell in edit mode with `aria-invalid`. Labels: `cellEditor`, `editAnnouncement`, `editCancelAnnouncement`, `editError`.
- Added row virtualization: `virtualize: { rowHeight, height, overscan? }` renders only the rows in view (plus the roving tab stop's row) between `.data-grid-spacer` rows; `aria-rowcount` and every row's `aria-rowindex` are always set. Keyboard focus scrolls the target row into view.

## 0.5.0 — 2026-10-14

- Added column reordering (`column.movable`, `columnOrder`, `onColumnOrderChange`, `labels.columnMoveAnnouncement`; Alt+ArrowLeft/Right or header drag) and `column.pinned` (`data-pinned`), ported from the Svelte 0.5.0.

## 0.4.0 — 2026-10-13

Initial release, at the version of the canonical
[`@lilydesignsystem/svelte-data-grid`](../lily-design-system-svelte-data-grid/)
it ports (the contract is that package's `spec/index.md`). Translated to
React 19 idioms: hooks instead of runes; a controlled prop (`selected`,
`filter`, `sort`, `page`) or its `default…` twin instead of two-way binding,
with `on…Change` callbacks (including a new `onPageChange`); render props
(`cell`, `headerCell`, `footer`, an `empty` node) instead of snippets;
`className` instead of `class`. Composes `@lilydesignsystem/react-headless`'s
`DataTable` family unmodified.
