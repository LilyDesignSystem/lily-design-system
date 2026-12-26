/**
 * The data pipeline of a grid, as pure functions: order the columns, filter the rows, sort them, cut a page, and choose which rows
 * a virtualised grid draws. Framework-neutral, so it is unit-tested without a browser and every catalog can use the same rules
 * (tasks.md P12-T11). The component keeps rendering, focus, editing and events; it passes in how to read a cell.
 */

/** A row with the id it keeps through sorting, filtering and paging. */
export type PipelineEntry<Row> = { row: Row; id: string };

/** Columns in display order: those named in `order` first (in that order), the rest after in their own order. */
export function orderColumns<Column extends { id: string }>(
    columns: Column[],
    order: readonly string[],
): Column[] {
    if (order.length === 0) return columns;
    // Keep the first position of a repeated id. The stable sort leaves unlisted columns in place relative to one another.
    const ranks = new Map<string, number>();
    order.forEach((id, index) => {
        if (!ranks.has(id)) ranks.set(id, index);
    });
    const rank = (column: Column) => ranks.get(column.id) ?? order.length;
    return [...columns].sort((a, b) => rank(a) - rank(b));
}

/**
 * The columns to draw. A column in `hiddenIds` is left out only while it is `hidable` and the grid shows the control that
 * brings it back (`hasControl`): a column nobody can bring back is shown (tasks.md P100-T1).
 */
export function shownColumns<Column extends { id: string; hidable?: boolean }>(
    columns: Column[],
    hiddenIds: ReadonlySet<string>,
    hasControl: boolean,
): Column[] {
    if (!hasControl || hiddenIds.size === 0) return columns;
    return columns.filter((column) => !(column.hidable && hiddenIds.has(column.id)));
}

/**
 * Every word of the filter must appear in the row (any order, any cells). `index` holds one folded text per filterable cell
 * for each entry, in `columnIds` order. With a `field`, the words must all be in that column's cell; an unknown field means
 * the whole row. A `rowFilter` the application supplies is applied as well.
 */
export function filterEntries<Row>(
    entries: PipelineEntry<Row>[],
    options: {
        terms: readonly string[];
        index: () => string[][];
        columnIds: readonly string[];
        field?: string;
        rowFilter?: (row: Row) => boolean;
    },
): PipelineEntry<Row>[] {
    const { terms, rowFilter } = options;
    if (terms.length === 0 && !rowFilter) return entries;
    const index = terms.length > 0 ? options.index() : null;
    const only = options.field ? options.columnIds.indexOf(options.field) : -1;
    const rowText = (i: number): string => (only >= 0 ? index![i][only] : index![i].join(" "));
    return entries.filter((entry, i) => {
        if (rowFilter && !rowFilter(entry.row)) return false;
        if (!index) return true;
        const text = rowText(i);
        return terms.every((term) => text.includes(term));
    });
}

export type SortDirection = "ascending" | "descending" | "none" | undefined;

/** A sort key as stored: a column id and a direction. */
export type SortSpec = { columnId: string; direction?: SortDirection };

/** A sort key resolved to its column: the real, sortable ones only, with direction as 1 or -1. */
export type SortKey<Column> = { column: Column; dir: 1 | -1 };

/** The sort keys in order, the primary then each `thenBy`: those with a real column and a direction. */
export function resolveSortKeys<Column extends { id: string }>(
    sort: SortSpec,
    thenBy: readonly SortSpec[],
    columns: readonly Column[],
): SortKey<Column>[] {
    return [sort, ...thenBy]
        .map((k) => ({
            column: columns.find((c) => c.id === k.columnId),
            dir: k.direction === "ascending" ? 1 : k.direction === "descending" ? -1 : 0,
        }))
        .filter((k): k is SortKey<Column> => !!k.column && k.dir !== 0);
}

/**
 * The sort keys whose column is not on screen, so no header can say what orders the rows and the grid must say it in words
 * (tasks.md P100-T3). In the order they apply.
 */
export function unseenSortKeys<Column extends { id: string }>(
    keys: readonly SortKey<Column>[],
    visible: readonly Column[],
): { column: Column; direction: "ascending" | "descending" }[] {
    const seen = new Set(visible.map((column) => column.id));
    return keys
        .filter((key) => !seen.has(key.column.id))
        .map((key) => ({
            column: key.column,
            direction: key.dir === 1 ? "ascending" : "descending",
        }));
}

/**
 * Sorts entries by the keys, stably. Each key is read once per row (not twice per comparison). Missing values (`null`,
 * `undefined`) sort together at one end in both directions (`nulls`). A column's own `compare` wins; otherwise strings use
 * a numeric `Intl.Collator` for the column's `locale` or the grid's; anything else uses `>`.
 */
export function sortEntries<
    Row,
    Column extends { compare?: (a: never, b: never) => number; locale?: string },
