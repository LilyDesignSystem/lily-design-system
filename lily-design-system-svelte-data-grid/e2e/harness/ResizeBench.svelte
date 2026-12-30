<script lang="ts">
    // The column-resizing benchmark's grid (tasks.md P88-T6): ?resize=<rows>&columns=<n>, drawn in full, or windowed with &virtual.
    import DataGrid from "../../DataGrid.svelte";
    import type { DataGridColumn, DataGridRow } from "../../DataGrid.svelte";

    const params = new URLSearchParams(location.search);
    const count = Number(params.get("resize"));
    const virtual = params.has("virtual");
    const columns: DataGridColumn[] = Array.from(
        { length: Number(params.get("columns")) },
        (_, c) => ({
            id: `c${c}`,
            header: `Column ${c + 1}`,
            width: 120,
            resizable: true,
        }),
    );
    const rows: DataGridRow[] = Array.from({ length: count }, (_, r) =>
        Object.fromEntries(columns.map((column, c) => [column.id, `${r + 1}.${c + 1}`])),
    );
</script>

<div
    id="scroller"
    class={params.has("themed") ? "themed" : undefined}
    style={virtual ? undefined : "height:600px;overflow:auto"}
>
    <DataGrid
        label="People"
        {columns}
        {rows}
        messages={{ resizeHandle: (header) => `Resize ${header}` }}
        virtualize={virtual ? { rowHeight: 32, height: 600 } : undefined}
    />
</div>

<style>
    :global(.data-grid tr) {
        height: 32px;
    }
    :global(.data-grid td) {
        white-space: nowrap;
    }
    /* ?themed leaves the handle to the theme under test (e2e/resize-handle.spec.ts). */
    :global(#scroller:not(.themed) .data-grid-resize-handle) {
        display: inline-block;
        inline-size: 8px;
        block-size: 16px;
    }
</style>
