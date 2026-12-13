<script lang="ts">
    // tasks.md P80-T3: a grid whose Name column opens its editor on a typed key (editOnType). Each value the grid
    // reports is written into the row and listed below, so a test can see that it arrived once.
    import DataGrid from "../../DataGrid.svelte";
    import type { DataGridColumn } from "../../DataGrid.svelte";

    let rows = $state([
        { id: 1, name: "Bob", ward: "North" },
        { id: 2, name: "Alice", ward: "South" },
    ]);
    const columns: DataGridColumn[] = [
        { id: "name", header: "Name", editable: true, editOnType: true },
        { id: "ward", header: "Ward" },
    ];
    let edits: string[] = $state([]);
</script>

<DataGrid
    label="Patients"
    {columns}
    {rows}
    rowId={(row) => String(row.id)}
    onCellEdit={(e) => {
        edits = [...edits, String(e.value)];
        rows = rows.map((r) => (String(r.id) === e.rowId ? { ...r, [e.columnId]: e.value } : r));
    }}
/>
<ol id="edits">
    {#each edits as value, i (i)}
        <li>{value}</li>
    {/each}
</ol>
