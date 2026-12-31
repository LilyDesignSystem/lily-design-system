# DataGrid — Specification (Blazor helper)

Canonical contract for `LilyDesignSystem.Blazor.DataGrid`, ported from the canonical
[`@lilydesignsystem/svelte-data-grid`](../../lily-design-system-svelte-data-grid/spec/index.md)
(the reference implementation; see [spec/helpers/index.md § data-grid contract](../../spec/helpers/index.md)
for the cross-catalog contract). Same behaviour, Blazor idioms. Where this file is silent the Svelte spec decides:
markup (its §4), behaviour (§6), accessibility (§7), non-goals (§9), cell editing and virtualization (§13),
export (§14, and [excel-export](../../lily-design-system-svelte-data-grid/spec/excel-export/index.md)) and the twelve
[cell types](../../lily-design-system-svelte-data-grid/spec/cell-types/index.md).

## 1. Purpose

A headless interactive data grid over `LilyDesignSystem.Blazor.Headless`'s unmodified `DataTable` family. It owns state and
behaviour; it ships no CSS and no English.

## 2. Composition

`DataGrid` renders `DataTable`, `DataTableHead`, `DataTableBody`, `DataTableFoot`, `DataTableRow`, `DataTableTH` and
`DataTableTD` from `LilyDesignSystem.Blazor.Headless` (a real dependency, never vendored). `CellTypes.cs` and `ExportData.cs` implement
the cell and export rules in C#. `GridPipeline.cs` handles column order, filtering, stable sorting, paging, windowing
and scroll-to-reveal. Replacing `RowId` refreshes the ids from the original row positions without rebuilding formatted cells.
`GridState.cs` calculates the next sort, selection, column order, widths and pinned offsets. The select-all checkbox
reflects the rows covered by its current scope, including changes to the filter, page or selection from the parent.
The grid updates the range anchor and live announcements before awaiting callbacks so a late completion cannot
restore an older selection anchor or announcement.

`GridEditing.cs` prepares drafts, parses them and compares held values for edits, undo and redo. It snapshots
person lists in order so an in-place change is detected even when the list instance stays the same.

## 3. Blazor idioms

- **Parameters.** The five bindable values are a parameter plus a `…Changed` `EventCallback`; unbound, the grid owns the value. Notifications are `EventCallback`s; `ExportHandler` is a `Func` because it must return `false` to stop the save.
- **Rows and values.** A row is a `DataGridRow` (a dictionary); typed values are records (`DataGridLink`, `DataGridZonedTime`, `DataGridPerson`, `DataGridFile`). A civil date can be `"YYYY-MM-DD"`, `DateOnly` or the calendar day of a `DateTime`. The native date editor starts with that day in ISO format. The default parser keeps the original value when the day is unchanged, returns an ISO string for a new day and returns `null` when cleared.
- **Stored civil dates and times** use ASCII digits. Years must fit `DateOnly` (0001 through 9999), including partial
  dates. Invalid values remain visible as supplied. Invalid times have no zoned sort key.
