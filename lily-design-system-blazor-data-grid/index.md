# DataGrid (Blazor helper)

A reusable Blazor (.NET 11) headless **interactive data grid**. It composes
`LilyDesignSystem.Blazor.Headless`'s `DataTable` family — the same `role="grid"` container the headless catalog
ships, with zero behaviour built in — and adds sort, client-side filter, row selection, column
resize / visibility / reorder / pinning, pagination, WAI-ARIA APG Grid keyboard navigation,
inline cell editing, row virtualization, export to CSV / TSV / Excel and twelve cell types
(text, number, link, date, time, time with time zone, select, radio, person, file, rollup,
formula). Ships no CSS: every visual detail is the consumer's, via kebab-case class hooks.
Ported from the canonical [`@lilydesignsystem/svelte-data-grid`](../lily-design-system-svelte-data-grid/),
whose [spec](../lily-design-system-svelte-data-grid/spec/index.md) is the contract.

## When not to use

A data grid is not a spreadsheet. It edits one cell at a time, in rows your app owns. When people need to select and edit a
range of cells, write formulas that refer to other rows or to a range of cells, or insert rows and columns as they type,
use a spreadsheet library instead.

## Usage

```razor
@using LilyDesignSystem.Blazor.Helpers

<DataGrid Label="Users" Columns="columns" Rows="rows" SelectionMode="DataGridSelectionMode.Multiple"
          @bind-Selected="selected" Labels="labels" />

@code {
    private IReadOnlyList<string> selected = Array.Empty<string>();

    private static readonly DataGridColumn[] columns =
    {
        new() { Id = "name", Header = "Name", Sortable = true, Resizable = true },
        new() { Id = "email", Header = "Email", Sortable = true },
        new() { Id = "role", Header = "Role", Sortable = true, Hidable = true },
    };

    private static readonly DataGridRow[] rows =
    {
        new() { ["name"] = "Alice", ["email"] = "alice@example.com", ["role"] = "Admin" },
        new() { ["name"] = "Bob", ["email"] = "bob@example.com", ["role"] = "Editor" },
    };

    private static readonly DataGridLabels labels = new()
    {
        Search = "Search users",
        SelectAll = "Select all rows",
        SelectRow = name => $"Select {name}",
    };
}
```

## What is Blazor-specific

| Svelte                                                                            | Blazor                                                                                                                                                                                 |
| --------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `selected`, `filter`, `sort`, `columnOrder`, `page` (bindable)                    | `@bind-Selected`, `@bind-Filter`, `@bind-Sort`, `@bind-ColumnOrder`, `@bind-Page` (a value plus a `…Changed` `EventCallback`)                                                          |
| a row (`Record<string, unknown>`)                                                 | `DataGridRow`, a `Dictionary<string, object?>`; links are `DataGridLink`, zoned times `DataGridZonedTime`, people `DataGridPerson`, files `DataGridFile`                               |
| `onCellEdit`, `onFilesSelected`, `onFileRemove`, `onRowActivate`, `onExport`      | `OnCellEdit`, `OnFilesSelected`, `OnFileRemove`, `OnRowActivate` (`EventCallback`s), `OnExport`, and `ExportHandler` (a `Func<DataGridExport, bool>`: return `false` to stop the save) |
| `empty`, `footer`, column `cell`, `headerCell`, `avatar`, `personEditor` snippets | `Empty`, `Footer`, `DataGridColumn.Cell`, `HeaderCell`, `Avatar`, `PersonEditor` (`RenderFragment`s)                                                                                   |
| the closed string unions (`type`, `editor`, `pinned`, `align`, `aggregate`, …)    | enums (`DataGridCellType`, `DataGridEditor`, `DataGridPinned`, …)                                                                                                                      |
| `Intl.NumberFormat` / `Intl.DateTimeFormat` options                               | .NET format strings: `NumberFormat`, `DateFormat`, `TimeFormat` (a zone shows as its id, never a short name)                                                                           |
| `class`                                                                           | `CssClass`; extra attributes splat onto the root                                                                                                                                       |

