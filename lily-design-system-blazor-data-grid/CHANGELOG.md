# Changelog — DataGrid (Blazor)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** in a number editor, typing "12e" wiped the box and Enter saved a blank over the value, and typing "-5" could leave "5". The box is no longer written over as you type, and a half-filled number, date or time is refused with `Labels.InvalidValue`.

## 0.13.1 — 2027-01-02

- **Fixed: a change made in the first moments is kept** (tasks.md P108-T10). The grid reads its saved view after the first
  render. A sort, a column hidden, moved or resized before that read came back was replaced by the saved view, on screen and
  in storage. The rest of the saved view is still restored. And a `StorageKey` changed while `OnViewRestore` runs no longer
  has the old key's view put over the new one.

- **Fixed: a saved view that cannot be read or written now says so** (tasks.md P108-T14). A script that could not be loaded,
  or an error in your `OnViewRestore` or `SortChanged` handler, was silently ignored there. It now reaches your app, as other
  script errors do. A full or blocked storage is still ignored.

## 0.13.0 — 2026-12-31

- **Fixed:** the grid works under a Content Security Policy without `'unsafe-eval'`. Moving focus, a saved view, virtual scrolling, the mixed select-all box and saving a file run from `grid-dom.js`, a static web asset of this package, not `eval`. A script error now reaches your app; it used to be hidden (tasks.md P108-T1).

## 0.12.2 — 2026-12-29

- Descending sort now reverses custom comparers that return `int.MinValue`.
- Changing `RowId` refreshes row identities. Select-all now tracks the current filter, page and selection, and delayed callbacks no longer reset the Shift-click anchor or repeat older announcements.
- Pending person edits and undo detect changes made inside the original list. Date editors display the calendar day of `DateOnly` and `DateTime` values and preserve unchanged values. Accepting an unchanged link keeps its record even without a label.

## 0.12.1 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).

## 0.12.0 — 2026-12-27

- **Fixed:** resizing a column did nothing on screen when the columns were too wide to fit together. A resized column now also has its width as `min-width`, so the table scrolls (Svelte spec §8.184; tasks.md P88-T6).
- **Added:** server mode. `Processing="DataGridProcessing.Server"` shows `Rows` as your server filtered, sorted and paged them, and `TotalRows` sets the pager and `aria-rowcount`. The grid still fetches nothing (Svelte spec §8.180–§8.183; tasks.md P88-T1b).
- **Changed:** `PageChanged` is no longer raised with 1 when a search changes and the page is 1 already.
- **Added:** `DataGridFacets.Of(rows, column, locale)` lists a column's different values with their labels and counts, how many rows have none, and the lowest and highest of a number or date column, for building a filter menu (tasks.md P88-T4b).
- **Fixed:** a column with no `Type` ignored `Locale` when it sorted, so "Ärlig" came after "Zorn" in German and "Item 10" before "Item 2". It now sorts in the language's order, as the other catalogs do; without a `Locale` nothing changes (tasks.md P88-T4b).
- **Fixed:** leaving a cell editor with Tab or a click no longer calls the focus back to the cell. A click made while editing reaches the record it was made on, though the save re-sorts the rows: the edit is saved when the button is released. Enter after an edit that moves its row keeps the focus on that record in Firefox and Safari too (tasks.md P89-T1g).
- **Added:** `Labels.ColumnMoveHint` tells a screen reader which keys move a column, on each movable header, and `Labels.ColumnMoveBlocked` announces that a column is already at the end (tasks.md P89-T2).
- **Added:** a save that can fail. `CellEditHandler` saves an edit; the cell is `aria-busy` and its editor stays open until its task ends, and a task that faults or is cancelled keeps the draft and shows `Labels.SaveFailed`, or your own reason from a `DataGridSaveException`. `OnCellEdit` is raised once the save has succeeded, and `Labels.SavingEdit` is announced meanwhile (tasks.md P89-T1).
- **Added:** the `Failed` parameter (a `RenderFragment`) takes your words when the rows could not be loaded. They replace every row and the empty row, in one `role="alert"`, and the table carries `data-failed`, so a load that failed is never read as "no rows" (tasks.md P91-T1).
- **Fixed:** A saved view no longer hides a column that the person cannot show again.
- **Fixed:** Exporting or copying the selected rows takes every selected row, including rows a filter hides.
- **Added:** `HoldOrder` keeps rows in place while they are updated, and `OnPendingRows` (`DataGridPendingRows`: `Added`, `Moved`, `Leaving`) counts what waits. Focus stays on its record when rows move.
- **Added:** `Labels.HiddenSort(header, direction)` says what orders the rows when that column is hidden.
- **Added:** `SelectAllScope="DataGridSelectAllScope.Page"` limits select-all to the page. `Labels.SelectAllCount` is a function of the row count, and `Labels.SelectionAnnouncementWithHidden(selectedCount, hiddenCount)` is told how many selected rows a filter hides.
- **Added:** `OnViewRestore` (`DataGridViewStateReport`: `Applied`, `Dropped`) reports what a saved view applied and what was left out.
- **Added:** `DataGridRowChanges.Apply(rows, rowId, add, update, remove)` applies a batch of row changes and reports what it skipped.

