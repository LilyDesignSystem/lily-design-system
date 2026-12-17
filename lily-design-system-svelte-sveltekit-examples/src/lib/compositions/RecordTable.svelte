<script
    lang="ts"
    module
>
    /** A column: a key into each row's cells, and its visible heading. */
    export type RecordColumn = { key: string; label: string };
    /** A row: an id, the text of each cell, and an optional link for its first cell. */
    export type RecordRow = { id: string; cells: Record<string, string>; href?: string };
</script>

<script lang="ts">
    // RecordTable: a composition, not a catalog component (tasks.md P96-T25, from the Roadmaps tracker's "Lists and
    // loading"). A table row and its narrow card: the same records as a Table where its container is wide, and as a list
    // of cards where it is narrow.
    //
    // - Both forms are rendered and CSS shows one (a container query in review-and-lists.css), with display: none on the
    //   other, which takes it out of the accessibility tree too. A table restyled with display: block would lose its table
    //   semantics in some browsers, so the table stays a table.
    // - The first column is each row's header (th scope="row"), and in a card its heading: with href, a link, so the row
    //   and its card lead to the same place.
    // - A card is a description list: each value keeps its column's name beside it, as a table cell keeps its header.
    // - The caller keeps the columns, their order and their words.
    import "#lib/css/review-and-lists.css";
    import Table from "#lib/components/Table/Table.svelte";
    import TableHead from "#lib/components/TableHead/TableHead.svelte";
    import TableBody from "#lib/components/TableBody/TableBody.svelte";
    import TableRow from "#lib/components/TableRow/TableRow.svelte";
    import TableTH from "#lib/components/TableTH/TableTH.svelte";
    import TableTD from "#lib/components/TableTD/TableTD.svelte";

    let {
        label,
        columns,
        rows,
    }: {
        /** Names the table and the card list. */
        label: string;
        /** The first column is each row's header and each card's heading. */
        columns: RecordColumn[];
        rows: RecordRow[];
    } = $props();

    const [first, ...rest] = $derived(columns);
</script>

<div class="record-table">
    <Table {label}>
        <TableHead>
            <TableRow>
                {#each columns as column (column.key)}
                    <TableTH scope="col">{column.label}</TableTH>
                {/each}
            </TableRow>
        </TableHead>
        <TableBody>
            {#each rows as row (row.id)}
                <TableRow data-row={row.id}>
                    <TableTH scope="row">
                        {#if row.href}<a href={row.href}>{row.cells[first.key]}</a>{:else}{row
                                .cells[first.key]}{/if}
                    </TableTH>
                    {#each rest as column (column.key)}
                        <TableTD>{row.cells[column.key]}</TableTD>
                    {/each}
                </TableRow>
            {/each}
        </TableBody>
    </Table>
    <ul
        class="record-table-cards"
        aria-label={label}
    >
        {#each rows as row (row.id)}
            <li
                class="record-table-card"
                data-row={row.id}
            >
                <h3>
                    {#if row.href}<a href={row.href}>{row.cells[first.key]}</a>{:else}{row.cells[
                            first.key
                        ]}{/if}
                </h3>
                <dl>
                    {#each rest as column (column.key)}
                        <div>
                            <dt>{column.label}</dt>
                            <dd>{row.cells[column.key]}</dd>
                        </div>
                    {/each}
                </dl>
            </li>
        {/each}
    </ul>
</div>
