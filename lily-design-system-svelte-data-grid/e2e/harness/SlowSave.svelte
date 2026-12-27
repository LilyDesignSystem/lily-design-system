<script lang="ts">
    // tasks.md P89-T1: a grid whose saves take a while and can fail. The row changes only when the save succeeds.
    import DataGrid from "../../DataGrid.svelte";
    import type { DataGridColumn } from "../../DataGrid.svelte";

    let rows = $state.raw([{ id: 1, name: "Bob", dose: 5 }]);
    let fails = $state(false);
    let calls = $state(0);
    const columns: DataGridColumn[] = [
        { id: "name", header: "Name", editable: true },
        { id: "dose", header: "Dose", editable: true, editor: "number" },
    ];
</script>

<label
    ><input
        type="checkbox"
        bind:checked={fails}
    /> Fail</label
>
<button type="button">Elsewhere</button>
<output id="calls">{calls}</output>
<DataGrid
    label="Patients"
    messages={{
        savingEdit: (header) => `Saving ${header}`,
        saveFailed: (header) => `${header} was not saved`,
        editAnnouncement: (header, value) => `${header} changed to ${value}`,
    }}
    {columns}
    {rows}
    rowId={(row) => String(row.id)}
    onCellEdit={async (edit) => {
        calls += 1;
        // Let the browser test finish its focus and duplicate-save checks before releasing the save.
        await new Promise<void>((resolve) => {
            window.addEventListener("finish-save", () => resolve(), { once: true });
        });
        if (fails) throw new Error("Failed to fetch");
        rows = rows.map((row) => ({ ...row, [edit.columnId]: edit.value }));
    }}
/>