## 0.11.4 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Numeric edits retain their starting locale and reject invalid numbers. Stale edits can no longer overwrite refreshed values or locked cells.
- **Fixed:** Keyboard resizing handles extreme column widths.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with an `ArgumentException` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).
- **Fixed:** changing `StorageKey` did not load the view saved under the new key, and saved the old key's view over it (tasks.md P98-T16).

## 0.11.3 — 2026-12-24

- **Fixed:** a Shift-click selected the wrong rows when the grid was sorted, filtered or given new rows after the first click, because the start of the range was kept as a place, not as a row (tasks.md P98-T4).
- **Fixed:** undo and redo overwrote a value someone else had changed since the edit. A step is now dropped, and `Labels.UndoSkipped` announced when given, when the cell no longer holds what the step left or its column can no longer be edited (tasks.md P98-T5).

## 0.11.2 — 2026-12-10

- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- Fixed: a `time-zone` value near a clock change was ordered, and exported as UTC, an hour out (P65-T14). The offset is now the
  one in force at that instant, and a time the clocks showed twice is the first of the two.
- Table mode passes `tabindex` = null to each cell, so a plain table keeps no roving tab stop now that `DataTableTD` writes its own `tabindex` (P49-T15).
- **Added:** `LabelPack` reads plural forms in every function label, and `PluralCategory(count)` (tasks.md P87-T13). The 2026-12-18 label packs need this version: an older one leaves those labels null.

## 0.11.1 — 2026-11-24

- Targets .NET 11 (`net11.0`); the previous release targeted .NET 10.

## 0.11.0 — 2026-10-18

- Added: `DataGridFooterContext` gains `AllRows` and `Total(columnId, kind)` (every row that passes the filter; existing two-argument construction still compiles); a pinned column gets `--data-grid-pinned-offset` (px) from the widths of the pinned columns before it; `StorageKey` also remembers `ColumnOrder`. Ported from the Svelte package.
- `LabelPack` (`LabelPacks.cs`): loads a label pack (the JSON files in `shared/label-packs`) and builds `DataGridLabels` with `ToDataGridLabels()`. The kanban, calendar, Gantt and filter packages add `ToKanbanLabels()`, `ToCalendarLabels()`, `ToGanttLabels()` and `ToFilterLabels()`. A key the pack lacks leaves its label null.

## 0.10.0 — 2026-10-17

- Added search that matches every typed word in any order, ignoring case and diacritics (`SearchText`); Escape in the field clears it; `Labels.FilterAnnouncement` announces the count. The field carries the headless `search-input` class (written by hand, not composed).
- Added field search (`FilterField`, `FilterFieldChanged`, `Labels.SearchField`, `Labels.SearchAllFields`) and `RowFilter`.
- Added `EmptyValue` (and a column's own) with `data-empty` on every missing cell, and `Nulls` (`First` or `Last`) for where missing values sort.
- Added copy to the clipboard: `Labels.Copy` button, `Labels.CopyAnnouncement`, `Labels.CopyFailed`, `OnCopy`, `CopyHandler` (return `false` to take over).
- Added undo and redo of cell edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) through `OnCellEdit`, with `Labels.UndoAnnouncement` / `RedoAnnouncement`.
- Added PageUp / PageDown by ten rows (the rows in view when virtualized), type-ahead on the first cell, and right-to-left arrow keys through the `Direction` parameter (Blazor cannot read the DOM's `dir` without JS interop, so the consumer says). `GridMotion`, `Typeahead`, `EditHistory` and `SearchText` are public pure classes with the Svelte shared tests' vectors; the kanban board, Gantt chart and calendar reference this package and can use them.
- Added `Labels.Pagination`: the pager becomes a labelled `<nav>` landmark.
- Not yet ported from the Svelte package: multi-column sort (`thenBy`), locale-aware text sort, the missing-label check, and composition from the headless layer.

## 0.9.0 — 2026-10-16

Initial release, at the version of the canonical
[`@lilydesignsystem/svelte-data-grid`](../lily-design-system-svelte-data-grid/) it ports (the contract is that
package's `spec/index.md`): sort, filter, selection, resize, visibility, reorder and pinning, pagination, APG Grid
keyboard navigation, inline cell editing, row virtualization, export to CSV / TSV / Excel (`.xlsx` with optional live
formulas), and all twelve cell types. Blazor idioms: bindable parameters with `…Changed` callbacks, enums for the closed unions, .NET format strings in place of `Intl`.