>(
    entries: PipelineEntry<Row>[],
    keys: readonly SortKey<Column>[],
    options: {
        read: (column: Column, row: Row) => unknown;
        locale?: string;
        nulls?: "first" | "last";
    },
): PipelineEntry<Row>[] {
    if (keys.length === 0) return entries;
    const collators = keys.map((k) => {
        const tag = k.column.locale ?? options.locale;
        return tag ? new Intl.Collator(tag, { numeric: true }) : null;
    });
    const keyed = entries.map((entry) => ({
        entry,
        values: keys.map((k) => options.read(k.column, entry.row)),
    }));
    keyed.sort((a, b) => {
        for (let i = 0; i < keys.length; i++) {
            const { column, dir } = keys[i];
            const av = a.values[i];
            const bv = b.values[i];
            if (av === bv) continue;
            const aMissing = av === null || av === undefined;
            const bMissing = bv === null || bv === undefined;
            // Two missing values (null and undefined) tie: the next key decides.
            if (aMissing && bMissing) continue;
            if (aMissing || bMissing)
                return (aMissing ? 1 : -1) * (options.nulls === "first" ? -1 : 1);
            const collator = collators[i];
            const result = column.compare
                ? (column.compare as (x: unknown, y: unknown) => number)(av, bv) * dir
                : collator && typeof av === "string" && typeof bv === "string"
                  ? collator.compare(av, bv) * dir
                  : // Equal by value (two Date objects for one instant) is a tie, not "less than".
                    (av as never) > (bv as never)
                    ? dir
                    : (av as never) < (bv as never)
                      ? -dir
                      : 0;
            if (result !== 0) return result;
        }
        return 0;
    });
    return keyed.map((k) => k.entry);
}

/** Who filters, sorts and pages the rows: the grid (`"client"`), or the application's server (`"server"`, tasks.md P88-T1). */
export type DataGridProcessing = "client" | "server";

/**
 * How many rows there are to page through, and whether `rows` is already one page of them. In server mode with `totalRows`, the
 * rows are the page the server returned, so the grid cuts nothing. Without `totalRows` they are every row the server found, and
 * the grid still pages them.
 */
export function rowTotal(
    loaded: number,
    processing: DataGridProcessing,
    totalRows: number | undefined,
): { total: number; onePage: boolean } {
    return processing === "server" && totalRows !== undefined
        ? { total: totalRows, onePage: true }
        : { total: loaded, onePage: false };
}

/** The page the grid shows: the count of pages, the page clamped into range, and where it starts. No `pageSize` is one page. */
export function pagePlan(
    total: number,
    page: number,
    pageSize: number | undefined,
): { pageCount: number; page: number; start: number } {
    const pageCount = pageSize ? Math.max(1, Math.ceil(total / pageSize)) : 1;
    const clamped = Math.min(Math.max(page, 1), pageCount);
    return { pageCount, page: clamped, start: pageSize ? (clamped - 1) * pageSize : 0 };
}

/**
 * The roving position clamped to the cells that exist now. Filtering, paging or hiding a column can remove the cell the
 * position names; without the clamp no cell would be tabbable and the grid would drop out of the tab order.
 */
export function clampRoving(
    row: number,
    col: number,
    rowCount: number,
    lastCol: number,
): { row: number; col: number } {
    return {
        row: Math.max(-1, Math.min(row, rowCount - 1)),
        col: Math.max(0, Math.min(col, lastCol)),
    };
}

/** What a virtualised grid draws: a row, or a spacer standing for `rows` rows that are not drawn. */
export type RenderItem =
    { kind: "row"; index: number } | { kind: "spacer"; rows: number; key: string };

/**
 * The roving row and the scroll position are asked for only when virtualised: a grid that draws every row must not rebuild
 * its rows when focus moves (a framework that keys rows by item would lose focus).
 *
 * The rows to draw: those in view plus `overscan`, and always the roving tab stop's row (so Tab never loses it), with a
 * spacer for each gap and one after the last. Without `virtualize`, every row.
 */
export function windowItems(
    total: number,
    activeRow: () => number,
    scrollTop: () => number,
    virtualize: { rowHeight: number; height: number; overscan?: number } | undefined,
): RenderItem[] {
    if (!virtualize || !validWindow(virtualize))
        return Array.from({ length: total }, (_, index) => ({ kind: "row", index }));
    const extra = virtualize.overscan ?? 3;
    const overscan = Number.isFinite(extra) ? Math.max(0, Math.floor(extra)) : 0;
    // A filter or page change can shrink the body before the browser has
    // clamped scrollTop. Elastic scrolling can also put it outside the body.
    const offset = scrollTop();
    const last = Math.max(0, total * virtualize.rowHeight - virtualize.height);
    const top = Number.isFinite(offset) ? Math.min(last, Math.max(0, offset)) : 0;
    const active = activeRow();
    const start = Math.max(0, Math.floor(top / virtualize.rowHeight) - overscan);
    const end = Math.min(
        total,
        Math.ceil((top + virtualize.height) / virtualize.rowHeight) + overscan,
    );
    const indices = new Set<number>();
    for (let i = start; i < end; i++) indices.add(i);
    if (active >= 0 && active < total) indices.add(active);
    const items: RenderItem[] = [];
    let previous = -1;
    for (const index of [...indices].sort((a, b) => a - b)) {
        if (index - previous > 1)
            items.push({ kind: "spacer", rows: index - previous - 1, key: `spacer-${previous}` });
        items.push({ kind: "row", index });
        previous = index;
    }
    if (total - 1 - previous > 0)
        items.push({ kind: "spacer", rows: total - 1 - previous, key: `spacer-${previous}` });
    return items;
}

function validWindow({ rowHeight, height }: { rowHeight: number; height: number }): boolean {
    return Number.isFinite(rowHeight) && rowHeight > 0 && Number.isFinite(height) && height > 0;
}

/** The scroll offset that brings row `index` fully into view, or the current one when it already is. */
export function scrollToReveal(
    index: number,
    scrollTop: number,
    virtualize: { rowHeight: number; height: number },
): number {
    if (!validWindow(virtualize)) return scrollTop;
    const top = index * virtualize.rowHeight;
    if (top < scrollTop) return top;
    if (top + virtualize.rowHeight > scrollTop + virtualize.height)
        return top + virtualize.rowHeight - virtualize.height;
    return scrollTop;
}
