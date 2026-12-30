<script lang="ts">
    // DataTableTH component
    //
    // A column header cell within a DataTable, rendered as a <th> element.
    // Used inside a <DataTableRow> within <DataTableHead> to label the columns
    // of the data table.
    //
    // Props:
    //   className — string, optional. CSS class name.
    //   colspan — number, optional. Number of columns this header cell spans.
    //   rowspan — number, optional. Number of rows to span, or zero for the rest of the row group.
    //   scope — "col" | "row" | "colgroup" | "rowgroup", default "col". Header scope.
    //   children — Snippet, optional. Header cell content.
    //   ...restProps — additional HTML attributes spread onto the <th>.
    //
    // Syntax:
    //   <DataTableHead>
    //     <DataTableRow>
    //       <DataTableTH>Name</DataTableTH>
    //       <DataTableTH>Email</DataTableTH>
    //     </DataTableRow>
    //   </DataTableHead>
    //
    // Keyboard:
    //   None — <th> is not interactive.
    //
    // Accessibility:
    //   - <th scope="col"> associates the header with its column for assistive tech
    //
    // Claude rules:
    //   - Headless: no CSS, no styles — consumer provides all styling
    //   - Must be used inside a <tr> within a DataTable
    //   - All header text is provided by the consumer via children
    //
    // References:
    //   - HTML th element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/th

    import type { SvelteHTMLElements } from "svelte/elements";
    import type { Snippet } from "svelte";
    import { nextSortDirection, type SortDirection } from "../table-sort";

    let {
        class: className = "",
        colspan,
        rowspan,
        scope = "col",
        sort = undefined,
        sortOrder = undefined,
        onsort = undefined,
        children,
        ...restProps
    }: {
        /** Number of columns this header cell spans. */
        colspan?: number;
        /** Number of rows to span, or zero for the rest of the row group. */
        rowspan?: number;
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
    } & Omit<SvelteHTMLElements["th"], "colspan" | "rowspan" | "scope" | "children"> = $props();
</script>

<!-- DataTableTH.svelte -->
<th
    class={["data-table-th", className]}
    {scope}
    colspan={colspan || undefined}
    {rowspan}
    aria-sort={sort ?? (onsort ? "none" : undefined)}
    data-sort-order={sortOrder}
    {...restProps}
>
    {#if onsort}
        <button
            type="button"
            class="data-table-th-sort-button"
            onclick={() => onsort(nextSortDirection(sort))}>{@render children?.()}</button
        >
    {:else}
        {@render children?.()}
    {/if}
</th>
