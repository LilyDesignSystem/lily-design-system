<script
    lang="ts"
    module
>
    /** One row: an opaque id the caller keeps, and whatever else its snippets read. */
    export type ExpandableRow = { id: string };
</script>

<script
    lang="ts"
    generics="Row extends ExpandableRow"
>
    // ExpandableList: a composition, not a catalog component (tasks.md P96-T15, from the Roadmaps tracker's "Reading and
    // editing records", the compact row). CollectionList (a native <ul>) + one Expander per row.
    //
    // - Each row's disclosure is one <button aria-expanded aria-controls> holding the row's summary, so a pointer press
    //   anywhere on the summary and Enter or Space on the button both open it.
    // - The row's own actions (Move, Edit) sit beside the button in .expander-actions, never inside it: each keeps its
    //   own target and its own tab stop, and pressing one never opens or closes the row.
    // - Which rows are open is the caller's (`expanded`, the open ids), so a row stays open across a re-sort or a filter.
    // - Closing a row whose details held focus returns focus to its button (Expander does this).
    import CollectionList from "#lib/components/CollectionList/CollectionList.svelte";
    import Expander from "#lib/components/Expander/Expander.svelte";
    import type { Snippet } from "svelte";

    let {
        rows,
        expanded = $bindable([]),
        label = undefined,
        rowLabel,
        summary,
        details,
        actions = undefined,
    }: {
        rows: Row[];
        /** The ids of the open rows. Bindable. */
        expanded?: string[];
        /** Names the list, when the heading above it does not. */
        label?: string;
        /** Each row's name: the button's name when the summary is not text, and the name of its details region. */
        rowLabel: (row: Row) => string;
        /** The button's content: phrasing content only, no controls. */
        summary: Snippet<[Row, boolean]>;
        /** What opening the row shows. */
        details: Snippet<[Row]>;
        /** The row's own controls, beside the button. */
        actions?: Snippet<[Row]>;
    } = $props();

    function setOpen(id: string, open: boolean) {
        expanded = open
            ? [...expanded.filter((e) => e !== id), id]
            : expanded.filter((e) => e !== id);
    }
</script>

<CollectionList
    class="expandable-list"
    {label}
>
    {#each rows as row (row.id)}
        {#snippet rowSummary()}{@render summary(row, expanded.includes(row.id))}{/snippet}
        {#snippet rowActions()}{@render actions?.(row)}{/snippet}
        <li
            class="expandable-list-row"
            data-row-id={row.id}
        >
            <!-- region={false}: an open row is part of the list, not a landmark of its own. -->
            <Expander
                label={rowLabel(row)}
                region={false}
                bind:expanded={() => expanded.includes(row.id), (open) => setOpen(row.id, open)}
                trigger={rowSummary}
                actions={actions ? rowActions : undefined}
            >
                {@render details(row)}
            </Expander>
        </li>
    {/each}
</CollectionList>