Everything else — columns, labels, `rowId`, `selectionMode`, `pageSize`, `storageKey`, `mode`,
the keyboard model, the cell types, editing, export and virtualization — is as in the Svelte
reference. Every user-facing string is a `labels.*` prop (a label's presence gates the control it
names); nothing is hardcoded.

## Install

```sh
dotnet add package LilyDesignSystem.Blazor.DataGrid
```

Requires `LilyDesignSystem.Blazor.Headless`.

## Search, copy, keyboard and undo (0.10.0)

- Added search that matches every typed word in any order, ignoring case and diacritics (`SearchText`); Escape in the field clears it; `Labels.FilterAnnouncement` announces the count. The field carries the headless `search-input` class (written by hand, not composed).
- Added field search (`FilterField`, `FilterFieldChanged`, `Labels.SearchField`, `Labels.SearchAllFields`) and `RowFilter`.
- Added `EmptyValue` (and a column's own) with `data-empty` on every missing cell, and `Nulls` (`First` or `Last`) for where missing values sort.
- **Locale-aware sorting.** With a `Locale` (or a column's own), a column with no `Type` sorts text in that language's order: "Item 2" before "Item 10", an accented letter where the language puts it. Without one, text sorts by code point. A column's own `Compare` always wins.
- Added copy to the clipboard: `Labels.Copy` button, `Labels.CopyAnnouncement`, `Labels.CopyFailed`, `OnCopy`, `CopyHandler` (return `false` to take over).
- Added undo and redo of cell edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) through `OnCellEdit`, with `Labels.UndoAnnouncement` / `RedoAnnouncement`.
- **Never over a later change** (P98-T5): undo applies only while the cell still holds what the edit left and its column is still editable, and redo only while it holds what the undo left. Otherwise the step is dropped, `OnCellEdit` is not called, and `Labels.UndoSkipped` is announced when you give it. Write each edit into your rows in `OnCellEdit`, as the grid reads the cell's value from them.
- **A save that can fail** (P89-T1): give the grid a `CellEditHandler` (a `Func<DataGridCellEdit, Task>`) that saves the edit. While its task runs the cell is `aria-busy` and the editor stays open; `OnCellEdit` is raised only once it has succeeded, so update your rows there. If the task faults or is cancelled, as a request that times out is, the draft stays with `Labels.SaveFailed(header)`, and Enter tries again. Throw `DataGridSaveException` to give the person your own reason; the text of any other exception is never shown, so log it yourself. One save runs at a time, and `Labels.SavingEdit(header)` is announced while it does. Without a `CellEditHandler` nothing changes.
- **Which keys move a column** (§8.174, P89-T2): `Labels.ColumnMoveHint` is read as the description of each movable header, for example "Alt (Option on a Mac) and the left or right arrow key move this column". It is not shown on screen, so say it in your page too if people who use the keyboard without a screen reader need it. At either end, Alt+Arrow announces `Labels.ColumnMoveBlocked(header)` (§8.175). Without them, nothing says either.
- **A change of key** (tasks.md P98-T16). When `StorageKey` changes, the view saved under the new key replaces the one on screen; with none saved, the one on screen stays and is saved under the new key.
- Added PageUp / PageDown by ten rows (the rows in view when virtualized), type-ahead on the first cell, and right-to-left arrow keys through the `Direction` parameter (Blazor cannot read the DOM's `dir` without JS interop, so the consumer says). `GridMotion`, `Typeahead`, `EditHistory` and `SearchText` are public pure classes with the Svelte shared tests' vectors; the kanban board, Gantt chart and calendar reference this package and can use them.
- Added `Labels.Pagination`: the pager becomes a labelled `<nav>` landmark.

## Saved views, selection and live rows (Phase 100)

- **A saved view never hides a column for good** (§8.162, P100-T1). A hidden column in a saved view is dropped when the column is no longer `hidable`, or when `Labels.ColumnVisibility` is missing, because then no control could bring it back. A column that is hidden and stops being `hidable` is shown again.
- **What a restore did** (§8.163, P100-T6). `OnViewRestore` (`DataGridViewStateReport`: `Applied`, `Dropped`) says which parts of the view saved under `StorageKey` now apply and which were left out, each with its reason: `invalid`, `unknown-column`, `not-hidable`, `version` or `unreadable`. It is not called when nothing was saved.
- **"Selected" means every selected row** (§8.164, P100-T2). With `ExportScope` at `Selected`, export and copy take every selected row in the current sort, also those a filter hides. `Labels.SelectionAnnouncementWithHidden(selectedCount, hiddenCount)` is told how many of the selected rows the filter hides.
- **What select-all covers** (§8.165, P100-T2). Every row the filter leaves, on every page, unless `SelectAllScope="DataGridSelectAllScope.Page"` limits it to the page on screen. Rows it does not cover stay as they were. `Labels.SelectAllCount` is a function of the row count, so its name can say how many rows it selects.
- **Rows that could not be loaded** (§8.156, §8.157, §8.169, P91-T1). The `Failed` parameter (a `RenderFragment`) takes your words when the rows could not be loaded. They replace every row and the empty row, in one `role="alert"`, and the table carries `data-failed`, so a load that failed is never read as "no rows". The toolbar stays, so a retry control can sit there or in the words. The tab stop is on the header row until the rows are back.
- **Sorted by a hidden column** (§8.166, P100-T3). `Labels.HiddenSort(header, direction)` gives a sentence shown above the rows (`p.data-grid-hidden-sort`) and read as part of the table's description, for each sorted column that is hidden. Without it, nothing on screen says what orders the rows.
- **Rows that stay put while they are updated** (§8.167, P100-T4). With `HoldOrder`, new rows change values in place. Rows that arrive, would move or no longer pass the filter wait, and a removed row leaves at once. `OnPendingRows` (`DataGridPendingRows`: `Added`, `Moved`, `Leaving`) counts what waits. When the hold ends, the waiting rows take their places and focus stays on its record. A sort or search the person makes applies at once. It needs a `RowId` that reads a real key.
- **A batch of changes** (§8.168, P100-T5). `DataGridRowChanges.Apply(rows, rowId, add, update, remove)` makes a feed's changes in one step and returns the new rows, what was added, updated and removed, and what was skipped. A change it could not make is reported with its reason: `unknown-id`, `duplicate-id` or `no-id`. It never changes the rows you pass in.
- **Choices for a filter menu** (§8.179, P88-T4b). `DataGridFacets.Of(rows, column, locale)` returns `Values` (each different value as `Id`, `Label`, `Count` and `Value`, labelled and sorted as the column is), `Empty` (how many rows have none), and `Numbers` or `Dates` (the lowest and highest of a number or date column). Pass the rows your other filters leave, so each count says what choosing that value would show. For a `Select` field in the filter helper, write each as `new FilterOption(v.Id, v.Label)`. People and files are counted one by one, so filter those by `Id` yourself.
- **Server mode** (§8.180 to §8.183, P88-T1). `Processing="DataGridProcessing.Server"` shows `Rows` as your server filtered, sorted and paged them, in the order given. The search, headers and pager only report what the person asked for, for you to load by; the grid fetches nothing. `TotalRows` sets the pager and `aria-rowcount`, and says that `Rows` is one page; leave it out when `Rows` is everything the server found, and the grid pages them. Give a `RowId` that reads a real key, and set `Busy` as soon as you ask: a search is announced when its rows arrive, with `Labels.PageStatus`, and `Labels.FilterAnnouncement` is not used. Select-all, footer totals, exports and undo cover only the rows loaded, and `RowFilter`, `Compare`, `Nulls` and `HoldOrder` do nothing. When to use it, with measured numbers: [Client, virtualized or server](../lily-design-system-svelte-data-grid/index.md#client-virtualized-or-server).

Example, with a pause button (WCAG 2.2.2) and one summary for each update: [`e2e/harness/LiveWaitingList.svelte`](../lily-design-system-svelte-data-grid/e2e/harness/LiveWaitingList.svelte), in the Svelte package. Common problems and a manual check for custom cells: [Symptom, cause, fix](../lily-design-system-svelte-data-grid/index.md#symptom-cause-fix).
