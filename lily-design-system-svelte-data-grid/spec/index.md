# DataGrid — Specification (Svelte helper)

Canonical contract for `@lilydesignsystem/svelte-data-grid`. Proposed
2026-09-21 in [spec/helpers/index.md § data-grid contract](../../spec/helpers/index.md).
This package is the first implementation; no other framework catalog
ports it yet.

## 1. Purpose

A headless control that turns a plain array of rows into an
interactive data grid: sortable, filterable, selectable, with
resizable/hidable columns and pagination, keyboard-navigable per the
WAI-ARIA APG Grid pattern. The component owns state and behaviour; it
does not own the grid's base markup.

## 2. Scope

In scope: sort (single-column, tri-state), client-side filter, row
selection (none/single/multiple), column resize (pointer + keyboard),
column show/hide, client-side pagination, APG grid roving-tabindex
keyboard navigation, `aria-live` state announcements, and optional
persistence of view state (column widths, hidden columns, sort — never
row data or selection) to `localStorage`.

Out of scope (non-goals, not silent gaps — see §9): row
grouping/aggregation, fetching data and
drag-to-reorder rows. The v1 list (2026-09-21) also named
virtualization, inline cell editing, column reorder, column pinning and
CSV export; all five have shipped since (§12 to §14), so they are no
longer non-goals.

## 3. Composition

`DataGrid` depends on `@lilydesignsystem/svelte-headless`'s `DataTable`,
`DataTableHead`, `DataTableBody`, `DataTableRow`, `DataTableTH`,
`DataTableTD` as a real npm dependency and renders them unmodified —
the same "depend on, don't vendor" rule `picker-bar` follows for its
four wrapped pickers. `DataTable` keeps owning `<table role="grid">`
and its `aria-label`; `DataTableTD`'s existing `active` prop (roving
`tabindex`/`aria-selected`) is reused as-is for body cells. `DataGrid`
never re-implements a `<table>`.

## 4. HTML

```
<div class="data-grid {class}">
  <div class="data-grid-toolbar">                 <!-- only if messages.search or a hidable column is set -->
    <input class="data-grid-search" type="search" aria-label="{messages.search}">
    <fieldset class="data-grid-column-visibility">  <!-- only if any column is hidable -->
      <legend>{messages.columnVisibility}</legend>
      <label><input type="checkbox"> {messages.columnVisibilityOption(header)}</label>
    </fieldset>
  </div>

  <DataTable label="{label}" caption="{caption}">
    <DataTableHead>
      <DataTableRow>
        <DataTableTH>                              <!-- only if selectionMode !== "none" -->
          <input type="checkbox">                  <!-- only if selectionMode === "multiple" -->
        </DataTableTH>
        <DataTableTH aria-sort="ascending|descending|none">
          <button class="data-grid-sort-button">{header}</button>  <!-- only if sortable -->
          <span class="data-grid-resize-handle" role="separator" aria-orientation="vertical">  <!-- only if resizable -->
        </DataTableTH>
      </DataTableRow>
    </DataTableHead>
    <DataTableBody>
      <DataTableRow>
        <DataTableTD><input type="checkbox|radio"></DataTableTD>   <!-- only if selectionMode !== "none" -->
        <DataTableTD>{formatted cell value}</DataTableTD>
      </DataTableRow>
    </DataTableBody>
  </DataTable>

  <div class="data-grid-pagination">              <!-- only if pageSize is set -->
    <button class="data-grid-page-previous">{messages.previousPage}</button>
    <span class="data-grid-page-status">{messages.pageStatus(page, pageCount, rowCount)}</span>
    <button class="data-grid-page-next">{messages.nextPage}</button>
  </div>

  <p class="data-grid-status" aria-live="polite"></p>
</div>
```

With `scroll` (the default) the `DataTable` sits inside
`<div class="data-grid-scroll" role="region" aria-label="{label}">`; an
`empty` snippet adds one `<DataTableRow>` whose cell spans every column;
a `footer` snippet adds a `<DataTableFoot>`; a `rowHeader` column's body
cells are `<DataTableTH scope="row">`.

## 5. Props

| Prop                | Type                                                                                                                                                                                                                       | Required | Default                               |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------- | ------------------------------------- |
| `label`             | `string`                                                                                                                                                                                                                   | yes      | —                                     |
| `columns`           | `DataGridColumn[]`                                                                                                                                                                                                         | yes      | —                                     |
| `rows`              | `Record<string, unknown>[]`                                                                                                                                                                                                | yes      | —                                     |
| `caption`           | `string`                                                                                                                                                                                                                   | no       | —                                     |
| `rowId`             | `(row, index) => string` — `index` is the row's position in `rows`                                                                                                                                                         | no       | `String(index)`                       |
| `rowCountUnknown`   | `boolean` — the rows are part of a set of unknown size: `aria-rowcount="-1"` (§8.151)                                                                                                                                      | no       | `false`                               |
| `coverageLabel`     | `string` — what the rows are a view of (window and order, what is hidden and why, which sources did not answer), in your words; shown above the rows as `.data-grid-coverage` and read as the table's description (§8.152) | no       | —                                     |
| `selectionMode`     | `"none" \| "single" \| "multiple"`                                                                                                                                                                                         | no       | `"none"`                              |
| `selected`          | `string[]`, bindable                                                                                                                                                                                                       | no       | `[]`                                  |
| `onSelectionChange` | `(ids: string[]) => void`                                                                                                                                                                                                  | no       | —                                     |
| `filter`            | `string`, bindable                                                                                                                                                                                                         | no       | `""`                                  |
| `onFilterChange`    | `(filter: string) => void`                                                                                                                                                                                                 | no       | —                                     |
| `sort`              | `{ columnId: string; direction: "ascending"\|"descending"\|"none" }`, bindable                                                                                                                                             | no       | `{ columnId: "", direction: "none" }` |
| `onSortChange`      | `(sort) => void`                                                                                                                                                                                                           | no       | —                                     |
| `pageSize`          | `number`                                                                                                                                                                                                                   | no       | —                                     |
| `page`              | `number`, bindable                                                                                                                                                                                                         | no       | `1`                                   |
| `onPageChange`      | `(page: number) => void` — after every change the grid makes, the return to page 1 on a search included                                                                                                                    |
| `processing`        | `"client" \| "server"` — who filters, sorts and pages (§8.180)                                                                                                                                                             |
| `totalRows`         | `number` — in server mode, how many rows the server found on every page (§8.181)                                                                                                                                           |
| `storageKey`        | `string`                                                                                                                                                                                                                   | no       | —                                     |
| `storageUpgrade`    | `(saved, version) => unknown`                                                                                                                                                                                              | no       | —                                     |
| `onViewRestore`     | `({ applied, dropped }) => void` — what a saved view put in force and what was left out, with the reason (§8.163)                                                                                                          | no       | —                                     |
| `selectAllScope`    | `"all" \| "page"` — what the select-all checkbox covers (§8.165)                                                                                                                                                           | no       | `"all"`                               |
| `holdOrder`         | `boolean` — rows stay where they are while `rows` changes (§8.167)                                                                                                                                                         | no       | `false`                               |
| `onPendingRows`     | `({ added, moved, leaving }) => void` — how many rows wait while `holdOrder` is on (§8.167)                                                                                                                                | no       | —                                     |
| `messages`          | `DataGridMessages`                                                                                                                                                                                                         | no       | `{}`                                  |
| `mode`              | `"grid" \| "table"` — `"table"` is a plain sortable/filterable/pageable table with ordinary tab stops and no grid keyboard model (§6 "Table mode")                                                                         | no       | `"grid"`                              |
| `rowClass`          | `(row) => string` — extra class on each body row                                                                                                                                                                           | no       | —                                     |
| `rowAttrs`          | `(row) => Record<string, unknown>` — extra attributes on each body row (e.g. `data-testid`)                                                                                                                                | no       | —                                     |
| `onRowActivate`     | `(row, id) => void` — Enter on a body cell with no widget in it, or a click outside any widget                                                                                                                             | no       | —                                     |
| `empty`             | `Snippet` — shown in one row spanning every column when no row matches                                                                                                                                                     | no       | —                                     |
| `footer`            | `Snippet<[{ columns, rows }]>` — rendered inside a `<tfoot>`; the consumer supplies its rows                                                                                                                               | no       | —                                     |
| `busy`              | `boolean` — sets `aria-busy` on the table                                                                                                                                                                                  | no       | `false`                               |
| `scroll`            | `boolean` — wrap the table in a scrollable `data-grid-scroll` region                                                                                                                                                       | no       | `true`                                |
| `class`             | `string`                                                                                                                                                                                                                   | no       | `""`                                  |

