# DataGrid (Svelte helper)

A reusable Svelte 5 headless **interactive data grid**. It composes
`@lilydesignsystem/svelte-headless`'s `DataTable` family — the same
`role="grid"` container the headless catalog ships, with zero
behaviour built in — and adds sort, client-side filter, row selection,
column resize/visibility, pagination, and full WAI-ARIA APG Grid
keyboard navigation on top of it. Ships no CSS: every visual detail is
the consumer's, via kebab-case class hooks.

Unlike `theme-picker`/`locale-picker`/`text-size-picker`/`motion-picker`,
this is not a page-header preference control — it is the first Lily
helper that depends on the headless layer rather than being
self-contained, composing `DataTable` the way `picker-bar` composes
its four wrapped pickers.

## When not to use

A data grid is not a spreadsheet. It edits one cell at a time, in rows your app owns. When people need to select and edit a
range of cells, write formulas that refer to other rows or to a range of cells, or insert rows and columns as they type,
use a spreadsheet library instead.

## Usage

```svelte
<script lang="ts">
  import DataGrid from "@lilydesignsystem/svelte-data-grid";
  import type { DataGridColumn } from "@lilydesignsystem/svelte-data-grid";

  const columns: DataGridColumn[] = [
    { id: "name", header: "Name", sortable: true, resizable: true },
    { id: "email", header: "Email", sortable: true, cell: emailCell },
    { id: "role", header: "Role", sortable: true, hidable: true },
  ];

  // $state.raw: the grid never mutates rows, so skip the deep proxy.
  // Update by assigning a new array, e.g. rows = [...rows, newRow].
  let rows = $state.raw([
    { id: "u1", name: "Alice", email: "alice@example.com", role: "Admin" },
    { id: "u2", name: "Bob", email: "bob@example.com", role: "Editor" },
  ]);

  let selected = $state<string[]>([]);
</script>

{#snippet emailCell({ value, formatted })}
  <a href={`mailto:${value}`}>{formatted}</a>
{/snippet}

<DataGrid
  label="User accounts"
  {columns}
  {rows}
  rowId={(row) => String(row.id)}
  selectionMode="multiple"
  bind:selected
  pageSize={25}
  storageKey="lily-user-grid"
  messages={{
    search: "Search accounts",
    columnVisibility: "Columns",
    columnVisibilityOption: (header) => `Show ${header}`,
    resizeHandle: (header) => `Resize ${header} column`,
    selectAll: "Select all rows",
    selectionColumn: "Select",
    selectRow: (label) => `Select ${label}`,
    previousPage: "Previous page",
    nextPage: "Next page",
    pageStatus: (page, pageCount, rowCount) => `Page ${page} of ${pageCount} (${rowCount} rows)`,
    pageAnnouncement: (page, pageCount) => `Page ${page} of ${pageCount}`,
    sortAnnouncement: (header, direction) => `${header} sorted ${direction}`,
    filterAnnouncement: (matches, total) => `${matches} of ${total} rows match`,
    selectionAnnouncement: (count) => `${count} rows selected`,
  }}
/>
```

## Props

See [spec/index.md §5](./spec/index.md#5-props) for the full table.
Required: `label`, `columns`, `rows`. Every optional `messages.*` field
gates the control it names — omit a label and that control simply
doesn't render (no baked-in English fallback).

## Behaviour

- **Sort**: single-column, tri-state (`ascending → descending → none`).
- **Filter**: client-side, case-insensitive substring match.
- **Selection**: `"none" | "single" | "multiple"`, two-way bindable.
- **Resize**: pointer drag or arrow keys on the column's resize handle. A resized column keeps its width, so give a wide grid a scroller (the
  themes do).
- **Visibility**: hiding a column removes its cells from the DOM.
- **Pagination**: client-side, via `pageSize`.
- **Keyboard**: WAI-ARIA APG Grid roving-tabindex — arrows move
  cell-to-cell and clamp, Home/End jump within the row,
  Ctrl+Home/Ctrl+End jump to the grid's ends, PageUp/PageDown page.
- **Row ids**: `rowId(row, index)` with `index` the row's position in
  `rows`, so ids survive sorting, filtering and paging. Pass a `rowId`
  that reads a real key if you replace `rows` with reordered data.
