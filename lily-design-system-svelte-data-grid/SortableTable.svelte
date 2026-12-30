<script
    lang="ts"
    module
>
    import type { Snippet } from "svelte";
    import type {
        DataGridColumn,
        DataGridMessages,
        DataGridSort,
        Props as DataGridProps,
    } from "./data-grid-types";

    type StrictOmit<T, K extends PropertyKey> = {
        [P in keyof T as P extends K ? never : P]: T[P];
    };

    export type SortableTableProps = StrictOmit<DataGridProps, "mode" | "sort" | "thenBy"> & {
        /** Current primary sort state. Bindable. */
        sort?: DataGridSort;
        /** Secondary sort keys for Shift+click multi-column sort. Bindable. */
        thenBy?: DataGridSort[];
        /** Plain-text empty state shown when rows is empty and no empty snippet is provided. */
        emptyText?: string;
        /** Convenience shorthand for messages.sortAnnouncement. */
        sortAnnouncement?: DataGridMessages["sortAnnouncement"];
        /** Optional custom empty snippet (wins over emptyText). */
        empty?: Snippet;
    };
</script>

<script lang="ts">
    // SortableTable: a plain accessible sortable HTML table preset over DataGrid.
    //
    // Sets mode="table" (role="table", ordinary Tab order, no APG grid keyboard model) and
    // defaults every column to sortable: true unless a column explicitly sets sortable: false.
    // Accepts plain emptyText (or an empty snippet) and sortAnnouncement (merged into messages),
    // with zero hardcoded English strings or default locale (AGENTS/internationalization.md).
    import DataGrid from "./DataGrid.svelte";

    let {
        label,
        columns,
        rows,
        sort = $bindable<DataGridSort>({ columnId: "", direction: "none" }),
        thenBy = $bindable<DataGridSort[]>([]),
        emptyText = undefined,
        empty = undefined,
        sortAnnouncement = undefined,
        messages = undefined,
        ...restProps
    }: SortableTableProps = $props();

    const sortableColumns: DataGridColumn[] = $derived(
        columns.map((col) => (col.sortable === undefined ? { ...col, sortable: true } : col)),
    );

    const mergedMessages: DataGridMessages | undefined = $derived(
        sortAnnouncement ? { ...messages, sortAnnouncement } : messages,
    );
</script>

{#snippet fallbackEmpty()}
    <p>{emptyText}</p>
{/snippet}

<DataGrid
    {label}
    {rows}
    mode="table"
    columns={sortableColumns}
    bind:sort
    bind:thenBy
    messages={mergedMessages}
    empty={empty ?? (emptyText !== undefined ? fallbackEmpty : undefined)}
    {...restProps}
/>