`DataGridColumn`: `id` (required), `header` (required), `accessor?:
(row) => unknown` (default `row[id]`), `format?: (value, row) =>
string` (default `String(value)`, `""` for `null`/`undefined`),
`sortable?`, `filterable?` (default `true`), `resizable?`, `hidable?`,
`width?: number` (px), `compare?: (a, b) => number` (orders two raw
non-null values when sorting — pass e.g. an `Intl.Collator`'s `compare`
for locale-aware text order; the grid picks no locale itself, so the
default is plain `<`/`>`; `null`/`undefined` sort last regardless),
`cell?: Snippet<[DataGridCellContext]>` (default:
the formatted value as text), `headerCell?: Snippet<[{ column }]>` (the
header's content in place of the `header` text, which stays the
accessible name and the text of the column-visibility control),
`rowHeader?: boolean` (body cells of this column are `<th scope="row"
role="rowheader">`), `align?: "start" | "center" | "end"` (sets
`data-align` and `text-align` on its cells), `cellClass?: string |
((ctx) => string)` and `cellAttrs?: (ctx) => Record<string, unknown>`
(per body cell, where a consumer puts a status class or a
`data-testid`). `DataGridCellContext` is `{ value,
formatted, row, column }` — a typed Svelte 5 snippet rather than a slot,
so a consumer's link, badge, or icon cell typechecks against the row
type end to end, and `format` still feeds the filter (§6) even when
`cell` replaces what is shown.

`DataGridMessages` — every field optional, but **its presence gates the
control it names**, matching `share-picker`'s `copyLabel` and
`date-time-picker`'s `clear`/`timeZone` pattern; there is no baked-in
English fallback for any of them: `search`, `columnVisibility`,
`columnVisibilityOption(header)`, `resizeHandle(header)`, `selectAll`,
`selectionColumn`, `selectRow(rowLabel)`, `previousPage`, `nextPage`,
`pageStatus(page, pageCount, rowCount)`, `pageAnnouncement(page,
pageCount)`, `sortAnnouncement(header,
direction)`, `filterAnnouncement(matchCount, totalCount)`,
`selectionAnnouncement(selectedCount, hiddenCount)`,
`hiddenSort(header, direction)`. `selectAll` is a string or a function of
the number of rows it covers.

## 6. Behaviour

**Sorting** is single-column and tri-state. Clicking (or Enter/Space
on) a sortable column's header cycles `ascending → descending → none →
ascending`; choosing a different sortable column replaces the active
one outright rather than adding a second sort key. `"none"` restores
the pre-sort (but still filtered) row order. The active column's `<th>`
carries `aria-sort` reflecting the current direction (`"none"` is a
legal `aria-sort` value meaning "sortable, not currently sorted," not
"no information," so every sortable column carries `aria-sort` at all
times); non-sortable columns never carry the attribute.

**Filtering** is client-side, case-insensitive substring match against
every `filterable` column's formatted cell value (default
`filterable: true`). It renders only when `messages.search` is set — an
unlabelled search box is worse than none.

**Row identity.** Each row's id is computed once, as `rowId(row,
index)` with `index` its position in `rows` — never its position after
sorting, filtering, or on the current page. Ids therefore survive every
view change: the first row on page 2 is not id `"0"` again, sorting a
selected row elsewhere keeps it selected, and the body's `{#each}` is
keyed by that id so a row that only moves is moved, not re-rendered. A
consumer whose `rows` array is replaced with reordered or inserted data
should pass a `rowId` that reads a real key from the row.

**Focus follows the record (§8.150).** The roving position records the
id of the row it is on. When the rows on the page change (a sort, a
filter, new rows from the consumer), the position moves to that row's
new place, and keeps DOM focus there if the grid had it; only a row
that has left the page leaves the position where it is, clamped. A
clinician who sorts or filters a worklist is never left on another
patient (spec/lessons/zoblocks item 1).

**An unknown total (§8.151).** `rowCountUnknown` sets
`aria-rowcount="-1"`, for rows that are part of a larger set whose size
the consumer does not know.

**A coverage statement (§8.152).** `coverageLabel` is shown above the rows
as `<p class="data-grid-coverage">` and is the table's description
(`aria-describedby`): the window and order, what is hidden and why, and
which sources did not answer. An empty grid from a source that did not
answer says so here, so an empty table is never read as "no results"
(spec/lessons/zoblocks item 2).

**Hot-path cost.** Sort, filter and selection are the work a large grid
repeats; each is shaped so its cost does not multiply (§8.18):
sorting reads each row's key once and sorts the keys (n accessor
calls, not two per comparison); filtering builds one lowercased search
index per `rows`/`columns` change and reuses it across keystrokes,
instead of reformatting every cell each time; selection membership is
a `Set` derived from `selected`, not `selected.includes` per row. View
state that is always replaced wholesale (`hiddenColumnIds`) is `$state.raw` — no deep proxy to build or read
through. `columnWidths` is the
exception: deep state, so that a cell depends on its own column's
width and no other (§8.185).

**Consumer guidance: hold `rows` in `$state.raw`.** The grid reads
`rows` but never mutates it. A consumer that holds its rows in plain
`$state` makes Svelte wrap every row in a deep reactive proxy, and
every accessor read in sort and filter then goes through that proxy;
practitioner profiling of a large Svelte 5 grid (see §11) reported
sort-and-filter dropping from about 80ms to about 6ms on moving the
rows to `$state.raw`, where only the array reference is reactive. So:
`let rows = $state.raw(data)`, and update by assigning a new array
(`rows = [...rows, row]`), never by mutating in place.

**Selection.** `"single"` keeps at most one id in `selected`, and
clicking a selected row's control clears it. `"multiple"` adds a
header select-all control reflecting all/some/none of the currently
sorted-and-filtered rows selected (checked / `indeterminate` / unchecked),
Shift-click extends a contiguous range from the last-touched row, and
Ctrl/Cmd-click toggles one row without clearing the rest. Every change
fires `onSelectionChange` with the new id array.

