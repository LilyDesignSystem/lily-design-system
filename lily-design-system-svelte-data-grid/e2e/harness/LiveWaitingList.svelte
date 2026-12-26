<script lang="ts">
    // A live waiting list (tasks.md P100-T4, docs/patterns/healthcare "Dashboards"): updates arrive on a timer, no row moves
    // until the person asks, and nothing is said by colour alone.
    //
    // - holdOrder keeps every row in place while values change; the "Show" button places what waited.
    // - "Pause updates" stops the list changing at all (WCAG 2.2.2). What arrives meanwhile is kept and counted.
    // - A changed row says what changed in words, in its own column.
    // - One status sentence per update sums it up. No change is announced on its own.
    import { tick } from "svelte";
    import DataGrid from "../../DataGrid.svelte";
    import { applyRowChanges, type PendingRows, type RowChanges } from "../../index.js";
    import type { DataGridColumn } from "../../DataGrid.svelte";

    type Patient = { id: string; name: string; waited: number; change: string };

    let rows = $state.raw<Patient[]>([
        { id: "p1", name: "Alys Morgan", waited: 95, change: "" },
        { id: "p2", name: "Bilal Khan", waited: 60, change: "" },
        { id: "p3", name: "Chidi Obi", waited: 30, change: "" },
    ]);
    const columns: DataGridColumn[] = [
        { id: "name", header: "Patient", rowHeader: true },
        { id: "waited", header: "Minutes waited", sortable: true },
        { id: "change", header: "What changed" },
    ];
    // Stands in for the server: one batch each time.
    const batches: RowChanges<Patient>[] = [
        {
            add: [{ id: "p4", name: "Dana Levi", waited: 120, change: "Arrived by transfer" }],
            update: [{ id: "p3", waited: 130, change: "Wait corrected from 30 minutes" }],
        },
        { remove: ["p2"], update: [{ id: "p1", waited: 100, change: "Wait updated" }] },
    ];

    let paused = $state(false);
    let placing = $state(false);
    let next = 0;
    let missed = $state.raw<RowChanges<Patient>[]>([]);
    let pending = $state.raw<PendingRows>({ added: 0, moved: 0, leaving: 0 });
    let said = $state("");
    const waiting = $derived(pending.added + pending.moved + pending.leaving);

    function apply(changes: RowChanges<Patient>[]) {
        const count = { added: 0, updated: 0, removed: 0 };
        for (const change of changes) {
            const result = applyRowChanges(rows, change, (row) => row.id);
            rows = [...result.rows];
            count.added += result.added.length;
            count.updated += result.updated.length;
            count.removed += result.removed.length;
        }
        said = `Arrived: ${count.added}. Updated: ${count.updated}. Left: ${count.removed}.`;
    }
    $effect(() => {
        const timer = setInterval(() => {
            const batch = batches[next];
            if (!batch) return;
            next += 1;
            if (paused) missed = [...missed, batch];
            else apply([batch]);
        }, 5000);
        return () => clearInterval(timer);
    });
    function pause() {
        paused = !paused;
        if (paused || missed.length === 0) return;
        apply(missed);
        missed = [];
    }
    async function place() {
        placing = true; // the hold ends for one update, so the waiting rows take their places
        await tick();
        placing = false;
    }
</script>

<button
    id="pause"
    type="button"
    onclick={pause}>{paused ? "Resume updates" : "Pause updates"}</button
>
{#if paused}<p id="paused">Paused. Updates waiting: {missed.length}</p>{/if}
<!-- Always there, so the focus is not lost when nothing is left to place. -->
<button
    id="place"
    type="button"
    aria-disabled={waiting === 0}
    onclick={() => waiting > 0 && place()}>Put changed rows in order ({waiting})</button
>
<p
    id="said"
    role="status"
>
    {said}
</p>
<DataGrid
    label="Waiting list"
    coverageLabel="Everyone in the emergency department, longest wait first"
    {columns}
    {rows}
    rowId={(row) => String(row.id)}
    sort={{ columnId: "waited", direction: "descending" }}
    holdOrder={!placing}
    onPendingRows={(rows) => (pending = rows)}
/>
