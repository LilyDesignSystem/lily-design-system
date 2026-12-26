<script lang="ts">
    // tasks.md P88-T1: a grid whose rows a server filters, sorts and pages. The "server" here is a function that answers after
    // 300 ms, or after 700 ms for a search of one letter, so that an answer can arrive after a later one.
    import DataGrid from "../../DataGrid.svelte";
    import type { DataGridColumn, DataGridRow, DataGridSort } from "../../DataGrid.svelte";

    const PAGE_SIZE = 5;
    const NAMES = ["Ann", "Bea", "Cai", "Dai", "Eve", "Ffion", "Gwen"];
    const ALL = Array.from({ length: 23 }, (_, i) => ({
        id: `p${i}`,
        name: `${NAMES[(i * 3) % NAMES.length]} ${i}`,
        ward: (i * 5) % 11,
    }));
    type Query = { filter: string; sort: DataGridSort; page: number };

    async function load({ filter, sort, page }: Query, signal: AbortSignal) {
        await new Promise((resolve) => setTimeout(resolve, filter.length === 1 ? 700 : 300));
        signal.throwIfAborted();
        const found = ALL.filter((row) => row.name.toLowerCase().includes(filter.toLowerCase()));
        if (sort.direction !== "none") {
            const way = sort.direction === "ascending" ? 1 : -1;
            const read = (row: DataGridRow) => row[sort.columnId] as string | number;
            found.sort((a, b) => (read(a) < read(b) ? -way : read(a) > read(b) ? way : 0));
        }
        return {
            rows: found.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE),
            total: found.length,
        };
    }

    const columns: DataGridColumn[] = [
        { id: "name", header: "Name", sortable: true },
        { id: "ward", header: "Ward", sortable: true },
    ];
    let filter = $state("");
    let sort = $state<DataGridSort>({ columnId: "", direction: "none" });
    let page = $state(1);
    let rows = $state.raw<DataGridRow[]>([]);
    let totalRows = $state(0);
    let busy = $state(true);

    $effect(() => {
        const request = new AbortController();
        busy = true;
        load({ filter, sort, page }, request.signal).then(
            (answer) => {
                rows = answer.rows;
                totalRows = answer.total;
                busy = false;
            },
            () => {}, // a later question replaced this one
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
    rowId={(row) => String(row.id)}
    pageSize={PAGE_SIZE}
    bind:filter
    bind:sort
    bind:page
    messages={{
        search: "Search",
        previousPage: "Previous page",
        nextPage: "Next page",
        pageStatus: (at, pages, count) => `Page ${at} of ${pages} (${count} rows)`,
        pageAnnouncement: (at, pages) => `Showing page ${at} of ${pages}`,
        filterAnnouncement: (count, all) => `${count} of ${all} rows match`,
        sortAnnouncement: (header, direction) => `Sorted by ${header}, ${direction}`,
    }}
/>