**Column resize** accepts pointer drag on `data-grid-resize-handle`
and, independently, `ArrowLeft`/`ArrowRight` when that handle itself
is focused (its own tab stop, outside the grid's roving-tabindex
system — a resize handle is not a grid cell). Width is clamped to a
40px minimum either way, and a resized column is not squeezed (§8.184). In a right-to-left grid, dragging left or
pressing `ArrowLeft` widens the column. Dragging right or pressing
`ArrowRight` narrows it. Each drag keeps the direction at pointer down,
and each key press uses the current direction.
The pointer that starts the drag owns it until
release, cancellation, loss of capture, window blur or grid teardown.
Other pointers cannot change the width or end that drag. Cancellation
keeps the last applied width. A new drag starts from that width.

**Column visibility.** Hiding a `hidable` column removes its `<th>`
and every row's corresponding `<td>` from the DOM outright — not a
`hidden` attribute or `display: none` — so the grid's true column
count (and any assistive-technology column traversal) reflects reality
rather than a column that is still there but invisible.

**Pagination**, when `pageSize` is set, slices the sorted-and-filtered
rows for the current `page` (1-indexed, clamped to `[1, pageCount]`);
changing `page` re-renders only `DataTableBody`.

**Keyboard** follows the WAI-ARIA APG Grid pattern's roving-tabindex
model (never `aria-activedescendant` — the browser auto-scrolls a
focused _element_ into view, which an `aria-activedescendant` cursor
does not get for free). Exactly one cell in the whole grid carries
`tabindex="0"` at a time; every other cell carries `tabindex="-1"`.
The selection column, when present, is grid column `0`; data columns
follow. `ArrowRight`/`ArrowLeft` move one column and clamp at the
row's ends; `ArrowUp`/`ArrowDown` move one row and clamp at the header
row (`-1`) and the last body row; `Home`/`End` jump to the current
row's first/last column; `Ctrl+Home`/`Ctrl+End` jump to the grid's
first/last cell; `PageUp`/`PageDown` move by `pageSize` rows (or 10
when `pageSize` is unset), clamped. `Enter`/`Space` on a focused
sortable header cell triggers that column's sort exactly as a pointer
click would; on a focused selection cell, toggles that row's (or all
rows', for the header select-all cell) selection.

The roving position follows focus however it arrives: a pointer click
or programmatic `focus()` on a cell moves it there (`focusin`), so the
next arrow key moves from the cell the user is actually on. It is also
clamped to the cells that currently exist — when filtering, paging, or
hiding a column removes the cell it named, the nearest remaining cell
becomes the tab stop, so the grid never drops out of the tab order.

**Interactive cell contents.** A `cell` snippet may hold links,
buttons, inputs and selects. The grid follows the APG grid pattern's
rule for these: a key pressed while focus is **on a widget inside a
cell** (the target is not the cell itself, and not one of the grid's own
controls, which carry `data-grid-own`) is left alone — the grid does not
`preventDefault`, so the caret moves in a text field, a select opens, a
link follows its address — except `Escape`, which returns focus to the
cell. Widgets inside body cells are not tab stops (`tabindex="-1"`), so
Tab still leaves the grid in one step: `Enter` on a cell that contains
one moves focus to the first (and, while focus is inside that cell, its
widgets are tab stops, so Tab moves between them; they revert when focus
leaves the cell). `Enter` on a cell with no widget calls
`onRowActivate(row, id)`; so does a click outside any widget.

**Table mode.** `mode="table"` is for data that is read, not navigated.
The element is `role="table"` and its cells `role="cell"`; no cell is a
roving tab stop and the grid's keyboard handler and `aria-rowcount`
bookkeeping are not installed. Sort buttons, selection controls and
widgets in cells are ordinary tab stops. Sorting, filtering, selection,
pagination, resizing and every slot work as in grid mode. Use it whenever
nobody needs two-dimensional arrow-key navigation.

**Empty, footer, busy, scroll.** With no row to show (nothing, or nothing
matching the filter) and an `empty` snippet, one row whose single cell
spans every column renders it; the grid renders no such row without the
snippet. A `footer` snippet renders inside a `<tfoot>`, given the
visible columns and the rows of the current page. `busy` sets
`aria-busy="true"` on the table. Unless `scroll` is `false`, the table is
wrapped in a `<div class="data-grid-scroll" role="region">` named by
`label`, so a table wider than its container scrolls inside it instead of
widening the page; in table mode, where no cell is focusable, the region
itself is a tab stop so a keyboard user can scroll it.

**Focus is not selection.** Body cells never carry `aria-selected`;
selection lives on the row (`<tr aria-selected>`) only when
`selectionMode !== "none"`. The headless `DataTableTD`'s `active` prop
used to set `aria-selected="true"` on the focused cell as well, which
announced every focused cell as "selected"; that was fixed at the
source on 2026-10-10 (the cell contract now says `active` sets only
`tabindex`). `DataGrid` still passes `aria-selected={undefined}` to its
cells, so it stays correct against a published headless version that
predates the fix.

**Announcements.** Every sort, filter, selection, and page change writes a
string to a single `data-grid-status` `aria-live="polite"` region,
built from the matching `messages.*` function — never a hardcoded
sentence. No announcement is attempted for a control whose label
(and therefore the control itself) is absent.

**Persistence.** `storageKey`, when set, persists exactly three things
to `localStorage`, try/catch-guarded like every other helper's
persistence: column widths, hidden column ids, and sort state. Row
data and `selected` are never persisted — a stored selection pointing
at rows that no longer exist is a worse failure mode than an
unselected grid on reload.

**SSR.** All DOM and `localStorage` access happens inside the
framework's mount/effect lifecycle; server render emits `rows`
unsorted, unfiltered, and on page 1.

## 7. Accessibility

WAI-ARIA APG Grid pattern (`role="grid"`, inherited from `DataTable`).
Roving-tabindex focus management, not `aria-activedescendant` (see §6).
`aria-sort` on every sortable header, reflecting live state. Hiding a
column removes its cells outright rather than leaving stale
`aria-colcount` bookkeeping to get wrong. When `pageSize` is set, the
DOM holds one page of a larger set, so the grid carries `aria-rowcount`
(all sorted-and-filtered rows plus the header row) and every row carries
its 1-based `aria-rowindex` (header `1`, then its position in the whole
sorted-and-filtered list), letting a screen reader say "row 4 of 6" on
page 2. Without pagination every row is in the DOM and neither is set.
The column resize handle exposes `aria-valuenow` and `aria-valuemin`
(40). State changes
are announced through one live region rather than relying on visual
change alone. In `mode="table"` the element is `role="table"` (the
headless `role="grid"` is overridden) and cells are `role="cell"`; a
`rowHeader` column's cells are `role="rowheader"`; a scroll region is
named and, where no cell is focusable, itself focusable (WCAG 2.1.1).
Keys pressed on a widget inside a cell are never swallowed (§6).

## 8. Acceptance criteria

- §8.1 Renders `<div class="data-grid">` wrapping a `DataTable` whose
  `role="grid"` and `aria-label` come from `label`.
