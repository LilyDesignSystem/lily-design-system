<script lang="ts">
    // tasks.md P80-T3: a grid whose Name column opens its editor on a typed key (editOnType). Each value the grid
    // reports is written into the row and listed below, so a test can see that it arrived once.
    import DataGrid from "../../DataGrid.svelte";
    import type { DataGridColumn } from "../../DataGrid.svelte";

    let locale = $state("de");
    let rows = $state([
        { id: 1, name: "Bob", ward: "North", dose: 1.234 },
        { id: 2, name: "Alice", ward: "South", dose: 1.234e-7 },
    ]);
    let editable = $state(true);
    const columns: DataGridColumn[] = $derived([
        { id: "name", header: "Name", editable: true, editOnType: true },
        { id: "ward", header: "Ward", resizable: true, width: 120 },
        { id: "dose", header: "Dose", editable, editor: "number" },
    ]);
    let edits: string[] = $state([]);
</script>

<select
    aria-label="Locale"
    bind:value={locale}
>
    <option value="de">de</option>
    <option value="en">en</option>
    <option value="">Default</option>
</select>
<select
    aria-label="Server update"
    onchange={(event) => {
        if (event.currentTarget.value === "lock") editable = false;
        else rows = rows.map((row) => (row.id === 1 ? { ...row, dose: 9 } : row));
    }}
>
    <option value="">None</option>
    <option value="lock">Lock</option>
    <option value="refresh">Refresh</option>
</select>
<DataGrid
    label="Patients"
    {locale}
    messages={{
        resizeHandle: (header) => `Resize ${header}`,
        editCell: (header, name) => `Edit ${header} for ${name}`,
        cellEditor: (header) => header,
        invalidValue: (header) => `${header} is invalid`,
        editError: (_, message) => message,
        editConflict: (header) => `${header} changed elsewhere`,
        editAnnouncement: (header, value) => `${header} changed to ${value}`,
        editCancelAnnouncement: (header) => `${header} edit cancelled`,
        undoAnnouncement: (header, value) => `${header} restored to ${value}`,
        redoAnnouncement: (header, value) => `${header} changed to ${value}`,
    }}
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