- **Cells**: a column's `cell` snippet receives `{ value, formatted,
row, column }`; `format` still drives the filter.
- **Interactive cells**: a `cell` snippet may hold links, buttons,
  inputs and selects. Keys pressed on such a widget are left alone
  (`Escape` returns focus to the cell); widgets are not tab stops until
  you `Enter` the cell, so Tab still leaves the grid in one step. `Enter`
  on a cell with no widget, or a click outside any widget, calls
  `onRowActivate(row, id)`.
- **Table mode**: `mode="table"` gives a plain `role="table"` with
  ordinary tab stops and no grid keyboard model — for data that is read,
  not navigated. Sort, filter, selection and paging work the same. For a
  streamlined preset that sets `mode="table"`, defaults columns to
  `sortable: true`, and accepts `emptyText` and `sortAnnouncement` directly,
  import `{ SortableTable } from "@lilydesignsystem/svelte-data-grid"`.
- **Column options**: `headerCell` (header content), `rowHeader`
  (`<th scope="row">`), `align`, `cellClass`, `cellAttrs`; grid props
  `rowClass`, `rowAttrs`, `empty`, `failed` (your words when the rows could not be loaded; replaces every row and `empty`, in one alert, never read as "no rows"), `footer` (inside a `<tfoot>`), `busy`
  (`aria-busy`), and `scroll` (the named `data-grid-scroll` region, on by
  default).
- **Sort order**: pass a column `compare`, e.g.
  `new Intl.Collator(locale).compare`, for locale-aware text; the grid
  picks no locale.
- **Large data**: hold `rows` in `$state.raw` (see
  [spec/index.md §6](./spec/index.md#6-behaviour)). Sorting reads each
  key once and filtering reuses one search index across keystrokes.
- **Persistence**: `storageKey` persists column widths, hidden
  columns, and sort — never row data or selection.

## Filtering and sorting (0.10.0)

- **`rowFilter(row)`** hides rows it rejects, combining with the text `filter` (both must pass).
- **Multi-column sort**: `thenBy` (bindable, with `onThenByChange`) holds further sort keys after `sort`. Shift+click on another sortable header adds it (ascending → descending → off); a plain click sets `sort` alone and clears `thenBy`. Each sort is read once per row per key and ties fall to the next key; missing values still sort last. Headers carry `aria-sort` for every key and `data-sort-order` (1 = primary) while more than one key is set; `messages.sortAnnouncement` announces the change.

## Export: copy to clipboard (0.10.0)

- **Copy to clipboard**: `messages.copy` names a button (`data-…-export-format="copy"`; for the kanban board, Gantt chart and calendar it also needs `messages.exportHeaders`, like the downloads) that puts exactly what a download would hold — the same rows, scope and order, header row first — on the clipboard as tab-separated text (`toClipboardText`: no byte-order mark, formula text defused), ready to paste into a spreadsheet. `copyToClipboard` uses the async Clipboard API and falls back to a `copy` event that carries the text (`execCommand("copy")`), so it also works in a modal dialog and never moves focus; it never throws. `messages.copyAnnouncement(rowCount)` is announced, `messages.copyFailed` when neither path worked, and `onCopy({ text, rowCount })` may return `false` to take over (nothing is copied).

## Keyboard: page keys and type-ahead (0.10.0)

- **Type-ahead**: letters typed in quick succession (within 700 ms) move the cursor to the next row whose cell text, in the column the cursor is in, starts with them (`findTypeaheadMatch`; the text is what the cell shows, ignoring case and diacritics). The same letter pressed again steps through the rows that start with it; a Ctrl, Alt or Meta key, and a prefix that matches nothing, do nothing. PageUp / PageDown already moved a page.

## In-place edit: validation, undo and redo (0.10.0)

- `validate` and `aria-invalid` on a refused cell were already there; undo and redo are new.
- **Undo and redo**: every accepted edit is remembered (the latest 100). Ctrl/Cmd+Z puts the earlier value back and Ctrl/Cmd+Shift+Z (or Ctrl+Y) re-applies one, both **through `onCellEdit`** with the restored value and the one it replaced — the consumer owns the data, so an undo is reported like an edit, and an undo is not itself recorded. A new edit ends the redo chain. Inside a field editor the browser's own undo is left alone; nothing happens in a `readonly` component or without `onCellEdit`. `messages.undoAnnouncement(header, text)` / `messages.redoAnnouncement(header, text)` are announced. The stacks are the pure `edit-history.ts` (`recordEdit`, `undoEdit`, `redoEdit`, `historyKey`).
- **A save that can fail** (P89-T1): return a promise from `onCellEdit`. The cell is `aria-busy` and its editor stays open until the promise settles. If it rejects, the draft stays, with `messages.saveFailed(header)` or your own reason when you reject with text, and Enter tries again. An `Error`'s message is never shown. One save runs at a time, and `messages.savingEdit(header)` is announced while it does. Set a time limit on a request that may never answer.
- **Never over a later change** (P80-T2): undo applies only while the cell still holds what the edit left, and redo only while it holds what the undo left. If the row changed since, by someone else or from outside, or its column can no longer be edited (P98-T5), the step is dropped, `onCellEdit` is not called, and `messages.undoSkipped(header)` is announced when you give it. Write each edit into your rows in `onCellEdit`, as the grid reads the cell's value from them.

## Defaults, locale, fields, labels and direction (0.10.0)

- **Empty values.** `emptyValue` (grid) and a column's own `emptyValue` give a missing value (`null`, `undefined` or `""`) visible text such as `"—"`; Lily ships none. The cell always carries `data-empty` for CSS, and an export is unaffected. `nulls` (`"last"` default, or `"first"`) says where missing values sort, in both directions.
- **Locale-aware sorting.** With a `locale` (or a column's own), plain text sorts with `Intl.Collator(locale, { numeric: true })` — "Item 2" before "Item 10", an accented letter with its base letter. Without a locale text sorts by code point, as before. A column's own `compare` always wins; typed columns keep their type's comparison.
- **Numbers typed in the reader's language** (tasks.md P80-T1). With a `locale` (or a column's own), a number editor is a text box with `inputmode="decimal"` that starts with the locale's decimal sign and reads what is typed with the locale's decimal and group signs, minus sign and digits (`parseLocaleNumber`): German "1,5" is 1.5, French "1 234,5" is 1234.5, Hindi "1,23,456.7" is 123456.7, and a "." is a decimal point too unless it sits where the locale's groups go. Without one it is the browser's number box, read as before. Pass a locale wherever people type numbers: the browser's number box follows the browser's language, not the page's, and drops a "1,5" it cannot read.
- **A saved view survives a change of shape** (tasks.md P80-T5). What `storageKey` restores is checked entry by entry (`readViewState`): a width that is not a positive number, an entry for a column the grid no longer has, and a sort that is not `{ columnId, direction }` are dropped, and the rest is kept; unreadable text is ignored without an error. The view is saved with `version: 1`. A view saved before versions has the same fields and is read as version 0; one from another version goes to `storageUpgrade(saved, version)`, which returns it in today's shape (checked like any saved view) or null to ignore it, and is ignored when there is no hook.
- **A change of key** (tasks.md P98-T16). When `storageKey` changes, the view saved under the new key replaces the one on screen; with none saved, the one on screen stays and is saved under the new key.
- **Field-specific search.** `filterField` (bindable, `onFilterFieldChange`) limits the text filter to one column; `messages.searchField` (the select's name) with `messages.searchAllFields` (its first option) shows the select, listing the filterable columns. Without a field the whole row is searched.
- **`movableColumns`** makes every column movable (Alt+Arrow on the header, or drag), unless a column's `movable` is `false`.
- **Which keys move a column** (§8.174, P89-T2): `messages.columnMoveHint` is read as the description of each movable header, for example "Alt (Option on a Mac) and the left or right arrow key move this column". It is not shown on screen, so say it in your page too if people who use the keyboard without a screen reader need it. At either end, Alt+Arrow announces `messages.columnMoveBlocked(header)` (§8.175). Without them, nothing says either.
- **Right-to-left.** The horizontal arrows are visual, so in a right-to-left layout (the nearest `dir`, else the computed direction) ArrowLeft goes to the next cell and ArrowRight to the previous, and Alt+Arrow moves a column the way the arrow points. Vertical keys, Home, End and the page keys do not change. The pure `isRtl` / `logicalKey` are exported.
- **Labels.** `DataGridMessages` is the one bundle of every string. What each feature needs is listed in `CONTROL_LABELS` (labels that _name a control_) and `ANNOUNCEMENT_LABELS` (live-region messages), and `requiredLabels(features)` / `missingLabels(features, labels)` compute it, so an app can assert in a test that its bundle for a locale is complete. In development the grid logs once, naming the labels its features call for that `messages` leaves out (`warnMissingLabels={false}` silences it; it never logs in production). Lily has no English fallback: a missing label is a control with no name or an announcement never made. `sortAnnouncement` receives the ARIA token (`ascending`, `descending`, `none`), which the bundle turns into its own words.
- **Row attributes.** `rowAttrs(row)` returns attributes spread onto each body row — the way to put test ids (`data-testid`), data attributes and other hooks on rows (`rowAttrs={(row) => ({ "data-testid": `row-${row.id}` })}`); `rowClass` does the same for classes, and a column's `cellAttrs` / `cellClass` for cells.

## Saved views, selection and live rows (Phase 100)

- **A saved view never hides a column for good** (§8.162, P100-T1). A hidden column in a saved view is dropped when the column is no longer `hidable`, or when `messages.columnVisibility` is missing, because then no control could bring it back. A column that is hidden and stops being `hidable` is shown again.
- **What a restore did** (§8.163, P100-T6). `onViewRestore({ applied, dropped })` says which parts of the view saved under `storageKey` now apply and which were left out, each with its reason: `invalid`, `unknown-column`, `not-hidable`, `version` or `unreadable`. It is not called when nothing was saved.
- **"Selected" means every selected row** (§8.164, P100-T2). With `exportScope="selected"`, export and copy take every selected row in the current sort, also those a filter hides. `messages.selectionAnnouncement(selectedCount, hiddenCount)` is told how many of the selected rows the filter hides. The label packs say only how many are selected, so write your own to say both.
- **What select-all covers** (§8.165, P100-T2). Every row the filter leaves, on every page, unless `selectAllScope="page"` limits it to the page on screen. Rows it does not cover stay as they were. `messages.selectAll` may be a function of the row count, so its name can say how many rows it selects.
- **Sorted by a hidden column** (§8.166, P100-T3). `messages.hiddenSort(header, direction)` gives a sentence shown above the rows (`p.data-grid-hidden-sort`) and read as part of the table's description, for each sorted column that is hidden. Without it, nothing on screen says what orders the rows.
- **Rows that stay put while they are updated** (§8.167, P100-T4). With `holdOrder`, new rows change values in place. Rows that arrive, would move or no longer pass the filter wait, and a removed row leaves at once. `onPendingRows({ added, moved, leaving })` counts what waits. When the hold ends, the waiting rows take their places and focus stays on its record. A sort or search the person makes applies at once. It needs a `rowId` that reads a real key.
- **A batch of changes** (§8.168, P100-T5). `applyRowChanges(rows, { add, update, remove }, rowId)` makes a feed's changes in one step and returns `{ rows, added, updated, removed, skipped }`. A change it could not make is reported with its reason: `unknown-id`, `duplicate-id` or `no-id`. It never changes the rows you pass in.
- **Choices for a filter menu** (§8.179, P88-T4). `columnFacets(rows, column, locale)` returns `{ values, empty, min, max }`: each different value as `{ id, label, count, value }`, labelled and sorted as the column is, how many rows have none, and the lowest and highest of a number or date column. Pass the rows your other filters leave, so each count says what choosing that value would show. `values` can be the `options` of a `select` field in the `filter` helper. People and files are counted one by one, so filter those by `id` yourself.

Example, with a pause button (WCAG 2.2.2) and one summary for each update: [`e2e/harness/LiveWaitingList.svelte`](e2e/harness/LiveWaitingList.svelte).

## Pager landmark (0.10.0)

`messages.pagination` names the pager: it then renders as a `<nav>` landmark (the headless `PaginationNav`, keeping the `data-grid-pagination` class) instead of a plain `<div>`, so a screen-reader user can jump to it. Optional — without it nothing changes.

## Search (0.10.0)

`search` (bindable; the field renders when `messages.search` names it) narrows the rows: every word must appear, in any order, ignoring case and diacritics. Every word must appear somewhere in the row (any order, any filterable cells), ignoring case and diacritics; `filterText` still sets a column's text. No match highlighting: cells are rendered by their cell type, so the grid marks nothing inside them. See spec §18.

## Client, virtualized or server

| Your rows                                                      | Use                                                                                              |
| -------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| All of them fit in one download, up to about 10,000            | The default. The grid filters, sorts and pages them; add `pageSize` if people prefer pages.      |
| All of them fit in one download, past about 10,000 on one page | `virtualize`: only the rows in view are drawn.                                                   |
| Too many to download, or the person may not hold them all      | `processing="server"`: your server filters, sorts and pages, and the grid shows what it returns. |

What was measured (Apple M4 Max, a plain grid; [BENCHMARKS.md](../BENCHMARKS.md) has the method):

- **Scrolling, in Chromium.** Every row drawn: no dropped frames to 16,000 rows, 2 to 4% dropped at 24,000 and about 7% at 32,000 with
  the CPU slowed four times. Virtualized: none dropped at 100,000 rows.
- **The grid's own work, in jsdom, which has no layout or paint.** Building 1,000 rows in full took about 1,000 ms and 10,000 virtualized
  rows about 19 ms. Three sorts of 10,000 virtualized rows took about 71 ms.
- **Resizing a column, in Chromium.** 50 columns by 1,000 rows, every row drawn: each step of the drag takes about 60 ms, some 10 frames a
  second. 50 columns by 200 rows take about 11 ms, and 1,000 virtualized rows about 2 ms.

Rich cells and slower devices reach these limits sooner, so measure your own.

### Server mode

The grid never fetches. Bind what the person asks for, load by it, and give back one page and the total:

```svelte
<script lang="ts">
  let filter = $state("");
  let sort = $state({ columnId: "", direction: "none" });
  let page = $state(1);
  let rows = $state.raw([]);
  let totalRows = $state(0);
  let busy = $state(true);
  let error = $state(false);

  $effect(() => {
    const request = new AbortController();
    busy = true;
    loadPatients({ filter, sort, page }, request.signal).then(
      (answer) => {
        ({ rows, totalRows } = answer);
        busy = error = false;
      },
      () => {
        if (request.signal.aborted) return; // a later question replaced this one
        busy = false;
        error = true;
      },
    );
    return () => request.abort();
  });
