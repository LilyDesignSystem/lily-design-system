/**
 * The layout and move rules of a kanban board, as pure functions: apply optimistic moves, group the cards by column, filter
 * and sort what each column shows, split the columns into swimlane cells, lay the cells out as grid rows and lane headers,
 * choose which of them a virtualised board draws, and decide whether a move is allowed. Framework-neutral, so every catalog
 * can use the same rules and they are unit-tested without a browser (tasks.md P12-T11). The component keeps rendering, focus,
 * editing, dragging and events; it passes in its cards, columns and the consumer's callbacks.
 */
import { matchesSearch } from "./search-text";

/** What these functions read of a card. */
export type BoardCard = { id: string; columnId: string; laneId?: string; locked?: boolean };
/** What these functions read of a column. */
export type BoardColumn = { id: string; wipLimit?: number | null; strictLimit?: boolean };
/** What these functions read of a swimlane. */
export type BoardLane = { id: string };

/** The cards with each pending optimistic move applied: `optimistic` maps a card id to the column it is moving to. */
export function applyOptimistic<Card extends BoardCard>(
    cards: readonly Card[],
    optimistic: Readonly<Record<string, string>>,
): Card[] {
    return cards.map((c) => (c.id in optimistic ? { ...c, columnId: optimistic[c.id] } : c));
}

/** Every card in its column, in card order; a card whose column does not exist is left out. */
export function groupByColumn<Card extends BoardCard>(
    columns: readonly { id: string }[],
    cards: readonly Card[],
): Map<string, Card[]> {
    const map = new Map<string, Card[]>();
    for (const column of columns) map.set(column.id, []);
    for (const card of cards) map.get(card.columnId)?.push(card);
    return map;
}

/**
 * What each column shows: its cards through the consumer's `filter`, then every word of `search` (when it is not blank)
 * against `text(card)`, then sorted by `compare`. The input lists are not changed.
 */
export function viewByColumn<Card>(
    byColumn: ReadonlyMap<string, readonly Card[]>,
    options: {
        filter?: (card: Card) => boolean;
        search?: string;
        text: (card: Card) => string;
        compare?: (a: Card, b: Card) => number;
    },
): Map<string, Card[]> {
    const { filter, compare, text } = options;
    const search = options.search?.trim() ? options.search : "";
    const map = new Map<string, Card[]>();
    for (const [id, list] of byColumn) {
        let shown = filter ? list.filter(filter) : list.slice();
        if (search) shown = shown.filter((c) => matchesSearch(text(c), search));
        if (compare) shown.sort(compare);
        map.set(id, shown);
    }
    return map;
}

/** The key of one (column, lane) cell. Without lanes every card's lane is "". */
export const cellKey = (columnId: string, laneId: string): string => `${columnId}\u0000${laneId}`;

/** The shown cards of each (column, lane) cell, in column order then card order. */
export function groupCells<Card>(
    shownByColumn: ReadonlyMap<string, readonly Card[]>,
    laneOf: (card: Card) => string,
): Map<string, Card[]> {
    const map = new Map<string, Card[]>();
    for (const [columnId, list] of shownByColumn)
        for (const card of list) {
            const key = cellKey(columnId, laneOf(card));
            const group = map.get(key);
            if (group) group.push(card);
            else map.set(key, [card]);
        }
    return map;
}

/** One line of the board: a lane's header, or a row of cards with its global (`data-row`) index and its row within the lane. */
export type BoardSlot<Lane> =
    | { kind: "lane"; lane: Lane }
    | { kind: "row"; rowIndex: number; laneId: string; laneRow: number };

/**
 * The board's lines, top to bottom. With lanes, each lane is a header followed by as many rows as its fullest open column
 * has cards, and at least one so a card can be dropped into it; a collapsed lane is its header alone. Without lanes (`lanes`
 * empty) there is one anonymous band, and `keepEmptyRow` keeps one row when no column has a card, for an empty column's
 * message.
 */
export function layoutSlots<Lane extends BoardLane>(options: {
    lanes: readonly Lane[];
    columnIds: readonly string[];
    collapsedLanes: readonly string[];
    collapsedColumns: readonly string[];
    cells: ReadonlyMap<string, readonly unknown[]>;
    keepEmptyRow: boolean;
}): BoardSlot<Lane>[] {
    const hasLanes = options.lanes.length > 0;
    const bands: readonly BoardLane[] = hasLanes ? options.lanes : [{ id: "" }];
    const open = options.columnIds.filter((id) => !options.collapsedColumns.includes(id));
    const out: BoardSlot<Lane>[] = [];
    let rowIndex = 0;
    for (const lane of bands) {
        if (hasLanes) out.push({ kind: "lane", lane: lane as Lane });
        if (hasLanes && options.collapsedLanes.includes(lane.id)) continue;
        let rows = 0;
        for (const id of open)
            rows = Math.max(rows, options.cells.get(cellKey(id, lane.id))?.length ?? 0);
        if (hasLanes) rows = Math.max(rows, 1);
        else if (rows === 0 && options.keepEmptyRow) rows = 1;
        for (let laneRow = 0; laneRow < rows; laneRow++)
            out.push({ kind: "row", rowIndex: rowIndex++, laneId: lane.id, laneRow });
    }
    return out;
}

/** What a virtualised board draws: a slot (by its index in the slots), or a spacer as tall as the slots it stands for. */
export type BoardRenderItem =
    { kind: "slot"; index: number } | { kind: "spacer"; height: number; key: string };

