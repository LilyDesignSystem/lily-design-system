# Changelog — DataGrid (Nunjucks)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** committing a half-typed number, date or time ("12e", a date with its day removed) no longer saves a blank over the value. The editor stays open and marked invalid, with `messages.invalidValue`.
- **Fixed:** importing the package in Node, where Nunjucks renders, no longer throws `HTMLElement is not defined` (tasks.md P73-T2).

## 0.12.2 — 2026-12-29

- The code is unchanged from 0.12.1. Released straight to npm `latest`.

## 0.12.1 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).

## 0.12.0 — 2026-12-27

- **Fixed:** resizing a column did nothing on screen when the columns were too wide to fit together. A resized column now also has its width as `min-width`, so the table scrolls (Svelte spec §8.184; tasks.md P88-T6).
- **Added:** server mode. `processing="server"` shows `rows` as your server filtered, sorted and paged them, and `totalRows` sets the pager and `aria-rowcount`. The grid still fetches nothing (Svelte spec §8.180–§8.183; tasks.md P88-T1b).
- **Added:** the macro takes `processing`, `totalRows`, `page`, `sort` and `filter`.
- **Changed:** `pagechange` is no longer sent with 1 when a search changes and the page is 1 already.
- **Fixed:** a `rowId` set after `rows` is used. The rows kept their positions as ids until `rows` or `columns` was set again.
- **Added:** `columnFacets(rows, column, locale)` lists a column's different values with their labels and counts, how many rows have none, and the lowest and highest of a number or date column, for building a filter menu (tasks.md P88-T4).
- **Fixed:** a sort button, a checkbox, a resize handle, or a button or link of yours in a cell keeps the focus when the grid is drawn anew. Before, a mouse click on one dropped the focus to the page, and a column could be resized by only one key press at a time (tasks.md P89-T1h).
- **Added:** `labels.columnMoveHint` tells a screen reader which keys move a column, on each movable header, and `labels.columnMoveBlocked` announces that a column is already at the end (tasks.md P89-T2).
- **Fixed:** `savingEdit`, `saveFailed`, `undoSkipped` and `editConflict` given as templates threw when the grid called them.
- **Added:** a save that can fail. The `onCellEdit` property may return a promise; the cell is `aria-busy` and its editor stays open until it settles, and a rejection keeps the draft and shows `labels.saveFailed` or your own reason. `labels.savingEdit` is announced meanwhile (tasks.md P89-T1).
- **Changed:** an `onCellEdit` that is already `async` is now waited for. Before, its edit closed at once and was announced as made, even when the save then failed.
- **Fixed:** new rows that arrive while someone types in a cell no longer take the focus out of its editor or move the caret.
- **Added:** the `failed` property of the element `initDataGrid` returns (a function returning a `Node` or a string, called once; set it to `undefined` when the rows are there) takes your words when the rows could not be loaded. They replace every row and the empty row, in one `role="alert"`, and the table carries `data-failed`, so a load that failed is never read as "no rows" (tasks.md P91-T1).
- **Fixed:** A saved view no longer hides a column that the person cannot show again.
- **Fixed:** Exporting or copying the selected rows takes every selected row, including rows a filter hides.
- **Fixed:** Focus stays on its record when new rows change the order, and typing in the search field no longer loses its focus to the grid.
- **Added:** The `holdOrder` property of the element `initDataGrid` returns keeps rows in place while they are updated, and the `pendingrows` event (`detail` is `{ added, moved, leaving }`) counts what waits.
- **Added:** `labels.hiddenSort`, with `{header}` and `{direction}`, says what orders the rows when that column is hidden.
- **Added:** The macro's `selectAllScope="page"` limits select-all to the page. `labels.selectAll` may be a template, `"Select all {rowCount} rows"`, and the selection announcement is told how many selected rows a filter hides.
- **Added:** The `viewrestore` event (`detail` is `{ applied, dropped }`) reports what a saved view applied and what was left out.
- **Added:** `applyRowChanges(rows, { add, update, remove }, rowId)` applies a batch of row changes and reports what it skipped.
- **Fixed:** a click on a sort button, a checkbox or another row while a cell was being edited could be lost, or reach another record, because the edit was saved on the press. It is saved just before the control acts (tasks.md P89-T1f).
- **Changed:** leaving a cell editor with Tab or a click no longer pulls the focus back to the cell. Enter and Escape still give it to the cell.
- **Fixed:** a page button or toolbar control keeps the focus when the grid is drawn anew.

