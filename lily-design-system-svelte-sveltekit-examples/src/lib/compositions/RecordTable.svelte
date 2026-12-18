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
    // - Focus survives the change: a focused link, button or field in one form moves to the same one in the other.
    // - With `actions` and `details`, each row has one set of buttons, after its values in both forms. An open row's details
    //   are the next table row, or the end of the card. Open rows are kept by id, so a row stays open across the change.
    //   The details are drawn again in the new form: keep what is typed in them in your own state.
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

    import Button from "#lib/components/Button/Button.svelte";

    import { tick, type Snippet } from "svelte";

    let {
        label,
        columns,
        rows,
        view = undefined,
        tableFrom = 40,
        actionsLabel = undefined,
        actions = undefined,
        detailsButton = undefined,
        details = undefined,
        expanded = $bindable([]),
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
        /** Heading of the column of buttons, in the table form. Needed with actions or details. */
        actionsLabel?: string;
        /** A row's own buttons. Name each for its row: "Edit Cancer services". */
        actions?: Snippet<[RecordRow]>;
        /** The words of the button that opens a row's details, named for its row. Needed with details. */
        detailsButton?: Snippet<[RecordRow]>;
        /** What an open row shows. */
        details?: Snippet<[RecordRow]>;
        /** The ids of the open rows. Bindable. */
        expanded?: string[];
    } = $props();

    const uid = $props.id();
    const [first, ...rest] = $derived(columns);
    const hasButtons = $derived(!!actions || !!details);
    const toggle = (id: string) =>
        (expanded = expanded.includes(id)
            ? expanded.filter((each) => each !== id)
            : [...expanded, id]);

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

    // Keep focus on the same control when the form changes. Both forms draw a row's link, buttons and details in one order,
    // so note the row and which of its controls has focus before the change, then focus that one in the new form.
    let wrapper: HTMLElement | undefined = $state(undefined);
    let focused: { row: string; at: number } | undefined;
    const controls = (row: string) =>
        [...wrapper!.querySelectorAll<HTMLElement>("[data-row]")]
            .filter((el) => el.dataset.row === row)
            .flatMap((el) => [
                ...el.querySelectorAll<HTMLElement>(
                    "a[href], button, input, select, textarea, [tabindex]",
                ),
            ]);
    $effect.pre(() => {
        void shown;
        const active = document.activeElement;
        const row = wrapper?.contains(active)
            ? active?.closest<HTMLElement>("[data-row]")?.dataset.row
            : undefined;
        focused = row ? { row, at: controls(row).indexOf(active as HTMLElement) } : undefined;
    });
    $effect(() => {
        void shown;
        const was = focused;
        if (!was || !wrapper) return;
        focused = undefined;
        tick().then(() => {
            if (!wrapper || wrapper.contains(document.activeElement)) return;
            const now = controls(was.row);
            (now[was.at] ?? now[0])?.focus();
        });
    });
</script>

{#snippet buttons(row: RecordRow, at: number)}
    {#if details}
        <Button
            aria-expanded={expanded.includes(row.id)}
            aria-controls={expanded.includes(row.id) ? `${uid}-${at}` : undefined}
            onclick={() => toggle(row.id)}>{@render detailsButton?.(row)}</Button
        >
    {/if}
    {@render actions?.(row)}
{/snippet}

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
                    {#if hasButtons}<TableTH scope="col">{actionsLabel}</TableTH>{/if}
                </TableRow>
            </TableHead>
            <TableBody>
                {#each rows as row, at (row.id)}
                    <TableRow data-row={row.id}>
                        <TableTH scope="row">
                            {#if row.href}<a href={row.href}>{row.cells[first.key]}</a>{:else}{row
                                    .cells[first.key]}{/if}
                        </TableTH>
                        {#each rest as column (column.key)}
                            <TableTD>{row.cells[column.key]}</TableTD>
                        {/each}
                        {#if hasButtons}
                            <TableTD
                                ><div class="record-table-buttons">
                                    {@render buttons(row, at)}
                                </div></TableTD
                            >
                        {/if}
                    </TableRow>
                    {#if details && expanded.includes(row.id)}
                        <TableRow data-row={row.id}>
                            <TableTD colspan={columns.length + 1}
                                ><div id="{uid}-{at}">{@render details(row)}</div></TableTD
                            >
                        </TableRow>
                    {/if}
                {/each}
            </TableBody>
        </Table>
    {:else}
        <ul
            class="record-table-cards"
            aria-label={label}
        >
            {#each rows as row, at (row.id)}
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
                    {#if hasButtons}
                        <div class="record-table-buttons">{@render buttons(row, at)}</div>
                    {/if}
                    {#if details && expanded.includes(row.id)}
                        <div id="{uid}-{at}">{@render details(row)}</div>
                    {/if}
                </li>
            {/each}
        </ul>
    {/if}
</div>
