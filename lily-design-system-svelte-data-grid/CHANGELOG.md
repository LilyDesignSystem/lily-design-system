# Changelog — DataGrid (Svelte)

All notable changes to this helper are documented in this file. The
format is loosely based on [Keep a Changelog](https://keepachangelog.com/)
and the project follows [Semantic Versioning](https://semver.org/).

## Unreleased

- **Fixed:** committing a half-typed number, date or time ("12e", a date with its day removed) no longer saves a blank over the value. The editor stays open and marked invalid, with `messages.invalidValue`.
- **Fixed:** the built files name each file they import in full (`./search-text.js`). Without the extension webpack and Node refused them; Vite did not (tasks.md P73-T2).

- **Changed:** no more `use:` actions, which Svelte 5.62 deprecates. Behaviour and the `svelte` peer, `^5.29.0`, are unchanged (tasks.md P99-T14).
- **Added:** `SortableTable`, a preset over `DataGrid`: `mode="table"`, every column sortable unless it says otherwise, `emptyText` and `sortAnnouncement`.

## 0.13.2 — 2026-12-29

- The code is unchanged from 0.13.1. Released straight to npm `latest`.

## 0.13.1 — 2026-12-28

- **Fixed:** .xlsx export: a sheet that would be named `History` is named `Sheet1`. Excel keeps that name for itself (tasks.md P65-T24).

## 0.13.0 — 2026-12-27

- **Changed:** resizing a column in a grid that draws every row takes about half the time per step (Svelte spec §8.185; tasks.md P88-T6b).
- **Fixed:** resizing a column did nothing on screen when the columns were too wide to fit together. A resized column now also has its width as `min-width`, so the table scrolls (Svelte spec §8.184; tasks.md P88-T6).
- **Added:** server mode. `processing="server"` shows `rows` as your server filtered, sorted and paged them, and `totalRows` sets the pager and `aria-rowcount`. The grid still fetches nothing (spec §8.180–§8.183; tasks.md P88-T1).
- **Added:** `onPageChange(page)`, as the React grid has. `index.md` says when to use the default, `virtualize` or server mode, with measured numbers (tasks.md P88-T5).
- **Added:** `columnFacets(rows, column, locale)` lists a column's different values with their labels and counts, how many rows have none, and the lowest and highest of a number or date column, for building a filter menu (tasks.md P88-T4).
- **Added:** `messages.columnMoveHint` tells a screen reader which keys move a column, on each movable header, and `messages.columnMoveBlocked` announces that a column is already at the end (tasks.md P89-T2).
- **Added:** a save that can fail. `onCellEdit` may return a promise; the cell is `aria-busy` and its editor stays open until it settles, and a rejection keeps the draft and shows `messages.saveFailed` or your own reason. `messages.savingEdit` is announced meanwhile (spec §8.170–§8.173; tasks.md P89-T1).
- **Changed:** an `onCellEdit` that is already `async` is now waited for. Before, its edit closed at once and was announced as made, even when the save then failed.
- **Fixed:** With `failed` set while `rows` still held rows, a key press could leave the grid with no tab stop. It stays on the header row (spec §8.169).
- **Added:** a development warning when `labels` is passed: the prop is now `messages`. It used to land on the root element in silence.
- **Fixed:** the warning about missing words says `messages`, not the old `labels`.
- **Fixed:** A saved view no longer hides a column that the person cannot show again.
- **Fixed:** Exporting or copying the selected rows takes every selected row, including rows a filter hides.
- **Fixed:** Focus stays on its record when new rows change the order, and typing in the search field no longer loses its focus to the grid.
- **Added:** `holdOrder` keeps rows in place while they are updated, and `onPendingRows({ added, moved, leaving })` counts what waits.
- **Added:** `messages.hiddenSort(header, direction)` says what orders the rows when that column is hidden.
- **Added:** `selectAllScope="page"` limits select-all to the page. `messages.selectAll` may be a function of the row count, and the selection announcement is told how many selected rows a filter hides.
- **Added:** `onViewRestore({ applied, dropped })` reports what a saved view applied and what was left out.
- **Added:** `applyRowChanges(rows, { add, update, remove }, rowId)` applies a batch of row changes and reports what it skipped.
- **Fixed:** a click on a sort button, a checkbox or another row while a cell was being edited could be lost, or reach another record, because the edit was saved on the press. It is saved just before the control acts (tasks.md P89-T1f).
- **Changed:** leaving a cell editor with Tab or a click no longer pulls the focus back to the cell. Enter and Escape still give it to the cell.

## 0.12.2 — 2026-12-25

- **Fixed:** Excel exports preserve dates outside 1900–9999 as ISO text and keep whole Unicode characters when shortening worksheet names.
- **Fixed:** Numeric edits retain their starting locale and reject invalid numbers. Stale edits can no longer overwrite refreshed values or locked cells.
- **Fixed:** Cancelling a column drag stops the resize and releases the pointer listeners.
- **Fixed:** Column ordering now ranks each ID once and retains the first occurrence of duplicate IDs.
- **Fixed:** Zoned time comparisons reuse sort keys and preserve reference years below 100.

- **Fixed:** exports: CSV, TSV and copied text defuse a cell that starts with a line feed or a full-width `＝`, `＋`, `－` or `＠`. In .xlsx, text such as `_x0041_` and a carriage return come back as they were, an apostrophe at either end of the sheet name is dropped, and a text over 32,767 characters, the most a cell holds, is refused with a `RangeError` naming the cell; Excel called the whole file damaged (tasks.md P99-T11).
- **Fixed:** changing `storageKey` did not load the view saved under the new key, and saved the old key's view over it (tasks.md P98-T16).

## 0.12.1 — 2026-12-24

- **Fixed (accessibility):** Enter on a cell whose first control is disabled, hidden or inert goes to the next one that takes focus. A cell with none left is no longer marked entered, and Enter activates its row (tasks.md P98-T10).
- **Fixed:** a Shift-click selected the wrong rows when the grid was sorted, filtered or given new rows after the first click, because the start of the range was kept as a place, not as a row (tasks.md P98-T4).
- **Fixed:** undo and redo wrote to a column that could no longer be edited. The step is now dropped, as it is when the cell changed since (tasks.md P98-T5).
- **Fixed:** without the async Clipboard API (plain HTTP, for example), a copy inside a modal dialog put nothing on the clipboard and was announced as done; the earlier text stayed there. It now copies, and a copy on the page no longer drops keyboard focus. `copyToClipboard` resolves true only when the text was put on the clipboard (tasks.md P99-T2).

## 0.12.0 — 2026-12-17

- **Added:** a `failed` snippet, the consumer's words when the rows could not be loaded. It replaces every row and the `empty` row, in one `role="alert"`, and the table carries `data-failed`, so a load that failed is never read as "no rows" (spec §8.156, §8.157; tasks.md P91-T1, from OpenEMR #15827).
- **Breaking:** the `labels` prop is renamed `messages`, and its type `DataGridLabels` → `DataGridMessages` (tasks.md P87-T5). The words a component shows are messages in ICU, FormatJS and Paraglide terms, and `labels` read as visible labels only. No alias: change `labels={…}` to `messages={…}`.
- **Breaking:** the `svelte` peer is `^5.29.0` (was `^5.0.0`). The packages use `$props.id()` (5.20) and `{@attach}` (5.29), so an older Svelte 5 never worked; the range now says so (P87-T11).

## 0.11.4 — 2026-12-15

- **Fixed:** `DataGrid`'s element ids come from `$props.id()`, so they are the same on the server and in the browser and hydrate. A module-level counter ran on across server requests while the browser started again at 1, breaking `id`, `aria-controls` and `aria-activedescendant` from the second request on (tasks.md P86-T1).

## 0.11.3 — 2026-12-10

- Fixed: a real date in a year below 100 was reported as not a date (tasks.md P65-T22).
- Fixed: a quotation mark in a sheet name made the `.xlsx` workbook malformed (P65-T17).
- Fixed: a `time-zone` value near a clock change was ordered, and exported as UTC, an hour out (P65-T14). The offset is now the
  one in force at that instant, and a time the clocks showed twice is the first of the two.

## 0.11.2 — 2026-11-06

- Depends on `svelte-headless` ^0.8.0.

## 0.11.1 — 2026-11-05

- Depends on `svelte-headless` ^0.7.0.

## 0.11.0 — 2026-10-18

- The `footer` snippet also receives `allRows` (every row passing the filter, across pages) and `aggregate(columnId, kind)` for totals over them, not only the current page.
- A pinned column gets `--data-grid-pinned-offset` (the widths of the pinned columns before it, in px) for `inset-inline-start` / `-end`, once those widths are known.
- `storageKey` also remembers `columnOrder`.
- Tested: empty values in a number column show `emptyValue`, carry `data-empty` and are ignored by sums.

## 0.10.0 — 2026-10-17

- Added `labels.pagination`: the pager becomes a labelled `<nav>` landmark, the headless `PaginationNav` (without it the pager is the plain `<div>` it was). The search field is the headless `SearchInput`.
- Now composed from the headless layer: the search field is the headless `SearchInput` (the `search-input` / `mark` base classes join the existing `*-search` / `*-match` hooks, so the 57 themes style them too). Keyboard movement (arrows, Home/End, page keys, right-to-left) comes from the shared `grid-navigation` module.
- Added `emptyValue` (and a column's own) with `data-empty`, `nulls` (first or last), locale-aware sorting of plain text (`Intl.Collator`, numeric), field-specific search (`filterField`, `labels.searchField`), `movableColumns`, right-to-left arrow keys (`isRtl`, `logicalKey`), and a missing-label check (`requiredLabels`, `missingLabels`, a development warning, `warnMissingLabels`). Documented `rowAttrs`.
- Added undo and redo of cell edits (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z / Ctrl+Y) through `onCellEdit`.
- Added type-ahead to the grid keyboard.
- Added copy to the clipboard (`labels.copy`, `copyAnnouncement`, `copyFailed`, `onCopy`; `toClipboardText`, `copyToClipboard`).
- Added `rowFilter` and multi-column sort (`thenBy`, Shift+click).
- Search: every word must appear (any order), ignoring case and diacritics; typed field text is searched; matches are highlighted with `<mark>` (not in the data grid's cells); `labels.searchAnnouncement(matches, total)`; Escape clears.

## 0.9.0 — 2026-10-16

- Added the five remaining cell types: `time-zone` (`{ time, timeZone }`, shown in the zone it was stated in, ordered by the UTC minute at the consumer's `referenceDate`, edited with a time field and a `timeZones` select), `person` (names as text, `maxPeople` + `labels.morePeople`, decorative `avatar` snippet, a `personEditor` snippet given `{ value, commit, cancel }`), `file` (names, safe links, `formatSize`, a native file input that reports `File` objects through `onFilesSelected` and a remove button through `onFileRemove`; the grid uploads nothing), `rollup` (`aggregate` or `reduce` over a `relation`, read-only with `aria-readonly`, `labels.rollupDescription` on the header) and `formula` (the consumer's `evaluate(expression, { row, rows, columnId })`; Lily ships no engine and evaluates no string; errors are text with `data-error`; the editor shows the expression).
- Results of a rollup and a formula are computed once per row each time `rows` or `columns` change. New exports: `aggregateValues`, `isZonedTime`, `isValidTimeZone`, `zonedMinutes`, `peopleOf`, `personName`, `filesOf`.
- Also built what the first 0.9.0 cut left out: `time-zone` `exportUtc` (an extra UTC time-of-day export column at `referenceDate`, headed by `labels.exportUtcHeader`), person `exportAs: "email"`, drag-and-drop of files onto an editable file cell (reported through `onFilesSelected`, like the input), and `exportFormulas` (an `.xlsx` formula cell keeps `<f>expression</f>` with the result cached; CSV and TSV carry the result). `export-data.ts` gains the `ExportFormula` cell value and `isExportFormula`; the cell-types module gains `zonedUtcTime`.

## 0.8.0 — 2026-10-16

- Added `column.type`: `"text" | "number" | "link" | "date" | "time" | "select" | "radio"`, a bundle of defaults for `format`, `compare`, `filterText`, `exportValue`, `align` and `editor` plus each type's markup; your own props win. `data-cell-type` on the header and cells. New column props `locale`, `options`, `sortBy`, `exportAs`, `numberFormat`, `dateFormat`, `timeFormat`, `filterText`; a grid `locale` prop (never defaulted: with none, values show as stored).
- link renders an `<a>` for `http:`, `https:`, `mailto:`, `tel:` and relative addresses only (anything else, `javascript:` included, is text); `external` adds `target="_blank"` `rel="noopener noreferrer"` and `labels.opensInNewTab`. date and time render `<time datetime>`; select edits with a native `<select>` (grouped options); radio renders a `fieldset` of radios named per row and column and commits on change. Typed values are checked on commit (`labels.invalidValue`).
- Exported `cell-types.ts` helpers: `resolveColumn`, `safeHref`, `linkParts`, `linkLabel`, `isCivilDate`, `isCivilTime`, `civilDateToDate`, `isInvalidForType`. A civil date now writes without a time of day in CSV/TSV.

## 0.7.0 — 2026-10-16

- Added export to CSV, TSV and Excel (.xlsx). `labels.exportCsv` / `exportTsv` / `exportExcel` gate one button each inside a group named by `labels.export`; the file holds the visible, `exportable` columns for the filtered, sorted rows across every page (`exportScope="selected"` for the selected rows only). `exportFilename`, `column.exportValue`, `column.exportable`, `onExport(file)` (return `false` to keep the grid from saving it), `labels.exportAnnouncement`.
- Fixed the cell editor committing when Enter confirmed an input-method (IME) candidate: keys during composition (`isComposing`, or `keyCode` 229) are now ignored, so Enter does not commit and Escape does not cancel until composition ends.
- The writers are exported as pure functions for your own button or a server: `toCsv`, `toTsv`, `toDelimited`, `toXlsx`, `exportBlob`, `exportFilename`, `downloadBlob`, `cellText`, `columnName`, `zipStore`, `crc32`. The .xlsx writer has no dependencies (a stored ZIP of the workbook's XML parts) and is reproducible byte for byte.

## 0.6.0 — 2026-10-16

- Added inline cell editing: `column.editable` (with `editor: "text" | "number"`, `parse`, `validate`), F2 or Enter on a focused cell, a double click, or the `labels.editCell` button; Enter commits, Escape cancels, leaving the field commits; `onCellEdit({ rowId, row, columnId, value, previous })`, the grid never mutates `rows`; `validate` keeps the cell in edit mode with `aria-invalid`. Labels: `cellEditor`, `editAnnouncement`, `editCancelAnnouncement`, `editError`.
- Added row virtualization: `virtualize: { rowHeight, height, overscan? }` renders only the rows in view (plus the roving tab stop's row) between `.data-grid-spacer` rows; `aria-rowcount` and every row's `aria-rowindex` are always set. Keyboard focus scrolls the target row into view.

## 0.5.0 — 2026-10-14

- Added column reordering (`column.movable`: Alt+ArrowLeft/Right on a focused header, or dragging a header onto another; bindable `columnOrder`,
  `onColumnOrderChange`, `labels.columnMoveAnnouncement`) and `column.pinned` (`data-pinned="start" | "end"` for sticky CSS). Tests §8.40–§8.46.

## 0.4.0 — 2026-10-13

Rich cells. A grid whose cells can hold links, buttons, inputs and
badges, and plain tables that do not need a grid's keyboard model. All
additive: without the new options 0.3.0 behaviour is unchanged (§8.25–§8.34).

### Added

- **Real-browser tests** (`pnpm test:e2e`): Playwright in Chromium, Firefox and WebKit
  for focus and tab order of widgets in cells (§8.35). Dev-only; not published.

- **Interactive cell contents** (APG grid pattern). A key pressed on a
  link, button, input or select _inside_ a body cell is no longer
  intercepted: the caret moves, a select opens, a link follows. `Escape`
  returns focus to the cell. Widgets in body cells are `tabindex="-1"`
  so Tab leaves the grid in one step; `Enter` on a cell that holds one
  enters it (its widgets become tab stops while focus is inside). The
  grid's own controls carry `data-grid-own` and keep following grid keys.
- `mode: "grid" | "table"`. `"table"` is `role="table"` with `role="cell"`
  cells, no roving tab stop and no grid keyboard handler; sort buttons,
  selection controls and widgets are ordinary tab stops. For data that is
  read, not navigated.
- `DataGridColumn.headerCell` (header content snippet; `header` stays the
  accessible name), `.rowHeader` (`<th scope="row" role="rowheader">`),
  `.align`, `.cellClass`, `.cellAttrs`.
- Grid props `rowClass`, `rowAttrs`, `onRowActivate(row, id)` (Enter on a
  cell with no widget; a click outside any widget), `empty` and `footer`
  snippets, `busy` (`aria-busy`).
- `scroll` (default true): the table sits in a named
  `data-grid-scroll` `role="region"`; in table mode the region is a tab
  stop so a keyboard user can scroll it.

## 0.3.0 — 2026-10-10

Accessibility and correctness audit; each fix has a test that failed
before it (spec/index.md §8.20–§8.24).

### Fixed

- Clicking a cell did not move the roving tab stop, so the next arrow
  key jumped from wherever keyboard focus had last been. A `focusin`
  handler now moves it to the focused cell.
- Filtering away the focused row, changing to a shorter page, or hiding
  the focused column left no cell with `tabindex="0"`, so the grid
  dropped out of the tab order. The tab stop is now clamped to the
  cells that exist.
- Every focused body cell was announced as "selected": the headless
  `DataTableTD` set `aria-selected` on its active cell. The grid
  overrides it; selection lives on the row only. (Also fixed at the
  source the same day: `active` on `DataTableTD`, `GanttTableTD` and
  `KanbanTableTD` no longer sets `aria-selected`.)

### Added

- `aria-rowcount` on the grid and `aria-rowindex` on every row when
  paginated, so a screen reader reports a row's place in the whole list.
- `labels.pageAnnouncement(page, pageCount)`: page changes are announced,
  as the shared data-grid contract already required.
- `DataGridColumn.compare` for a consumer-supplied sort order, e.g. an
  `Intl.Collator` (the grid still picks no locale).
- `aria-valuemin` on the column resize handle.

## 0.2.0 — 2026-10-09

Lessons from an external practitioner write-up on profiling a large
Svelte 5 data grid (source redacted; see spec/index.md §11), applied
after reviewing this component against them.

### Fixed

- Default row ids were the row's index on the **current page**, so the
  first row of page 2 reused page 1's id `"0"`, and sorting moved ids
  between rows (a selected row could appear to change). Ids now come
  from each row's position in `rows`, computed once (§8.17).
- Shift-range selection mixed page and whole-list indexes on any page
  after the first (§8.17).

### Changed

- Sorting reads each row's key once instead of twice per comparison;
  filtering builds one search index per `rows`/`columns` change instead
  of reformatting every cell on every keystroke; selection lookups use a
  `Set` (§8.18). Column widths and hidden columns are `$state.raw`.

### Moved

- Out of `lily-design-system-svelte-helpers` into its own top-level
  subproject, `lily-design-system-svelte-data-grid`, with its own
  toolchain (`package.json` devDependencies and scripts, lockfile,
  vite/vitest config, `build.js`) and git subtree. The npm package name
  is unchanged; `repository.url` now names the standalone repository.

### Added

- `DataGridColumn.cell`, a typed snippet cell renderer receiving
  `{ value, formatted, row, column }`; new exported type
  `DataGridCellContext` (§8.19).
- Spec guidance to hold `rows` in `$state.raw` (§6), and the
  `$effect.pre` / `$state.raw` constraints any future virtualization
  must meet (§9).

## 0.1.0 — 2026-09-21

Initial release. Proposed and specced in
[spec/helpers/index.md § data-grid contract](../spec/helpers/index.md),
then implemented here as the canonical (and, for now, only) catalog.
Composes `@lilydesignsystem/svelte-headless`'s `DataTable` family
rather than duplicating a `<table>` implementation. Ships sort
(single-column, tri-state), client-side filter, row selection
(single/multiple with Shift-range and Ctrl/Cmd-toggle), column resize
(pointer + keyboard) and visibility, client-side pagination, the
WAI-ARIA APG Grid roving-tabindex keyboard contract, `aria-live` state
announcements, and optional `localStorage` persistence of view state
(column widths, hidden columns, sort — never row data or selection).
Virtualization, inline editing, column reorder/pin, row grouping,
server-side data, CSV export, and row drag-reorder are documented v1
non-goals, not gaps — see spec/index.md §9.

---

Lily™ and Lily Design System™ are trademarks.
