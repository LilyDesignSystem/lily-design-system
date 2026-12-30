/** A column's sort state, the values of `aria-sort` that a sortable header uses. */
export type SortDirection = "ascending" | "descending" | "none";

/** What pressing a sortable header asks for next: ascending, then descending, then off, as the data grid does. */
export function nextSortDirection(current: SortDirection | undefined): SortDirection {
    return current === "ascending" ? "descending" : current === "descending" ? "none" : "ascending";
}
