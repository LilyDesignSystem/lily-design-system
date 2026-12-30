<script lang="ts">
    // TableTH component
    //
    // A header cell within a Table, rendered as a <th> element. Used inside
    // a <TableRow> within <TableHead> to label columns, or with scope="row"
    // to label a row.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   colSpan — number, optional. Number of columns this header cell spans.
    //   rowSpan — number, optional. Number of rows to span, or zero for the rest of the row group.
    //   scope — "col" | "row" | "colgroup" | "rowgroup", default "col". Header scope.
    //   children — Snippet, optional. Header cell content.
    //   ...restProps — additional HTML attributes spread onto the <th>.
    //
    // Accessibility:
    //   - <th scope="col"> associates the header with its column
    //   - <th scope="row"> associates the header with its row
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Must be used inside a <tr> within a Table
    //
    // References:
    //   - HTML th element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { nextSortDirection, type SortDirection } from "../table-sort";

    let {
        class: className = "",
        colSpan = undefined,
        rowSpan = undefined,
        scope = "col",
        sort = undefined,
        sortOrder = undefined,
        onsort = undefined,
        children,
        ...restProps
    }: {
        /** Number of columns this header cell spans. */
        colSpan?: number;
        /** Number of rows to span, or zero for the rest of the row group. */
        rowSpan?: number;
        /** Header scope. */
        scope?: "col" | "row" | "colgroup" | "rowgroup";
        /** How this column is sorted now; sets `aria-sort`. Leave unset on a column that cannot be sorted. */
        sort?: SortDirection;
        /** This column's place in a multi-column sort, 1 first; sets `data-sort-order`. */
        sortOrder?: number;
        /**
         * Makes the header a button. Called with the direction the press asks for (ascending, descending, then none);
         * reorder your rows and pass it back as `sort`.
         */
        onsort?: (next: SortDirection) => void;
        /** Header cell content. */
        children?: Snippet;
    } & Omit<SvelteHTMLElements["th"], "colSpan" | "rowSpan" | "scope" | "children"> = $props();
</script>

<!-- TableTH.svelte -->
<th
    class={["table-th", className]}
    {scope}
    colspan={colSpan || undefined}
    rowspan={rowSpan}
    aria-sort={sort ?? (onsort ? "none" : undefined)}
    data-sort-order={sortOrder}
    {...restProps}
>
    {#if onsort}
        <button
            type="button"
            class="table-th-sort-button"
            onclick={() => onsort(nextSortDirection(sort))}>{@render children?.()}</button
        >
    {:else}
        {@render children?.()}
    {/if}
</th>
