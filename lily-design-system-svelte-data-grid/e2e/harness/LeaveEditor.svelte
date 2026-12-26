<script lang="ts">
    // tasks.md P89-T1f: rows sorted by the column that is edited, so saving an edit can move them.
    import DataGrid from "../../DataGrid.svelte";
    import type { DataGridColumn } from "../../DataGrid.svelte";

    let rows = $state.raw([
        { id: "a", name: "Ann", dose: 1 },
        { id: "b", name: "Bo", dose: 2 },
        { id: "c", name: "Cy", dose: 3 },
    ]);
    let calls = $state(0);
    const columns: DataGridColumn[] = [
        { id: "name", header: "Name", editable: true },
        { id: "dose", header: "Dose", sortable: true, editable: true, editor: "number" },
    ];
</script>

<label>Search <input type="search" /></label>
<output id="calls">{calls}</output>
<DataGrid
    label="Patients"
    messages={{ selectRow: (name) => `Select ${name}` }}
    warnMissingLabels={false}
    {columns}
    {rows}
    rowId={(row) => String(row.id)}
    selectionMode="multiple"
    sort={{ columnId: "dose", direction: "ascending" }}
    onCellEdit={(edit) => {
        calls += 1;
        rows = rows.map((row) =>
            row.id === edit.rowId ? { ...row, [edit.columnId]: edit.value } : row,
        );
    }}
/>
