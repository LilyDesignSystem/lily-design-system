<script lang="ts">
    // The scrolling benchmark's grid (tasks.md P75-T8): ?scroll=<rows>, drawn in full, or windowed with &virtual.
    import DataGrid from "../../DataGrid.svelte";
    import type { DataGridColumn } from "../../DataGrid.svelte";

    const params = new URLSearchParams(location.search);
    const count = Number(params.get("scroll"));
    const virtual = params.has("virtual");
    const columns: DataGridColumn[] = ["id", "name", "email", "city", "score"].map((id) => ({
        id,
        header: id,
    }));
    const rows = Array.from({ length: count }, (_, i) => ({
        id: i + 1,
        name: `Person ${i + 1}`,
        email: `person${i + 1}@example.com`,
        city: ["Cardiff", "Lagos", "Osaka", "Lima", "Oslo"][i % 5],
        score: (i * 37) % 100,
    }));
</script>

<div
    id="scroller"
    style={virtual ? undefined : "height:600px;overflow:auto"}
>
    <DataGrid
        label="People"
        {columns}
        {rows}
        virtualize={virtual ? { rowHeight: 32, height: 600 } : undefined}
    />
</div>

<style>
    :global(.data-grid tr) {
        height: 32px;
    }
</style>
