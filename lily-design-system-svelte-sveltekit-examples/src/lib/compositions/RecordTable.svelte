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
    // - One form is rendered, never both: a page without the stylesheet, a reader mode or a search engine sees one list
    //   of records, not the same records twice. A table restyled with display: block would lose its table semantics in
    //   some browsers, so the table stays a table and the cards are a list.
    // - Which one: `view` when the caller chooses ("table" or "cards"); otherwise a ResizeObserver on the wrapper, which
    //   is the size container, picks the table once the space given is at least `tableFrom` rem wide (40 by default,
    //   so it follows the reader's font size), and the cards below that, like a container query. Before it has
    //   measured (server rendering, no script) it renders the cards, the narrow layout, which never scrolls sideways.
    //   With `view` set, nothing is observed.
    // - Focus survives the change: a focused link in one form moves to the same row's link in the other.
    // - data-view on the wrapper says which form is shown, for the consumer's CSS.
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

    import { tick } from "svelte";

    let {
        label,
        columns,
        rows,
        view = undefined,
        tableFrom = 40,
    }: {
        /** Names the table and the card list. */
        label: string;
        /** The first column is each row's header and each card's heading. */
        columns: RecordColumn[];
        rows: RecordRow[];
        /** The caller's choice of form; when unset, the space the wrapper is given decides. */
        view?: "table" | "cards";
        /** With no view: the inline size, in rem, from which the table is shown. */
        tableFrom?: number;
    } = $props();

    const [first, ...rest] = $derived(columns);

    let measured: "table" | "cards" | undefined = $state(undefined);
    const shown = $derived(view ?? measured ?? "cards");

    // Watch the wrapper's inline size only while the caller has not chosen a form (unused means free).
    function watch(node: HTMLElement) {
        if (view) return;
        const rem = () => parseFloat(getComputedStyle(document.documentElement).fontSize) || 16;
        const pick = (inline: number) =>
            (measured = inline >= tableFrom * rem() ? "table" : "cards");
        const observer = new ResizeObserver((entries) => {
            const entry = entries[entries.length - 1];
            pick(entry.contentBoxSize?.[0]?.inlineSize ?? entry.contentRect.width);
        });
        observer.observe(node);
        pick(node.clientWidth);
        return () => observer.disconnect();
    }

    // Keep focus on the same row when the form changes: note the focused row before the change, then focus its link,
    // or the row's first focusable element, in the new form.
    let wrapper: HTMLElement | undefined = $state(undefined);
    let focusedRow: string | undefined;
    $effect.pre(() => {
        void shown;
        const active = document.activeElement;
        focusedRow =
            wrapper && active && wrapper.contains(active)
                ? (active.closest<HTMLElement>("[data-row]")?.dataset.row ?? undefined)
                : undefined;
    });
    $effect(() => {
        void shown;
        const row = focusedRow;
        if (!row || !wrapper) return;
        focusedRow = undefined;
        tick().then(() => {
            if (!wrapper || wrapper.contains(document.activeElement)) return;
            const target = [...wrapper.querySelectorAll<HTMLElement>("[data-row]")]
                .find((el) => el.dataset.row === row)
                ?.querySelector<HTMLElement>(
                    "a[href], button, input, select, textarea, [tabindex]",
                );
            target?.focus();
        });
    });
</script>

<div
    class="record-table"
    data-view={shown}
    bind:this={wrapper}
    {@attach watch}
>
    {#if shown === "table"}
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
    {:else}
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
                        {#if row.href}<a href={row.href}>{row.cells[first.key]}</a>{:else}{row
                                .cells[first.key]}{/if}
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
    {/if}
</div>