## 0.11.3 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Numeric edits retain their starting locale and reject invalid numbers. Stale edits can no longer overwrite refreshed values or locked cells.
- **Fixed:** Cancelling a column drag stops the resize and releases the pointer listeners.
- **Fixed:** Column ordering now ranks each ID once and retains the first occurrence of duplicate IDs.
- **Fixed:** Zoned time comparisons reuse sort keys and preserve reference years below 100.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).
- **Fixed:** changing `storageKey` did not load the view saved under the new key, and saved the old key's view over it (tasks.md P98-T16).

## 0.11.2 — 2026-12-24

- **Fixed (accessibility):** Enter on a cell whose first control is disabled, hidden or inert goes to the next one that takes focus. A cell with none left is no longer marked entered, and Enter activates its row (tasks.md P98-T10).
- **Fixed:** a Shift-click selected the wrong rows when the grid was sorted, filtered or given new rows after the first click, because the start of the range was kept as a place, not as a row (tasks.md P98-T4).
- **Fixed:** undo and redo wrote to a column that could no longer be edited. The step is now dropped, as it is when the cell changed since (tasks.md P98-T5).

## 0.11.1 — 2026-12-10

- Fixed: a real date in a year below 100 was reported as not a date (tasks.md P65-T22).
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- Fixed: a `time-zone` value near a clock change was ordered, and exported as UTC, an hour out (P65-T14). The offset is now the
  one in force at that instant, and a time the clocks showed twice is the first of the two.
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).
- **Added:** count labels may be plural forms, as a label pack gives them, chosen with `labels.pluralCategories` (tasks.md P87-T13). The 2026-12-18 label packs need this version.

## 0.11.0 — 2026-10-18

- Added (the client runtime is the HTML element): the footer receives `allRows` (every row that passes the filter) and an `aggregate(columnId, kind)` reduction over them, so a footer total does not change with the page; a pinned column gets `--data-grid-pinned-offset` (px) from the widths of the pinned columns before it, for `inset-inline-start` / `-end`; `storageKey` also remembers `columnOrder`. Ported from the Svelte package.
- Works with the label packs: `nunjucksLabelsFor()` (see `shared/label-packs/index.md`) gives the macro `labels` and, for the data grid, the `sortAnnouncement` object the client now accepts, keyed by direction.

## 0.10.0 — 2026-10-17

- Added `labels.pagination`: the pager becomes a labelled `<nav>` landmark, the headless `PaginationNav` (without it the pager is the plain `<div>` it was). The search field is the headless `SearchInput`.
- Now composed from the headless layer: the search field is the headless `SearchInput` (the `search-input` / `mark` base classes join the existing `*-search` / `*-match` hooks, so the 57 themes style them too). Keyboard movement (arrows, Home/End, page keys, right-to-left) comes from the shared `grid-navigation` module.
- Added `emptyValue` (and a column's own) with `data-empty`, `nulls` (first or last), locale-aware sorting of plain text (`Intl.Collator`, numeric), field-specific search (`filterField`, `labels.searchField`), `movableColumns`, right-to-left arrow keys (`isRtl`, `logicalKey`), and a missing-label check (`requiredLabels`, `missingLabels`, a development warning, `warnMissingLabels`). Documented `rowAttrs`.
- Added undo and redo of cell edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) through `onCellEdit`.
- Added type-ahead to the grid keyboard.
- Added copy to the clipboard (`labels.copy`, `copyAnnouncement`, `copyFailed`, `onCopy`; `toClipboardText`, `copyToClipboard`).
- Added `rowFilter` and multi-column sort (`thenBy`, Shift+click).
- Search: every word must appear (any order), ignoring case and diacritics; typed field text is searched; matches are highlighted with `<mark>` (not in the data grid's cells); `labels.searchAnnouncement(matches, total)`; Escape clears.
- Ported from the Svelte 0.10.0; the pure modules come from `shared/` (`bin/sync-shared-modules`).

## 0.9.0 — 2026-10-16

Initial release, at the version of the canonical
[`@lilydesignsystem/svelte-data-grid`](../lily-design-system-svelte-data-grid/) it ports (the contract is that
package's `spec/index.md`): sort, filter, selection, resize, visibility, reorder and pinning, pagination, APG Grid
keyboard navigation, inline cell editing, row virtualization, export to CSV / TSV / Excel (`.xlsx` with optional live
formulas), and all twelve cell types. Nunjucks idioms: skeleton table + JSON config macro, template-string labels, client runtime.