- §8.2 Every `sortable` column renders a `data-grid-sort-button`;
  clicking or pressing Enter/Space on it cycles
  `ascending → descending → none → ascending` and updates that
  column's `<th aria-sort>` to match; a non-sortable column never
  carries `aria-sort`.
- §8.3 Sorting reorders `DataTableBody` rows by the active column's
  value (via `accessor` when supplied); `"none"` restores filtered-but-unsorted order.
- §8.4 `data-grid-search` renders only when `messages.search` is set,
  and filters rows by case-insensitive substring match across every
  `filterable !== false` column's formatted value.
- §8.5 `selectionMode="single"` keeps at most one id in `selected`,
  rendering one radio-equivalent control per row; re-choosing the
  selected row clears it.
- §8.6 `selectionMode="multiple"` supports Shift-range and Ctrl/Cmd-toggle
  selection, and its header select-all control reflects
  all/some/none of the sorted-and-filtered rows selected.
- §8.7 `selected` is two-way bindable; `onSelectionChange` fires with
  the new id array on every change.
- §8.8 A `resizable` column renders a `data-grid-resize-handle`;
  pointer drag and `ArrowLeft`/`ArrowRight` (handle focused) both
  resize it, clamped to a 40px minimum.
- §8.9 A `hidable` column can be hidden via the column-visibility
  control; hiding removes its `<th>` and every row's `<td>` from the
  DOM outright.
- §8.10 `pageSize` renders a `data-grid-pagination` footer
  (`data-grid-page-previous` / `data-grid-page-status` /
  `data-grid-page-next`) and `DataTableBody` renders only the current
  page's rows.
- §8.11 Exactly one cell (`.data-table-th` or `.data-table-td`) carries
  `tabindex="0"` at any time; arrow keys move it and clamp at the grid's
  edges rather than wrapping.
- §8.12 `Home`/`End` move within the current row; `Ctrl+Home`/`Ctrl+End`
  move to the grid's first/last cell.
- §8.13 Sort, filter, and selection changes each write an announcement
  to `data-grid-status` (`aria-live="polite"`) built from the matching
  `messages.*` function; no announcement fires for a control whose label
  is absent.
- §8.14 `storageKey` persists column widths, hidden columns, and sort
  state to `localStorage` and restores them on a fresh mount; it never
  persists `rows` or `selected`. When `storageKey` changes, the view
  saved under the new key replaces the one on screen; with none saved,
  the one on screen stays and is saved under the new key.
- §8.15 Extra attributes spread onto the root `<div>`.
- §8.16 No virtualization: every row of the current page renders
  eagerly, with no windowing/recycling machinery — documented non-goal,
  not an oversight.
- §8.17 Default row ids come from each row's position in `rows`: the
  first row on page 2 does not reuse page 1's id, a row keeps its id
  when sorting moves it, and Shift-range selection on a later page
  selects that page's rows.
- §8.18 Sorting calls a column's `accessor` at most once per row;
  successive filter keystrokes reuse one search index, calling a
  column's `format` at most once per row in total rather than once per
  row per keystroke.
- §8.19 A column's `cell` snippet, when set, renders each of its body
  cells and receives `value`, `formatted`, `row`, and `column`.
- §8.20 Focusing a cell by pointer moves the roving position to it, so
  arrows move from that cell; filtering away the focused row or hiding
  the focused column still leaves exactly one tabbable cell; no body
  cell carries `aria-selected`.
- §8.21 With `pageSize` set, the grid carries `aria-rowcount` (rows plus
  header) and each row its `aria-rowindex` in the whole list.
- §8.22 Changing page writes `messages.pageAnnouncement(page, pageCount)`
  to `data-grid-status`.
- §8.23 The resize handle carries `aria-valuemin="40"`.
- §8.24 A column's `compare` orders its sort.
- §8.25 A key pressed on a link, button, input or select inside a body
  cell is not `preventDefault`ed and does not move the roving position;
  `Escape` on such a widget focuses its cell. The grid's own controls
  (selection inputs, sort buttons) still follow grid keys.
- §8.26 Widgets inside body cells carry `tabindex="-1"`; `Enter` on a
  cell that contains one focuses the first, and while focus is inside the
  cell its widgets are `tabindex="0"`, reverting when focus leaves.
- §8.27 `mode="table"` renders `role="table"` with `role="cell"` cells, no
  cell with a `tabindex`, no grid key handling, and sort buttons and
  selection inputs without `tabindex="-1"`.