</script>

<DataGrid
  label="Patients"
  processing="server"
  {columns}
  {rows}
  {totalRows}
  {busy}
  {messages}
  rowId={(row) => String(row.id)}
  pageSize={25}
  bind:filter
  bind:sort
  bind:page
  failed={error ? couldNotLoad : undefined}
/>
```

- **Give `rowId`.** Without it a row's id is its place on the page, so a ticked row on page 1 is another person on page 2. The grid
  warns in development.
- **Set `busy` as soon as you ask.** The table is then `aria-busy`, and a search is announced only when its rows arrive, with
  `messages.pageStatus`. `messages.filterAnnouncement` is not used: the grid does not know how many rows there are without the search.
- **Drop late answers.** The signal above stops a slow answer to "a" replacing the answer to "ann". Wait for a pause in typing before you
  ask, if each request costs much.
- **Only the loaded page is here.** Select-all, a footer's totals, the exports and undo cover the rows in `rows`. Name select-all for the
  page, take totals from the server, and return `false` from `onExport` or `onCopy` to export the whole set yourself.
- **Leave `totalRows` out** when the server filters and sorts but returns every row it found: the grid then pages them.
- `rowFilter`, a column's `compare`, `nulls` and `holdOrder` do nothing here. Those choices are the server's.

## Export formulas and file columns

`exportFormulas` (`.xlsx` only): a `formula` column's cells keep the live expression with the result cached, so a spreadsheet user keeps the formula; CSV and TSV always carry the result. A `file` column calls `onFilesSelected({ rowId, row, columnId, files })` with the `File` objects the person chose and `onFileRemove({ rowId, row, columnId, fileId })` when a remove button is pressed. Lily uploads nothing: the consumer does, then updates `rows`.

## Symptom, cause, fix

Each was reproduced in this package before it was written down (2026-12-26).

| Symptom                                                 | Cause                                                                                              | Fix                                                                                                                                 |
| ------------------------------------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| No search field, no row checkboxes, no Edit button      | The label that names the control is not in `messages`, and a control with no name is not rendered. | Add the label, or load a [label pack](../spec/label-packs/index.md). In development, the console names the labels that are missing. |
| Another record becomes the selected one after a refresh | No `rowId`, so a row's id is its position, and a row added at the top moves every other one.       | `rowId={(row) => String(row.id)}`, reading a real key.                                                                              |
| An edited cell goes back to its old value               | `onCellEdit` does not write to `rows`. The grid shows your data and never changes it.              | Write the value into `rows` in `onCellEdit`.                                                                                        |
| Sorting thousands of rows is slow                       | `rows` is in `$state`, which wraps every row in a proxy. 20,000 rows took about twice as long.     | `let rows = $state.raw([...])`, replaced and not mutated.                                                                           |

## Check your own cells by hand

The grid's tests do not cover what a column's `cell` renders. Check each kind once:

- **Keyboard only.** Reach the cell with the arrow keys, press Enter to go in, use every control, and press Escape to come back.
- **Screen reader.** The cell is read with its column header, and each control in it says which row it is for.
- **200% zoom.** Nothing in the cell is cut off or covers its neighbour.
- **Not colour alone.** A status, a change or a warning is also in words, or in an icon with a text alternative.

## Non-goals (v1)

Row grouping, fetching data, drag-to-reorder rows. (Virtualization, in-place editing, column reorder, pinning, aggregates, copy export and server-side sort, filter and pagination, once listed here, have shipped.) See
[spec/index.md §9](./spec/index.md#9-non-goals) for why each is out —
mostly because it requires real layout/scroll ownership that conflicts
with this package staying headless.

---

Lily™ and Lily Design System™ are trademarks.