/**
 * The slots to draw: those in view plus `overscan`, and always `activeSlot` (the roving tab stop's row, so the grid never
 * leaves the tab order), with a spacer for each gap and one after the last. Without `virtualize`, every slot. `activeSlot`
 * and `scrollTop` are read only when virtualised, so a board that draws every slot does not depend on them.
 */
export function windowSlots(
    total: number,
    activeSlot: () => number,
    scrollTop: () => number,
    virtualize: { rowHeight: number; height: number; overscan?: number } | undefined,
): BoardRenderItem[] {
    if (!virtualize) return Array.from({ length: total }, (_, index) => ({ kind: "slot", index }));
    const { rowHeight } = virtualize;
    const overscan = virtualize.overscan ?? 3;
    const top = scrollTop();
    const start = Math.max(0, Math.floor(top / rowHeight) - overscan);
    const end = Math.min(total, Math.ceil((top + virtualize.height) / rowHeight) + overscan);
    const indices = new Set<number>();
    for (let i = start; i < end; i++) indices.add(i);
    const active = activeSlot();
    if (active >= 0 && active < total) indices.add(active);
    const items: BoardRenderItem[] = [];
    let previous = -1;
    for (const index of [...indices].sort((a, b) => a - b)) {
        if (index - previous > 1)
            items.push({
                kind: "spacer",
                height: (index - previous - 1) * rowHeight,
                key: `spacer:${previous}`,
            });
        items.push({ kind: "slot", index });
        previous = index;
    }
    if (total - 1 - previous > 0)
        items.push({
            kind: "spacer",
            height: (total - 1 - previous) * rowHeight,
            key: `spacer:${previous}`,
        });
    return items;
}

/** The scroll offset that brings slot `index` fully into view, or the current one when it already is. */
export function revealOffset(
    index: number,
    scrollTop: number,
    virtualize: { rowHeight: number; height: number },
): number {
    const top = index * virtualize.rowHeight;
    if (top < scrollTop) return top;
    if (top + virtualize.rowHeight > scrollTop + virtualize.height)
        return top + virtualize.rowHeight - virtualize.height;
    return scrollTop;
}

/**
 * Whether moving `card` to `toColumn` (and `toLaneId`, when given) is refused: a lane change without `allowLaneChange`, a
 * column the consumer's `allowedColumns` leaves out, the consumer's `canMove`, or the destination's strict WIP limit,
 * counting `extra` cards already admitted to it in the same group move. Staying in the same cell is never refused (it is
 * not a move).
 */
export function isMoveRefused<
    Card extends BoardCard,
    Column extends BoardColumn,
    Lane extends BoardLane,
>(
    card: Card,
    toColumn: Column,
    options: {
        lanes: readonly Lane[];
        laneOf: (card: Card) => string;
        countIn: (columnId: string) => number;
        extra?: number;
        toLaneId?: string;
        allowLaneChange?: boolean;
        allowedColumns?: (card: Card) => readonly string[];
        canMove?: (card: Card, toColumn: Column, toLane: Lane | undefined) => boolean;
    },
): boolean {
    const hasLanes = options.lanes.length > 0;
    const { toLaneId } = options;
    const laneChange = hasLanes && toLaneId !== undefined && toLaneId !== options.laneOf(card);
    if (laneChange && !options.allowLaneChange) return true;
    const sameColumn = toColumn.id === card.columnId;
    if (sameColumn && !laneChange) return false;
    if (
        !sameColumn &&
        options.allowedColumns &&
        !options.allowedColumns(card).includes(toColumn.id)
    )
        return true;
    const laneId = toLaneId ?? options.laneOf(card);
    const toLane = hasLanes ? options.lanes.find((l) => l.id === laneId) : undefined;
    if (options.canMove && !options.canMove(card, toColumn, toLane)) return true;
    return (
        !sameColumn &&
        !!toColumn.strictLimit &&
        toColumn.wipLimit != null &&
        options.countIn(toColumn.id) + (options.extra ?? 0) >= toColumn.wipLimit
    );
}

/** The columns a move menu offers for `card`: its own, and those `allowedColumns` permits (every column without it). */
export function moveTargets<Card extends BoardCard, Column extends { id: string }>(
    card: Card,
    columns: readonly Column[],
    allowedColumns?: (card: Card) => readonly string[],
): Column[] {
    if (!allowedColumns) return columns.slice();
    const allowed = allowedColumns(card);
    return columns.filter((c) => c.id === card.columnId || allowed.includes(c.id));
}

/** The cards that move with `card`: the whole selection, in card order, when `card` is in a selection of two or more. */
export function movingGroup<Card extends BoardCard>(
    card: Card,
    cards: readonly Card[],
    selected: ReadonlySet<string>,
    selectable: boolean,
): Card[] {
    if (!selectable || !selected.has(card.id) || selected.size < 2) return [card];
    return cards.filter((c) => selected.has(c.id));
}

/** The column ids with `columnId` moved to `toIndex` (clamped), or null when it is unknown or already there. */
export function reorderColumns(
    ids: readonly string[],
    columnId: string,
    toIndex: number,
): { ids: string[]; to: number } | null {
    const from = ids.indexOf(columnId);
    const to = Math.min(Math.max(toIndex, 0), ids.length - 1);
    if (from === -1 || from === to) return null;
    const next = ids.slice();
    next.splice(to, 0, ...next.splice(from, 1));
    return { ids: next, to };
}

/** The undo stack with `group` pushed, keeping the newest `limit` steps; an empty group changes nothing. */
export function pushUndo<Step>(stack: readonly Step[][], group: Step[], limit = 50): Step[][] {
    if (group.length === 0) return stack.slice();
    return [...stack.slice(-(limit - 1)), group];
}