- **Formatting.** There is no `Intl`: a `Locale` is a .NET culture name, and `NumberFormat`, `DateFormat`, `TimeFormat` are .NET format strings. A time zone shows as its id (.NET has no short zone names). With no locale a value shows as stored.
- **Numbers typed in the reader's language** (tasks.md P80-T1). With a `Locale` (or a column's own), a number editor is a text box with `inputmode="decimal"` that starts with the locale's decimal sign and reads what is typed with the culture's decimal and group signs, minus sign and native digits (`CellTypes.ParseLocaleNumber`): German "1,5" is 1.5, French "1 234,5" is 1234.5, Hindi "1,23,456.7" is 123456.7, and a "." is a decimal point too unless it sits where the locale's groups go. Without one it is the browser's number box, read as before. Pass a locale wherever people type numbers: the browser's number box follows the browser's language, not the page's, and drops a "1,5" it cannot read.
- **An open number editor** keeps the input type and locale it started with. Changes to the grid or column locale take effect on the next edit. The built-in parser reads the editor's signed exponent notation (for example, `1.234e-7`) with a decimal point in every locale. Clearing the field yields `null`. A non-finite result keeps the draft open with `aria-invalid`, even on a column with no explicit type. It never enters undo history or triggers an edit callback.
- **An edit interrupted by a refresh** (§8.160). Enter, blur and custom person editors check the current row and column before parsing or validating. A locked cell closes with the cancellation announcement. If the value changed since editing started, the grid keeps the newer value and announces `EditConflict(header)` when supplied, falling back to `EditCancelAnnouncement(header)`. Neither case reports an edit or records history.
- **Delayed person lookups** (§8.161). Each opening of an editor has its own commit and cancel callbacks. Once that edit ends, those callbacks have no effect, even if the same cell is open again.
- **A saved view survives a change of shape** (tasks.md P80-T5). What `storageKey` restores is checked entry by entry (`DataGridViewStates.Read`): a width that is not a positive number, an entry for a column the grid no longer has, and a sort that is not `{ columnId, direction }` are dropped, and the rest is kept; unreadable text is ignored without an error. The view is saved with `version: 1`. A view saved before versions has the same fields and is read as version 0; one from another version goes to `StorageUpgrade(saved, version)`, which returns it in today's shape (checked like any saved view) or null to ignore it, and is ignored when there is no hook.
- **Focus.** Focus moves are calls by id to `wwwroot/grid-dom.js`, deferred to `OnAfterRenderAsync`, as in KanbanBoard and DateTimePicker.
- **Leaving a cell editor** (§8.176, §8.177, tasks.md P89-T1g). The focus follows the Svelte reference. The press is watched on the root element, on the server and without a script: a commit waits for `mouseup`, which the browser follows with the click before anything is drawn again, or for `mouseleave`, `contextmenu` or `dragstart`. The root listens only while an editor is open. A consumer's own handler for one of these events on the grid replaces them all, and an edit is then saved on the press. Focus and checkbox events name the record, not the row's place, since they can come from a row as it was drawn before it moved.
- **What Blazor cannot do** (each is a documented deviation from the Svelte reference): a key event carries no target element, so the grid cannot tell a key pressed on a cell from one pressed on a widget inside it (the grid's own editors stop their keys; a consumer's widgets in a cell are ordinary tab stops and there is no cell-entering model); a handler cannot conditionally `preventDefault`, so an arrow key may also scroll the page; the resize handle is keyboard-only; a time-zone editor commits on Enter (focus leaving the pair is not observable); the file input is `InputFile` (`IBrowserFile`, no `File` objects, dropping is the browser's own); an input method's Enter is `Process`, which is how composition is ignored.

## 4. Acceptance criteria

§8.1–§8.119 are the Svelte reference's clauses, each exercised in this package's tests with the same section number
(the `export-data` tests §8.57–§8.66, §8.78 and §8.115 run unchanged). The tests are bUnit `[Fact]`s named `Section_8_n_…`; the clauses that need a key-event target, pointer capture, `File` objects or `Intl` are not ported (see § 3).

## 5. Relationship to the headless layer

Depends on `LilyDesignSystem.Blazor.Headless` as a regular dependency. The project references `lily-design-system-blazor-headless` as a `ProjectReference`; `dotnet pack` turns it into a NuGet dependency.

## 6. Release notes

See [CHANGELOG.md](../CHANGELOG.md). 0.9.0 is the first release: it is at the version of the Svelte package it ports.

## Search, copy, keyboard and undo (0.10.0)

- Added search that matches every typed word in any order, ignoring case and diacritics (`SearchText`); Escape in the field clears it; `Labels.FilterAnnouncement` announces the count. The field carries the headless `search-input` class (written by hand, not composed).
- Added field search (`FilterField`, `FilterFieldChanged`, `Labels.SearchField`, `Labels.SearchAllFields`) and `RowFilter`.
- Added `EmptyValue` (and a column's own) with `data-empty` on every missing cell, and `Nulls` (`First` or `Last`) for where missing values sort.
- Added copy to the clipboard: `Labels.Copy` button, `Labels.CopyAnnouncement`, `Labels.CopyFailed`, `OnCopy`, `CopyHandler` (return `false` to take over).
- Added undo and redo of cell edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) through `OnCellEdit`, with `Labels.UndoAnnouncement` / `RedoAnnouncement`.
- **Never over a later change** (P98-T5): undo applies only while the cell still holds what the edit left and its column is still editable, and redo only while it holds what the undo left. Otherwise the step is dropped, `OnCellEdit` is not called, and `Labels.UndoSkipped` is announced when you give it. Write each edit into your rows in `OnCellEdit`, as the grid reads the cell's value from them.
- Added PageUp / PageDown by ten rows (the rows in view when virtualized), type-ahead on the first cell, and right-to-left arrow keys through the `Direction` parameter (Blazor cannot read the DOM's `dir` without JS interop, so the consumer says). `GridMotion`, `Typeahead`, `EditHistory` and `SearchText` are public pure classes with the Svelte shared tests' vectors; the kanban board, Gantt chart and calendar reference this package and can use them.
- Added `Labels.Pagination`: the pager becomes a labelled `<nav>` landmark.

## Saved views, selection and live rows (Phase 100)

Criteria §8.162–§8.168, tasks.md P100-T1 to P100-T6.

- **A saved view never hides a column for good** (§8.162, P100-T1). A hidden column in a saved view is dropped when the column is no longer `hidable`, or when `Labels.ColumnVisibility` is missing, because then no control could bring it back. A column that is hidden and stops being `hidable` is shown again.
- **What a restore did** (§8.163, P100-T6). `OnViewRestore` (`DataGridViewStateReport`: `Applied`, `Dropped`) says which parts of the view saved under `StorageKey` now apply and which were left out, each with its reason: `invalid`, `unknown-column`, `not-hidable`, `version` or `unreadable`. It is not called when nothing was saved.
- **A change made before the view is read is kept** (P108-T10). The view is read after the first render. A sort, or a column hidden, moved or resized before the read comes back, stands; the rest of the saved view is restored, and nothing is saved over it until then.
- **Saved-view errors reach the app** (P108-T14). A script that cannot read or write the view, and an error in the app's `OnViewRestore` or `SortChanged` handler, are not caught. A full or blocked storage is ignored by the script, and prerendering and a lost circuit by the module loader.
- **"Selected" means every selected row** (§8.164, P100-T2). With `ExportScope` at `Selected`, export and copy take every selected row in the current sort, also those a filter hides. `Labels.SelectionAnnouncementWithHidden(selectedCount, hiddenCount)` is told how many of the selected rows the filter hides.
- **What select-all covers** (§8.165, P100-T2). Every row the filter leaves, on every page, unless `SelectAllScope="DataGridSelectAllScope.Page"` limits it to the page on screen. Rows it does not cover stay as they were. `Labels.SelectAllCount` is a function of the row count, so its name can say how many rows it selects.
- **Sorted by a hidden column** (§8.166, P100-T3). `Labels.HiddenSort(header, direction)` gives a sentence shown above the rows (`p.data-grid-hidden-sort`) and read as part of the table's description, for each sorted column that is hidden. Without it, nothing on screen says what orders the rows.
- **Rows that stay put while they are updated** (§8.167, P100-T4). With `HoldOrder`, new rows change values in place. Rows that arrive, would move or no longer pass the filter wait, and a removed row leaves at once. `OnPendingRows` (`DataGridPendingRows`: `Added`, `Moved`, `Leaving`) counts what waits. When the hold ends, the waiting rows take their places and focus stays on its record. A sort or search the person makes applies at once. It needs a `RowId` that reads a real key.
- **A batch of changes** (§8.168, P100-T5). `DataGridRowChanges.Apply(rows, rowId, add, update, remove)` makes a feed's changes in one step and returns the new rows, what was added, updated and removed, and what was skipped. A change it could not make is reported with its reason: `unknown-id`, `duplicate-id` or `no-id`. It never changes the rows you pass in.