- §8.28 A `rowHeader` column's body cells are `<th scope="row"
role="rowheader">`.
- §8.29 `rowClass`, `rowAttrs`, a column's `cellClass`, `cellAttrs` and
  `align` reach the DOM on every body row and cell.
- §8.30 A column's `headerCell` snippet replaces the header text, inside
  the sort button when sortable, and `header` stays the accessible name of
  the column-visibility control.
- §8.31 With no matching row, an `empty` snippet renders in one cell
  spanning every visible column; without the snippet, no extra row.
- §8.32 A `footer` snippet renders inside a `<tfoot>`; `busy` sets
  `aria-busy`.
- §8.156 A `failed` snippet (the consumer's words when the rows could not be
  loaded) replaces every row and the `empty` row, in one cell spanning every
  visible column, inside one `role="alert"`; the table carries `data-failed`.
  A load that failed is never shown as "no rows" (OpenEMR #15827; tasks.md
  P91-T1).
- §8.157 `failed` and `empty` never render together; with `failed`, a paged,
  virtual or unknown-count grid's `aria-rowcount` is 1, the header row.
- §8.169 With `failed`, no body cell is there to hold the tab stop, so it is on the
  header row, whatever `rows` still holds and whichever key is pressed.
- §8.158 A Shift range runs from the row clicked before it, kept by its id, so
  sorting or filtering between the two clicks does not move the start to
  another row. When that row is no longer shown, a Shift click selects only the
  row clicked (tasks.md P98-T4).
- §8.159 An undo or redo whose column can no longer be edited is dropped like
  one whose cell changed since: nothing is reported, and `messages.undoSkipped`
  is announced when given (tasks.md P98-T5).
- §8.170 When `onCellEdit` returns a promise, the cell is `aria-busy` and its
  editor stays open and read-only until the promise settles. When it resolves,
  the edit closes, joins the undo history and is announced; when it returns
  anything else, that happens at once (tasks.md P89-T1).
- §8.171 When it rejects, the editor keeps the draft with `aria-invalid` and the
  reason: the rejection when it is text, else `messages.saveFailed`. It is
  announced, is not in the undo history, and Enter tries again.
- §8.172 One save runs at a time. Enter, blur, Escape, an edit of another cell and
  an undo do nothing until it settles, and `messages.savingEdit` is announced.
- §8.173 A radio choice, undo or redo that fails keeps the old value and shows the
  reason in the cell. The undo or redo is still there to try again.
- §8.33 The table sits in a `data-grid-scroll` region named by `label`
  unless `scroll` is `false`; the region is a tab stop only in table mode.
- §8.34 `Enter` on a body cell without a widget, and a click outside any
  widget, call `onRowActivate(row, id)`; neither fires for a click on a
  widget.

- §8.35 Real-browser checks (`pnpm test:e2e`, Playwright in Chromium, Firefox
  and WebKit, `e2e/widgets.spec.ts` against `e2e/harness/`) cover what jsdom
  cannot judge for §8.25, §8.26 and §8.34: Tab never lands on a body widget
  until its cell is entered, Enter on a cell enters it and Tab moves between
  its widgets, the widgets revert to `tabindex="-1"` on leaving, arrow keys
  and typing stay in an input, Escape returns focus to the cell, and a click
  on a widget moves the roving position without activating the row.

## 9. Non-goals

Row grouping/aggregation, fetching data, drag-to-reorder rows. (CSV
export left this list in 0.7.0: §14; server-side sort, filter and
pagination on 2026-12-26: §8.180.) See §2 and
[spec/helpers/index.md § data-grid contract](../../spec/helpers/index.md)
for the reasoning behind each.

**Why row grouping and expandable rows remain a non-goal (tasks.md P88-T7).**
A grouped or expandable grid is not a `role="grid"` with a few extra
rows — it is the WAI-ARIA APG **Treegrid** pattern (`role="treegrid"`),
which requires `aria-level`, `aria-expanded`, `aria-setsize` and
`aria-posinset` on every row plus its own keyboard model (Right/Left
arrow expanding, collapsing and moving between parent and child rows
alongside cell navigation). Shipping a treegrid without real
screen-reader sessions (VoiceOver, NVDA, JAWS) risks broken hierarchy
announcements and trapped focus, so grouping stays out of `data-grid`
until an adopter asks and screen-reader evidence can ship with it.
For a flat table that only needs per-row disclosure details, use the
[row-details recipe](../../recipes/table/row-details.html) instead.
If grouping is ever built, it must also follow the aggregation and
export rules recorded in
[spec/lessons/elitegrid.dev](../../spec/lessons/elitegrid.dev/index.md):
a group heading cell stays blank in any column with no total (never
copying the first row's value); totals are computed from the underlying
rows rather than from subtotals (so averages and ratios stay exact);
the grouped column is always included in exports regardless of which
groups are expanded; and grouping by date requires an explicit period.

Virtualization shipped in 0.6.0 (§13). The two lessons from §11 that
were recorded here for it still apply to any change to it: measure the viewport in `$effect.pre`, not `$effect` —
the window size must be known before the paint that uses it, or the
first frame renders rows at zero height — and keep the row backing in
`$state.raw` so scroll-driven re-slicing never walks a deep proxy. The
accessibility objection in §2 (exact `aria-rowcount`/`aria-rowindex`
bookkeeping, broken screen-reader traversal otherwise) still stands
and is the deciding constraint, not performance.

## 10. Relationship to the headless layer and other helpers

`DataGrid` is the first helper to depend on `@lilydesignsystem/svelte-headless`
rather than being fully self-contained — a new composition shape,
distinct from `picker-bar` (which composes sibling _helpers_, not a
headless dependency). It reuses `DataTableTD`'s existing `active` prop
for body-cell roving tabindex rather than re-deriving that logic, and
follows every other helper's established rules: headless (no bundled
CSS), SSR-safe, i18n-clean (§5's label-gating pattern mirrors
`share-picker`'s `copyLabel` and `date-time-picker`'s `messages`),
try/catch-guarded `localStorage`, and Svelte-canonical-first.

## 11. Research notes

**Profiling a large Svelte 5 data grid (practitioner write-up, read
2026-10-09).** An external project's author published lessons from
profiling their own Svelte 5 grid; the source is not cited here, and
the project, author and product are deliberately left unnamed. The
numbers are the author's own, on a dataset whose size and hardware
were not stated — treat them as direction, not a benchmark. What Lily
took from it:

- _A data grid is a reactivity problem first._ The goal is to repaint
  only the cells that changed. Lily's response: stable, position-in-`rows`
  row ids and a keyed body `{#each}` (§6 "Row identity", §8.17).
- _Deep proxies are the dominant cost at scale._ Svelte's deep `$state`
  proxy suits forms and costs heavily on tens of thousands of rows;
  moving the row backing to `$state.raw` (array reference reactive,
  contents not) took sort-and-filter from ~80ms to ~6ms. Lily's
  response: `$state.raw` for the grid's own wholesale-replaced view
  state, and consumer guidance to hold `rows` the same way (§6).
- _Typed snippets beat slots for cell renderers._ Passing a snippet on
  the column definition keeps the cell's arguments typechecked all the
  way through. Lily's response: `DataGridColumn.cell` (§5, §8.19).
- _Measure before paint with `$effect.pre`._ Only relevant to
  virtualization (a non-goal when this note was written; shipped in
  0.6.0, §13); recorded in §9.
- _Separate headless core from render component._ Lily already does
  this at a higher level: `data-grid` owns state and behaviour and the
  headless `DataTable` family owns the markup (§3).

The write-up's own feature list (Excel-style filter menus, server-side
row model, transactions, 1M-row virtualization) was not adopted: each
is either an existing v1 non-goal (§9) or out of scope for a headless
helper.

Reviewing the component against these lessons also surfaced two real
defects, fixed in 0.2.0: default ids were the row's index **on the
current page**, so page 2's first row reused page 1's id `"0"` and
sorting moved ids between rows; and Shift-range selection mixed page
and whole-list indexes. Plus three avoidable multipliers in the hot
path: an accessor call twice per sort comparison, every cell reformatted
on every filter keystroke, and `selected.includes` per row (§6
"Hot-path cost", §8.18).

## 12. Shipped in 0.5.0 (2026-10-14)

Tests §8.40–§8.46.

- **Column reordering**: `column.movable` headers are draggable and Alt+ArrowLeft/Right on a focused header moves the column (the keyboard
  alternative, WCAG 2.5.7). `columnOrder` is bindable; columns it does not name follow in their `columns` order; hidden columns keep their
  place when a visible one moves. `onColumnOrderChange(order)`; `messages.columnMoveAnnouncement(header, position, count)`.
- **Pinned columns**: `column.pinned` puts `data-pinned="start" | "end"` on the header and cells. Lily sets no sticky offsets.

## 13. Cell editing and virtualization (0.6.0, 2026-10-16)

Tests §8.47–§8.56. Both were listed as non-goals in §9; the accessibility objection to virtualization (exact `aria-rowcount` / `aria-rowindex`) is met by always setting them, as `kanban-board` does.

- **Cell editing**: `column.editable`. F2 on a focused cell, Enter on one (before row activation and widget entry), a double click, or the `messages.editCell` button (the one path in `mode="table"`) opens a text or number input named `messages.cellEditor(header)` (the header by default). Enter commits, Escape cancels, blur commits. The value is `parse(draft, row)` (`Number(draft)` or `null` for the number editor, the text otherwise); `validate(value, row)` returning a message keeps the cell editing with `aria-invalid`, the message in `.data-grid-cell-error`, `messages.editError` announced. `onCellEdit({ rowId, row, columnId, value, previous })` fires only when the value changed; the grid never writes to `rows`.
- **Virtualization**: `virtualize: { rowHeight, height, overscan = 3 }` (needs `scroll`) gives `.data-grid-scroll` an inline `height` and `overflow:auto` and renders only the window plus the roving tab stop's row, with `.data-grid-spacer` rows (`aria-hidden`) holding the height of the rest. Rows are assumed `rowHeight` tall; Lily measures nothing. Combines with `pageSize`.

