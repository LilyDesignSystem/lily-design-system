# Changelog — @lilydesignsystem/solid-data-grid

Changes to this package, newest first. The monorepo's [CHANGELOG.md](https://github.com/LilyDesignSystem/lily-design-system/blob/main/CHANGELOG.md) records every change to the whole
system, with its reasoning.

## Unreleased

- **Fixed:** committing a half-typed number, date or time ("12e", a date with its day removed) no longer saves a blank over the value. The editor stays open and marked invalid, with `messages.invalidValue`.
- **Fixed:** the type declarations name each file they import in full. Under TypeScript's `nodenext` or `node16` they could not be
  followed, and with `skipLibCheck` the props were `any` with no error (tasks.md P109-T1).
- **Changed:** a step of a column resize updates only that column's cells: widths are a store, not one signal. In a production build in Chromium (Apple M4 Max), a step at 1,000 rows by 50 columns takes 27 ms in place of 234, and 0.8 ms in place of 5.5 virtualized. An app that does not already use Solid stores ships about 8 KB more, gzipped (tasks.md P88-T6c).

## 0.2.2 — 2026-12-29

- The code is unchanged from 0.2.1. Released straight to npm `latest`.

## 0.2.1 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).

## 0.2.0 — 2026-12-27

- **Fixed:** resizing a column did nothing on screen when the columns were too wide to fit together. A resized column now also has its width as `min-width`, so the table scrolls (Svelte spec §8.184; tasks.md P88-T6).
- **Added:** server mode. `processing="server"` shows `rows` as your server filtered, sorted and paged them, and `totalRows` sets the pager and `aria-rowcount`. The grid still fetches nothing (Svelte spec §8.180–§8.183; tasks.md P88-T1b).
- **Changed:** `onPageChange` is no longer called with 1 when a search changes and the page is 1 already.
- **Added:** `columnFacets(rows, column, locale)` lists a column's different values with their labels and counts, how many rows have none, and the lowest and highest of a number or date column, for building a filter menu (tasks.md P88-T4).
- **Fixed:** new rows no longer take the focus off a sort button or a resize handle: the header is kept, not drawn anew (tasks.md P89-T1h).
- **Added:** `labels.columnMoveHint` tells a screen reader which keys move a column, on each movable header, and `labels.columnMoveBlocked` announces that a column is already at the end (tasks.md P89-T2).
- **Added:** a save that can fail. `onCellEdit` may return a promise; the cell is `aria-busy` and its editor stays open until it settles, and a rejection keeps the draft and shows `labels.saveFailed` or your own reason. `labels.savingEdit` is announced meanwhile (tasks.md P89-T1).
- **Changed:** an `onCellEdit` that is already `async` is now waited for. Before, its edit closed at once and was announced as made, even when the save then failed.
- **Added:** the `failed` prop (an element; `null`, `false` and `""` mean no failure) takes your words when the rows could not be loaded. They replace every row and the empty row, in one `role="alert"`, and the table carries `data-failed`, so a load that failed is never read as "no rows" (tasks.md P91-T1).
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
- **Fixed:** typing in a text cell kept only the last letter, because each key selected the text again (tasks.md P89-T1f).
- **Fixed:** sorting moved the values but not the row elements, so a row's checkbox, focus or widget could end up on another record. Rows now move with their record.
- **Fixed:** after Enter, when the saved edit moved its row, the focus went to the record that took its place. It stays on the record that was edited.

## 0.1.3 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Numeric edits retain their starting locale and reject invalid numbers. Stale edits can no longer overwrite refreshed values or locked cells.
- **Fixed:** Cancelling a column drag stops the resize and releases the pointer listeners.
- **Fixed:** Column ordering now ranks each ID once and retains the first occurrence of duplicate IDs.
- **Fixed:** Zoned time comparisons reuse sort keys and preserve reference years below 100.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).

## 0.1.2 — 2026-12-24

- **Fixed (accessibility):** Enter on a cell whose first control is disabled, hidden or inert goes to the next one that takes focus. A cell with none left is no longer marked entered, and Enter activates its row (tasks.md P98-T10).
- **Fixed:** a Shift-click selected the wrong rows when the grid was sorted, filtered or given new rows after the first click, because the start of the range was kept as a place, not as a row (tasks.md P98-T4).
- **Fixed:** undo and redo wrote to a column that could no longer be edited. The step is now dropped, as it is when the cell changed since (tasks.md P98-T5).

## 0.1.1 — 2026-12-10

- Fixed: a real date in a year below 100 was reported as not a date (tasks.md P65-T22).
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- Fixed: a `time-zone` value near a clock change was ordered, and exported as UTC, an hour out (P65-T14). The offset is now the
  one in force at that instant, and a time the clocks showed twice is the first of the two.
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).

## 0.1.0 — 2026-11-18

- First release. The Solid port of the Svelte helper. Solid 19 headless data grid (sort, filter, select, resize, paginate over DataTable).

---

Lily™ and Lily Design System™ are trademarks.
