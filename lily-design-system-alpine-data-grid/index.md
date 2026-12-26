# DataGrid (Alpine.js helper)

A headless interactive **data grid** for [Alpine.js](https://alpinejs.dev/): a plugin (`Alpine.data("lilyDataGrid", …)`) plus
`snippet.html`, the `role="grid"` table markup that uses it. It composes the same `DataTable` class hooks the headless catalog
ships and adds multi-column sort, a text filter, single or multiple row selection, pagination, column visibility, WAI-ARIA APG
grid keyboard navigation and export (CSV / TSV download, copy to clipboard). Ships no CSS and no text: every string is a
`labels.*` value, and a label's presence shows the control it names.

It is a subset of the canonical [`@lilydesignsystem/svelte-data-grid`](../lily-design-system-svelte-data-grid/), whose
[spec](../lily-design-system-svelte-data-grid/spec/index.md) is the contract. The subset and the gaps are in
[spec/index.md](spec/index.md).

## When not to use

A data grid is not a spreadsheet. It edits one cell at a time, in rows your app owns. When people need to select and edit a
range of cells, write formulas that refer to other rows or to a range of cells, or insert rows and columns as they type,
use a spreadsheet library instead.

## Usage

```html
<script type="module">
  import Alpine from "alpinejs";
  import lilyDataGrid from "@lilydesignsystem/alpine-data-grid";
  Alpine.plugin(lilyDataGrid);
  window.gridOptions = {
    columns: [
      { id: "name", header: "Name", sortable: true },
      { id: "email", header: "Email", hidable: true },
    ],
    rows: [{ id: "1", name: "Alice", email: "alice@example.com" }],
    rowId: "id",
    selectionMode: "multiple",
    pageSize: 25,
    labels: {
      grid: "Users",
      search: "Search users",
      selectAll: "Select all rows",
      selectRow: (name) => `Select ${name}`,
    },
  };
  Alpine.start();
</script>
<!-- then paste snippet.html (importable as @lilydesignsystem/alpine-data-grid/snippet.html) -->
```

`createDataGrid(options)` returns the same state object without Alpine, for tests or server-side use.

## Events

Bubbling `CustomEvent`s on the grid: `lily:sort` (`{ sort }`), `lily:filter` (`{ filter }`), `lily:page` (`{ page }`, counted from 0; also
sent when a sort or search goes back to the first page), `lily:select` (`{ selected }`),
`lily:activate` (`{ id, row }`, Enter on a data cell).

## Selection and live rows

- `selectAllScope` is `"page"` (default) or `"all"`, every page the filter leaves. `labels.selectAll` may be a function of the number of rows
  it covers. The `selected` export scope takes every selected row, also those a filter hides.
- `hold()` keeps every row in place while `rows` changes. `pendingRows` (`{ added, moved, leaving }`) counts what waits, and `release()` puts the
  waiting rows in their places. A sort or search the person makes applies at once. It needs a `rowId` that reads a real key.
- `failed` takes your words when the rows could not be loaded. They replace every row and `labels.empty`, in one `role="alert"`, so a load that
  failed is never read as "no rows". Set it back to `""` when the rows are there. The snippet has the markup.
- `labels.hiddenSort(header, direction)` is shown above the rows, and read with the table's description, when a sorted column is hidden.
- `applyRowChanges(rows, { add, update, remove }, rowId)` applies a batch of changes and returns what it skipped, with the reason.

## Server mode

With `processing: "server"` the grid shows `rows` as your server filtered, sorted and paged them, in the order given (Svelte §8.180 to
§8.183). The grid fetches nothing: listen for `lily:filter`, `lily:sort` and `lily:page`, load, and set the new state.

- `totalRows` sets the pager and `aria-rowcount`, and says that `rows` is one page. Leave it out when `rows` is everything the server
  found, and the grid pages them.
- Set `busy` as soon as you ask, and give a `rowId` that reads a real key. A search is announced when its rows arrive, with
  `labels.pageStatus(page, pageCount, rowCount)`; `labels.filterAnnouncement` is not used.
- Select-all and exports cover only the rows loaded, and `hold()` does nothing.
- If you pasted an earlier `snippet.html`, paste the new one: it has `announceAnswer()`, `aria-busy` and the row numbers.

When to use it, with measured numbers: [Client, virtualized or server](../lily-design-system-svelte-data-grid/index.md#client-virtualized-or-server).

## Keyboard

Only the active cell is in the tab order. Arrows move; Home / End go to the row's ends (Ctrl or Cmd: the grid's corners);
PageUp / PageDown move ten rows; right-to-left swaps the horizontal arrows. Enter or Space on a header sorts (Shift adds a sort
key); on the selection cell it toggles the row (the header's selects the page).

## Install

```sh
npm install @lilydesignsystem/alpine-data-grid alpinejs
```

Lily™ and Lily Design System™ are trademarks.