## 14. Export to CSV, TSV and Excel (0.7.0, 2026-10-16)

Tests §8.57–§8.74 (`export-data.test.ts` and `DataGrid.test.ts`). The format code is `export-data.ts`, free of the grid and exported for reuse; the grid adds a thin layer of buttons.

- **What is exported**: the visible columns, in display order, minus `exportable: false` ones; the rows the filter leaves, in the current sort, across **every page** (`exportScope="selected"`: every selected row, whatever the filter, §8.164). Hidden columns are never exported. A cell is its `column.exportValue(row)` when given; otherwise a number, boolean or `Date` as itself and anything else as the text the grid shows (so `format` applies to text, while numbers stay numbers in Excel and are never locale-formatted).
- **Buttons**: `messages.exportCsv`, `exportTsv`, `exportExcel` each gate one `button.data-grid-export-button[data-grid-export-format]` in `div.data-grid-export[role=group]` named by `messages.export`, inside the toolbar. They are disabled with no rows. After the file is built `onExport({ format, filename, rowCount, blob })` runs; returning `false` stops the save (to upload the blob, say); otherwise the file is saved through a temporary link and `messages.exportAnnouncement(format, rowCount, filename)` is announced. File name: `exportFilename` (default `data-grid`) plus the extension, never doubled, with `\/:*?"<>|` replaced.
- **CSV / TSV** (RFC 4180): CRLF lines; a field is quoted when it holds the delimiter, a quote or a line break; quotes double. The grid's files start with a UTF-8 byte-order mark so Excel reads accents correctly (`bom` is off in the pure functions). **Formula injection**: a _string_ starting with `=`, `+`, `-`, `@`, tab or CR gets a leading `'` (`safe`, default on); numbers and booleans, being typed, are never touched.
- **Excel**: a real .xlsx — a ZIP, stored without compression, of `[Content_Types].xml`, `_rels/.rels`, `xl/workbook.xml` (+ rels), `xl/styles.xml` and one worksheet; no dependency and a fixed ZIP timestamp, so the same table gives the same bytes. Text is an inline string (so `=1+1` stays text), numbers are numeric, booleans typed, dates from 1900 through 9999 use numeric serials with a date or date-time format, and empty cells are omitted. Dates outside that range use ISO text, including cached formula results. UTC midnight uses a date alone. The header row is bold and frozen; the sheet name is `exportFilename` cleaned of `[]:*?/\` and limited to 31 UTF-16 code units without cutting a surrogate pair; an apostrophe at either end is dropped, and a name that comes to nothing, or to `History` in any case (Excel keeps it for itself), is `Sheet1`. Verified against openpyxl.
- **Not included**: multiple sheets, column widths, number formats beyond dates, CSV import, copy-to-clipboard.

Deeper notes on screen-reader support, IME input and virtual scrolling for export: [excel-export/](excel-export/index.md).

The twelve cell types (text, number, link, date, time, time with time zone, select option, radio group, person, file, rollup, formulas) and how a first-class `column.type` would bundle their defaults: [cell-types/](cell-types/index.md).

## Remaining cell types (0.9.0) (2026-10-16)

Implements §3.6 and §3.9–§3.12 of [cell-types](cell-types/index.md) (tests §8.98–§8.114): `time-zone`, `person`, `file`, `rollup` and `formula` are now `column.type` values. Every one of the twelve cell types is shipped.

## 18. Search (0.10.0, 2026-10-17)

Tests §8.90–§8.94. Shared across the data grid, kanban board, Gantt chart and calendar (`search-text.ts`, a pure module with its own tests: `foldText`, `searchTerms`, `matchesSearch`, `highlightSegments`).

- **Words**: a query is split on whitespace; every word must appear (AND), in any order, ignoring case and diacritics ("cafe" finds "Café"). A blank query matches everything.
- **In the data grid**: the filter (`filter`, bindable; `messages.search` names the field) narrows the rows. Every word must appear somewhere in the row (any order, any filterable cells), ignoring case and diacritics; `filterText` still sets a column's text. No match highlighting: cells are rendered by their cell type, so the grid marks nothing inside them.
- Highlighting uses `<mark>` only while a search is active and works on the original text (never the folded one); where folding would change a string's length it marks nothing rather than the wrong span.

## Filtering and sorting (0.10.0, 2026-10-17)

- **`rowFilter(row)`** hides rows it rejects, combining with the text `filter` (both must pass).
- **Multi-column sort**: `thenBy` (bindable, with `onThenByChange`) holds further sort keys after `sort`. Shift+click on another sortable header adds it (ascending → descending → off); a plain click sets `sort` alone and clears `thenBy`. Each sort is read once per row per key and ties fall to the next key; missing values still sort last. Headers carry `aria-sort` for every key and `data-sort-order` (1 = primary) while more than one key is set; `messages.sortAnnouncement` announces the change.

## Export: copy to clipboard (0.10.0, 2026-10-17)

- **Copy to clipboard**: `messages.copy` names a button (`data-…-export-format="copy"`; for the kanban board, Gantt chart and calendar it also needs `messages.exportHeaders`, like the downloads) that puts exactly what a download would hold — the same rows, scope and order, header row first — on the clipboard as tab-separated text (`toClipboardText`: no byte-order mark, formula text defused), ready to paste into a spreadsheet. `copyToClipboard` uses the async Clipboard API and falls back to a `copy` event that carries the text (`execCommand("copy")`), so it also works in a modal dialog and never moves focus; it never throws. `messages.copyAnnouncement(rowCount)` is announced, `messages.copyFailed` when neither path worked, and `onCopy({ text, rowCount })` may return `false` to take over (nothing is copied).

## Keyboard: page keys and type-ahead (0.10.0, 2026-10-17)

- **Type-ahead**: letters typed in quick succession (within 700 ms) move the cursor to the next row whose cell text, in the column the cursor is in, starts with them (`findTypeaheadMatch`; the text is what the cell shows, ignoring case and diacritics). The same letter pressed again steps through the rows that start with it; a Ctrl, Alt or Meta key, and a prefix that matches nothing, do nothing. PageUp / PageDown already moved a page.

The matching is the pure `typeahead.ts` (`isTypeaheadKey`, `nextTypeaheadState`, `findTypeaheadMatch`), shared by the three grids and tested on its own.

## In-place edit: validation, undo and redo (0.10.0, 2026-10-17)

- `validate` and `aria-invalid` on a refused cell were already there; undo and redo are new.
- **Undo and redo**: every accepted edit is remembered (the latest 100). Ctrl/Cmd+Z puts the earlier value back and Ctrl/Cmd+Shift+Z (or Ctrl+Y) re-applies one, both **through `onCellEdit`** with the restored value and the one it replaced — the consumer owns the data, so an undo is reported like an edit, and an undo is not itself recorded. A new edit ends the redo chain. Inside a field editor the browser's own undo is left alone; nothing happens in a `readonly` component or without `onCellEdit`. `messages.undoAnnouncement(header, text)` / `messages.redoAnnouncement(header, text)` are announced. The stacks are the pure `edit-history.ts` (`recordEdit`, `undoEdit`, `redoEdit`, `historyKey`).
- **A save that can fail** (§8.170–§8.173, 2026-12-26, tasks.md P89-T1). A grid that closes an editor before the server has answered shows a value that may never have been stored. So `onCellEdit` may return a promise, and nothing says "saved" until it resolves. An `Error`'s message is not shown: it is for developers ("Failed to fetch") and in no particular language, so a consumer who wants the person to read the reason rejects with text. A save under way cannot be called back, so Escape waits too; a consumer whose server may never answer sets a time limit and rejects. The rejection is handled by the grid, so log it before passing it on. In development a failure with no words at all is reported (`messages.saveFailed`). `isPendingSave` and `saveErrorText` in `shared/data-grid-editing.ts` hold the rule. React and Solid wait for `onCellEdit` in the same way. A Vue event and an Angular output return nothing, so those two take a `cellEditHandler`, called after the event. The HTML, Nunjucks and Web Components grids wait for the `onCellEdit` property, not for a `celledit` listener. The Blazor grid takes a `CellEditHandler` that returns a `Task`, and raises `OnCellEdit` only once it has succeeded: an `EventCallback` hides a cancelled task, which is what a request that times out becomes. It passes on an exception thrown before there is a task, and shows the text of a `DataGridSaveException` only.
- **Undo never overwrites a later change** (rule, 2026-12-12, tasks.md P80-T2). Before a step is applied, the grid reads the cell's value now. Undo applies only while the cell still holds the value that edit left (`record.value`), redo only while it holds what the undo left (`record.previous`). The column must also still be editable (P98-T5, §8.159). Otherwise the row was changed since, by someone else or from outside, or the person may no longer edit it, so the grid applies nothing and calls no `onCellEdit`, drops the step (it goes on neither stack) and announces `messages.undoSkipped` only when the consumer gave it. `undoEdit` / `redoEdit` in `shared/edit-history.ts` take `{ current }` for this and return the dropped step as `skipped`. Tests §8.153–§8.155. Wired in the Svelte, React, Solid, Vue, Angular, Web Components, HTML and Nunjucks grids; Blazor since 2026-12-24 (P98-T5); the Alpine grid has no undo.

## Defaults, locale, fields, labels and direction (0.10.0, 2026-10-17)

- **Empty values.** `emptyValue` (grid) and a column's own `emptyValue` give a missing value (`null`, `undefined` or `""`) visible text such as `"—"`; Lily ships none. The cell always carries `data-empty` for CSS, and an export is unaffected. `nulls` (`"last"` default, or `"first"`) says where missing values sort, in both directions.
- **Locale-aware sorting.** With a `locale` (or a column's own), plain text sorts with `Intl.Collator(locale, { numeric: true })` — "Item 2" before "Item 10", an accented letter with its base letter. Without a locale text sorts by code point, as before. A column's own `compare` always wins; typed columns keep their type's comparison.
- **Numbers typed in the reader's language** (tasks.md P80-T1). With a `locale` (or a column's own), a number editor is a text box with `inputmode="decimal"` that starts with the locale's decimal sign and reads what is typed with the locale's decimal and group signs, minus sign and digits (`parseLocaleNumber`): German "1,5" is 1.5, French "1 234,5" is 1234.5, Hindi "1,23,456.7" is 123456.7, and a "." is a decimal point too unless it sits where the locale's groups go. Without one it is the browser's number box, read as before. Pass a locale wherever people type numbers: the browser's number box follows the browser's language, not the page's, and drops a "1,5" it cannot read.
- **An open number editor** keeps the input type and locale it started with. Changes to the grid or column locale take effect on the next edit. The built-in parser reads the editor's signed exponent notation (for example, `1.234e-7`) with a decimal point in every locale. Clearing the field yields `null`. A non-finite result keeps the draft open with `aria-invalid`, even on a column with no explicit type. It never enters undo history or triggers an edit callback.
- **An edit interrupted by a refresh** (§8.160). Enter, blur and custom person editors check the current row and column before parsing or validating. A locked cell closes with the cancellation announcement. If the value changed since editing started, the grid keeps the newer value and announces `editConflict(header)` when supplied, falling back to `editCancelAnnouncement(header)`. Neither case reports an edit or records history.
- **Delayed person lookups** (§8.161). Each opening of an editor has its own commit and cancel callbacks. Once that edit ends, those callbacks have no effect, even if the same cell is open again.
- **A saved view survives a change of shape** (tasks.md P80-T5). What `storageKey` restores is checked entry by entry (`readViewState`): a width that is not a positive number, an entry for a column the grid no longer has, and a sort that is not `{ columnId, direction }` are dropped, and the rest is kept; unreadable text is ignored without an error. The view is saved with `version: 1`. A view saved before versions has the same fields and is read as version 0; one from another version goes to `storageUpgrade(saved, version)`, which returns it in today's shape (checked like any saved view) or null to ignore it, and is ignored when there is no hook.
- **Field-specific search.** `filterField` (bindable, `onFilterFieldChange`) limits the text filter to one column; `messages.searchField` (the select's name) with `messages.searchAllFields` (its first option) shows the select, listing the filterable columns. Without a field the whole row is searched.
- **`movableColumns`** makes every column movable (Alt+Arrow on the header, or drag), unless a column's `movable` is `false`.
- **Which keys move a column** (§8.174, P89-T2). In grid mode, with two or more visible columns, `messages.columnMoveHint` is the description (`aria-describedby`) of every movable header, beside a rollup's own. It is one `hidden` element for the grid, so it is not on screen and not read on its own. It is one sentence that names both keys, "Alt (Option on a Mac)", because the server cannot know the person's machine. Without it nothing says which keys.
- **A column that cannot move further** (§8.175, P89-T2). Alt+Arrow at either end moves nothing, keeps the focus and announces `messages.columnMoveBlocked(header)`.
- **Where the focus goes after an edit** (§8.176, P89-T1f). Enter and Escape give it to the cell, in the place its record has by then: a saved edit can re-sort the rows. Leaving the editor (Tab, or a click elsewhere) saves the edit and leaves the focus where the person went; a refused value keeps the editor open and does not call the person back to it. When another window or tab took the focus, the cell has it on the way back.
- **A click while editing** (§8.177, P89-T1f). Pressing another control of the grid leaves the editor, but the edit is saved only once the press is over, just before the control acts on its click. Saving on the press moved or redrew the rows under the pointer, so the click was lost or reached another record. A press that ends without a click (a drag, a context menu, a release elsewhere) saves then.
- **A control inside a cell keeps the focus** (§8.178, P89-T1h). When the table is drawn again, after a sort, a tick, a resize or new rows, the focus stays on the control that had it: a sort button, a checkbox, a resize handle, or a button or link the app put in the cell. The HTML, Nunjucks and Web Components grids build the table anew each time, so they find the control again by its record, its column and its place in the cell; when it is gone or disabled, the grid's active cell has the focus.
- **Choices for a filter menu** (§8.179, 2026-12-26, tasks.md P88-T4). `columnFacets(rows, column, locale)`, a pure function in `shared/column-facets.ts`, returns `{ values, empty, min, max }`. `values` holds each different value once, as `{ id, label, count, value }`: the label is what the column shows and the order is the column's own sort, so a menu reads like the column (Swedish å, ä and ö after z, Welsh ch after c). `empty` counts the rows with none, and is never a value. `min` and `max` are given for a number or date column, or one with no type whose values are all numbers; a date is ISO text. A partial date has neither, because "2019" is not one day. A person or file cell counts once for each in it, and two people of one name stay two. `id` is the text the `filter` helper's `in` compares, so choosing a value leaves exactly as many rows as its count says, given the rows the other filters leave; a person, file, zoned time or other object needs the consumer's own predicate. The grid does not call it: the menu, its words and its place are the consumer's. Blazor has it as `DataGridFacets.Of`; Alpine, whose grid has no column types and no filter helper, does not.
- **Server mode** (§8.180, 2026-12-26, tasks.md P88-T1). With `processing="server"` the grid shows `rows` as given and in that order. A search, a header, Shift on a header and the pager change `filter`, `filterField`, `sort`, `thenBy` and `page` and call their callbacks, and `aria-sort` follows, but no row moves or hides. `rowFilter`, `compare`, `nulls` and `holdOrder` do nothing. It is one prop, not one per stage as in MUI X: sorting or searching one page of a larger set gives a wrong answer, and the one useful mix, a server that sorts and searches with the grid paging, is server mode without `totalRows`. The grid still fetches nothing.
- **The size of the whole set** (§8.181). `totalRows` sets the pager's page count, `messages.pageStatus` and `aria-rowcount`, and says that `rows` is one page already, so nothing is cut from it; `aria-rowindex` counts from the page's place in the whole. Without a `pageSize` it still sets `aria-rowcount`. Outside server mode it does nothing. Selection, select-all, a footer's `aggregate`, export and undo reach only the rows loaded; ids selected on other pages stay in `selected` through select-all.
- **What is said, and when** (§8.182). In server mode a search announces nothing until its rows arrive, that is until `rows`, `totalRows` or `busy` changes with `busy` and `failed` unset; it then announces `messages.pageStatus`, which holds the count. `filterAnnouncement` needs the size of the set without the search, which the grid does not know. Rows that arrive unasked are not announced.
- **What the application is told** (§8.183). `onPageChange` is called once per change of page, the return to page 1 included. A sort restored from `storageKey` calls `onSortChange` in server mode, because the rows must be loaded in that order. A selectable or editable grid in server mode with no `rowId` warns in development.
- **A width the person chose is kept** (§8.184, 2026-12-26, tasks.md P88-T6). A cell's `width` is only a preference: a browser squeezes a table whose columns do not all fit, so a resized column stayed as narrow as before while its handle announced the new width. A column resized by drag or key, or whose width came back from `storageKey`, now also has that width as its `min-width`, so the table grows and scrolls. A width the author gives stays a preference. A column is still never narrower than its longest word, and a table narrower than its container still shares out the spare room.
- **A resize redraws one column** (§8.185, 2026-12-26, tasks.md P88-T6b). A step of a drag works out again only the cells of the column being resized. Measured in Chromium on an Apple M4 Max with every row drawn: 59 ms a step in place of 113 at 50 columns by 1,000 rows, 11 in place of 23 at 50 by 200. One CSS variable per column on the table was tried and declined: 97 ms, because every cell inherits the variable, so the browser styles the whole table again.
- **A half-filled editor is refused** (§8.186, 2027-01-02). A browser reports a half-typed number, date or time ("12e", a date with its day removed) as blank, with `validity.badInput` set. Committing it saves nothing: the editor stays open and marked invalid with `messages.invalidValue`. An emptied box still clears the value, and a column's `validate` is not called for the half-typed one. Every catalog's data grid does this.
- **Right-to-left.** The horizontal arrows are visual, so in a right-to-left layout (the nearest `dir`, else the computed direction) ArrowLeft goes to the next cell and ArrowRight to the previous, and Alt+Arrow moves a column the way the arrow points. Vertical keys, Home, End and the page keys do not change. The pure `isRtl` / `logicalKey` are exported.
- **Labels.** `DataGridMessages` is the one bundle of every string. What each feature needs is listed in `CONTROL_LABELS` (labels that _name a control_) and `ANNOUNCEMENT_LABELS` (live-region messages), and `requiredLabels(features)` / `missingLabels(features, labels)` compute it, so an app can assert in a test that its bundle for a locale is complete. In development the grid logs once, naming the labels its features call for that `messages` leaves out (`warnMissingLabels={false}` silences it; it never logs in production). Lily has no English fallback: a missing label is a control with no name or an announcement never made. `sortAnnouncement` receives the ARIA token (`ascending`, `descending`, `none`), which the bundle turns into its own words.
- **Row attributes.** `rowAttrs(row)` returns attributes spread onto each body row — the way to put test ids (`data-testid`), data attributes and other hooks on rows (`rowAttrs={(row) => ({ "data-testid": `row-${row.id}` })}`); `rowClass` does the same for classes, and a column's `cellAttrs` / `cellClass` for cells.

Tests §8.117–§8.148.

## Saved views, selection and live rows (Phase 100)

Criteria §8.162–§8.168, tasks.md P100-T1 to P100-T6.

**Not split (P100-T8).** The grid adds 31.4 kB gzipped to a page (2026-12-26, `import-sizes.tsv` in `svelte-headless`). The template uses every
module, so splitting it would save nothing; only the export code (about 5 kB) could load later, and a copy that waits for a
download can lose the click that permits it.

- **A saved view never hides a column for good** (§8.162, P100-T1). A hidden column in a saved view is dropped when the column is no longer `hidable`, or when `messages.columnVisibility` is missing, because then no control could bring it back. A column that is hidden and stops being `hidable` is shown again.
- **What a restore did** (§8.163, P100-T6). `onViewRestore({ applied, dropped })` says which parts of the view saved under `storageKey` now apply and which were left out, each with its reason: `invalid`, `unknown-column`, `not-hidable`, `version` or `unreadable`. It is not called when nothing was saved.
- **"Selected" means every selected row** (§8.164, P100-T2). With `exportScope="selected"`, export and copy take every selected row in the current sort, also those a filter hides. `messages.selectionAnnouncement(selectedCount, hiddenCount)` is told how many of the selected rows the filter hides. The label packs say only how many are selected, so write your own to say both.
- **What select-all covers** (§8.165, P100-T2). Every row the filter leaves, on every page, unless `selectAllScope="page"` limits it to the page on screen. Rows it does not cover stay as they were. `messages.selectAll` may be a function of the row count, so its name can say how many rows it selects.
- **Sorted by a hidden column** (§8.166, P100-T3). `messages.hiddenSort(header, direction)` gives a sentence shown above the rows (`p.data-grid-hidden-sort`) and read as part of the table's description, for each sorted column that is hidden. Without it, nothing on screen says what orders the rows.
- **Rows that stay put while they are updated** (§8.167, P100-T4). With `holdOrder`, new rows change values in place. Rows that arrive, would move or no longer pass the filter wait, and a removed row leaves at once. `onPendingRows({ added, moved, leaving })` counts what waits. When the hold ends, the waiting rows take their places and focus stays on its record. A sort or search the person makes applies at once. It needs a `rowId` that reads a real key.
- **A batch of changes** (§8.168, P100-T5). `applyRowChanges(rows, { add, update, remove }, rowId)` makes a feed's changes in one step and returns `{ rows, added, updated, removed, skipped }`. A change it could not make is reported with its reason: `unknown-id`, `duplicate-id` or `no-id`. It never changes the rows you pass in.
