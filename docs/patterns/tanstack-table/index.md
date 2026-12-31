# Pattern: TanStack Table with Lily™ markup

For a team that already keeps its table state in [TanStack Table](https://tanstack.com/table). TanStack sorts, pages and
filters the rows and draws nothing. Lily draws the table and makes it accessible: a caption, header cells that are buttons
with `aria-sort`, and a labelled navigation for the pages. Neither needs to know about the other.

Starting from nothing? Lily's own [`svelte-data-grid`](../../../lily-design-system-svelte-data-grid/index.md) needs less code:
`SortableTable` for a table like this one, `DataGrid` for editing, selection or many rows.

## The table

Svelte 5, `@tanstack/svelte-table` 9.3.8 and `@lilydesignsystem/svelte-headless`. The `onsort` prop is newer than 0.27.2: until
the next release, put your own `<button>` in the header cell and set `aria-sort` on the cell.

```svelte
<script lang="ts">
  import {
    createPaginatedRowModel,
    createSortedRowModel,
    createTable,
    FlexRender,
    rowPaginationFeature,
    rowSortingFeature,
    tableFeatures,
    type ColumnDef,
  } from "@tanstack/svelte-table";
  import {
    PaginationList,
    PaginationListItem,
    PaginationNav,
    Table,
    TableBody,
    TableHead,
    TableRow,
    TableTD,
    TableTH,
  } from "@lilydesignsystem/svelte-headless";

  type Person = { id: string; name: string; team: string; joined: string };

  // The words are yours, here in one place to translate.
  let {
    people,
    locale,
    words,
  }: {
    people: Person[];
    locale: string;
    words: {
      caption: string;
      name: string;
      team: string;
      joined: string;
      pages: string;
      previous: string;
      next: string;
      position: (page: number, pages: number) => string;
    };
  } = $props();

  // Outside reactive code, so TanStack keeps its row models between changes.
  const features = tableFeatures({
    rowSortingFeature,
    rowPaginationFeature,
    sortedRowModel: createSortedRowModel(),
    paginatedRowModel: createPaginatedRowModel(),
  });

  const day = $derived(new Intl.DateTimeFormat(locale, { dateStyle: "medium", timeZone: "UTC" }));
  const collator = $derived(new Intl.Collator(locale, { numeric: true }));

  const columns: ColumnDef<typeof features, Person>[] = [
    {
      accessorKey: "name",
      header: () => words.name,
      sortFn: (a, b) => collator.compare(a.original.name, b.original.name),
    },
    {
      accessorKey: "team",
      header: () => words.team,
      sortFn: (a, b) => collator.compare(a.original.team, b.original.team),
    },
    {
      accessorKey: "joined",
      header: () => words.joined,
      sortFn: (a, b) => a.original.joined.localeCompare(b.original.joined, "en"),
    },
  ];

  const table = createTable({
    features,
    columns,
    get data() {
      return people;
    },
    getRowId: (person) => person.id,
    initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
  });

  const ariaSort = (sorted: false | "asc" | "desc") =>
    sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none";

  const page = $derived(table.atoms.pagination.get().pageIndex);

  // The buttons stay focusable at either end, so the keyboard focus is not lost there.
  function turn(by: -1 | 1) {
    if (by < 0 ? table.getCanPreviousPage() : table.getCanNextPage()) table.setPageIndex(page + by);
  }
</script>

<Table>
  <caption>{words.caption}</caption>
  <TableHead>
    {#each table.getHeaderGroups() as group (group.id)}
      <TableRow>
        {#each group.headers as header (header.id)}
          <TableTH
            sort={ariaSort(header.column.getIsSorted())}
            onsort={(next) =>
              table.setSorting(
                next === "none" ? [] : [{ id: header.column.id, desc: next === "descending" }],
              )}><FlexRender {header} /></TableTH
          >
        {/each}
      </TableRow>
    {/each}
  </TableHead>
  <TableBody>
    {#each table.getRowModel().rows as row (row.id)}
      <TableRow>
        <TableTH scope="row">{row.original.name}</TableTH>
        <TableTD>{row.original.team}</TableTD>
        <TableTD>
          <time datetime={row.original.joined}>{day.format(new Date(row.original.joined))}</time>
        </TableTD>
      </TableRow>
    {/each}
  </TableBody>
</Table>

<PaginationNav label={words.pages}>
  <PaginationList label={words.pages}>
    <PaginationListItem>
      <button
        type="button"
        class="button"
        aria-disabled={!table.getCanPreviousPage()}
        onclick={() => turn(-1)}>{words.previous}</button
      >
    </PaginationListItem>
    <PaginationListItem>
      <span role="status">{words.position(page + 1, table.getPageCount())}</span>
    </PaginationListItem>
    <PaginationListItem>
      <button
        type="button"
        class="button"
        aria-disabled={!table.getCanNextPage()}
        onclick={() => turn(1)}>{words.next}</button
      >
    </PaginationListItem>
  </PaginationList>
</PaginationNav>
```

## What each part does

- **Sorting.** `TableTH` reports the direction that a press asks for: ascending, descending, then none. Pass it to
  `table.setSorting` instead of TanStack's own `getToggleSortingHandler()`, which starts some columns, such as numbers, with
  descending. A screen reader then finds the same order on every column, and the same as in Lily's data grid.
- **The order of names.** TanStack's built-in sort functions compare characters, which puts "Élan" after "Zebra".
  `Intl.Collator` with the reader's locale puts each name where they would look for it.
- **State.** Leave it inside the table and read it with `table.atoms`. When this recipe was tested with the page number held outside
  the table (`createTableState`), the page did not turn. TanStack goes back to the first page when the rows or their order change.
- **The pager.** The buttons use `aria-disabled`, not `disabled`: a button that becomes disabled drops the keyboard focus. The
  `role="status"` says the new position after each press.
- **The name column** is a `TableTH scope="row"`, so a screen reader says whose row it is in.
- **Rows from a server.** Set `manualSorting` and `manualPagination`, give `rowCount`, and fetch when the state changes. The markup
  stays the same.

Use `Table`, not `DataTable`, for a table that people read. `DataTable` is a grid: arrow keys move between its cells, which helps
only when the cells hold controls.

## How it was tested

On 2026-12-31, in a new Vite application, in Chromium, Firefox and WebKit: sorting and paging with the keyboard, focus kept
after each press, `aria-sort`, Swedish order, and no axe findings. Not tested with a screen reader. It is not run again on each change,
so check it against your versions.
