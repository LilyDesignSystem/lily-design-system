/**
 * The state rules of a grid, as pure functions: what a header click does to the sort, what a row click does to the selection,
 * where a moved column lands, how wide a resized one may be and how far a pinned one sits from its edge. Framework-neutral, so
 * every catalog can use the same rules and they are tested without a browser (tasks.md P12-T11). The component keeps its own
 * state, events and announcements; it calls these to learn the next value.
 */

export type SortDirectionValue = "ascending" | "descending" | "none";
export type SortState = { columnId: string; direction: SortDirectionValue };

/**
 * What activating a sortable header does. A plain click replaces the whole sort and clears `thenBy`: ascending, then
 * descending, then off. With `additive` (Shift) and a primary sort already in force on another column, the column joins
 * `thenBy` ascending, flips to descending, then leaves.
 */
export function nextSort(
    sort: SortState,
    thenBy: readonly SortState[],
    columnId: string,
    additive: boolean,
):
    | { kind: "then"; thenBy: SortState[]; direction: SortDirectionValue }
    | { kind: "primary"; sort: SortState; clearsThenBy: boolean } {
    if (additive && sort.direction !== "none" && sort.columnId && sort.columnId !== columnId) {
        const current = thenBy.find((k) => k.columnId === columnId);
        const next: SortState[] = !current
            ? [...thenBy, { columnId, direction: "ascending" }]
            : current.direction === "ascending"
              ? thenBy.map((k) =>
                    k.columnId === columnId ? { columnId, direction: "descending" as const } : k,
                )
              : thenBy.filter((k) => k.columnId !== columnId);
        return {
            kind: "then",
            thenBy: next,
            direction: next.find((k) => k.columnId === columnId)?.direction ?? "none",
        };
    }
    const next: SortState =
        sort.columnId !== columnId
            ? { columnId, direction: "ascending" }
            : sort.direction === "ascending"
              ? { columnId, direction: "descending" }
              : sort.direction === "descending"
                ? { columnId: "", direction: "none" }
                : { columnId, direction: "ascending" };
    return { kind: "primary", sort: next, clearsThenBy: thenBy.length > 0 };
}

/**
 * The selection after a row is activated, or `null` when the grid is not selectable. `ids` are the ids of every row in
 * display order and `index` the activated row's place in them (not on the page); `anchorId` is the row activated before it, `null`
 * for none. The anchor is an id, not a place, so sorting or filtering in between does not move it to another row; one that is no
 * longer in `ids` is no anchor (tasks.md P98-T4).
 * Single mode toggles one row. Multiple: Shift adds the range from the anchor, Ctrl or Meta toggles one, a plain click selects
 * only this row (or clears it when it is already the only one).
 */
export function nextSelection(options: {
    mode: "none" | "single" | "multiple";
    selected: readonly string[];
    ids: readonly string[];
    index: number;
    anchorId: string | null;
    shift?: boolean;
    ctrl?: boolean;
    meta?: boolean;
}): string[] | null {
    const { mode, selected, ids, index } = options;
    if (mode === "none") return null;
    const id = ids[index];
    const isSelected = selected.includes(id);
    if (mode === "single") return isSelected ? [] : [id];
    const anchor = options.anchorId === null ? -1 : ids.indexOf(options.anchorId);
    if (options.shift && anchor >= 0) {
        const [start, end] = anchor < index ? [anchor, index] : [index, anchor];
        return [...new Set([...selected, ...ids.slice(start, end + 1)])];
    }
    if (options.ctrl || options.meta)
        return isSelected ? selected.filter((x) => x !== id) : [...selected, id];
    return isSelected && selected.length === 1 ? [] : [id];
}

/**
 * The selection after the select-all control is used. `ids` are the rows it covers: every row the filter leaves, or those on the
 * page. When all of them are selected they are cleared, else all are added. A selected row outside them (hidden by a filter, or on
 * another page) is left as it was: the control says nothing about it (tasks.md P100-T2).
 */
export function nextSelectAll(selected: readonly string[], ids: readonly string[]): string[] {
    const covered = new Set(ids);
    const others = selected.filter((id) => !covered.has(id));
    const chosen = new Set(selected);
    return ids.every((id) => chosen.has(id)) ? others : [...others, ...ids];
}

/** How many of the grid's rows are selected but not among the rows shown: those a filter hides. A stale id counts for nothing. */
export function hiddenSelectionCount(
    selected: readonly string[],
    allIds: readonly string[],
    shownIds: readonly string[],
): number {
    const shown = new Set(shownIds);
    const chosen = new Set(selected);
    return allIds.filter((id) => chosen.has(id) && !shown.has(id)).length;
}

/** Where a column goes when it is moved to a visible position: the new full order and the position it landed on, or `null`. */
export function moveColumnOrder(
    visibleIds: readonly string[],
    fullOrder: readonly string[],
    columnId: string,
    toVisibleIndex: number,
): { order: string[]; to: number; count: number } | null {
    if (!Number.isInteger(toVisibleIndex)) return null;
    const ids = [...visibleIds];
    const from = ids.indexOf(columnId);
    const to = Math.min(Math.max(toVisibleIndex, 0), ids.length - 1);
    if (from === -1 || from === to) return null;
    ids.splice(to, 0, ...ids.splice(from, 1));
    // Hidden columns keep their places in the full order; visible ones are re-sequenced around them.
    const visible = new Set(ids);
    let next = 0;
    const order = fullOrder.map((id) => (visible.has(id) ? ids[next++] : id));
    return { order, to, count: ids.length };
}

/** A resized column's width, never narrower than `min`. */
export function clampWidth(width: number, min: number): number {
    return Math.max(min, width);
}

/**
 * How far a pinned column sits from its edge: the widths of the pinned columns before it (start) or after it (end), or
 * `undefined` until every one of them has a known width.
 */
export function pinnedOffset<Column extends { id: string; pinned?: "start" | "end" }>(
    visible: readonly Column[],
    column: Column,
    widthOf: (column: Column) => number | undefined,
): number | undefined {
    if (!column.pinned) return undefined;
    const i = visible.findIndex((c) => c.id === column.id);
    const others = column.pinned === "start" ? visible.slice(0, i) : visible.slice(i + 1);
    const widths = others.filter((c) => c.pinned === column.pinned).map(widthOf);
    if (widths.some((w) => w === undefined)) return undefined;
    return (widths as number[]).reduce((a, w) => a + w, 0);
}

/** A copy of `set` with `id` added, or removed when it is there. */
export function toggled(set: ReadonlySet<string>, id: string): Set<string> {
    const next = new Set(set);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    return next;
}
