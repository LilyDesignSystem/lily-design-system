/**
 * The layout rules of a Gantt chart, as pure functions: civil-date arithmetic, the columns a range and time unit make, the
 * task hierarchy and each parent's derived span, which tasks a search or filter shows, what each column is marked with,
 * the zoom steps, a bar's moved or resized range, and which rows a virtualised chart draws. Framework-neutral, so every
 * catalog uses the same rules and they are unit-tested without a browser (tasks.md P12-T11). The component keeps
 * rendering, focus, editing, dragging and events.
 *
 * Dates are ISO `YYYY-MM-DD` civil dates, computed in UTC epoch days only, never local-midnight `Date`s, so no column
 * boundary lands on the wrong day across a daylight-saving change.
 */
import { weekdayOfEpochDay } from "./dependency-arrows";
import { matchesSearch } from "./search-text";

/** What these functions read of a task. */
export type LayoutTask = { id: string; parentId?: string; start?: string; end?: string };
/** One column of the timeline, inclusive. */
export type GanttColumn = { start: string; end: string };
export type GanttTimeUnit = "day" | "week" | "month";
/** A task in display order with its depth, and whether it has children. */
export type FlatRow<Task> = { task: Task; depth: number; hasChildren: boolean };
/** A civil date range, inclusive; empty strings for an unscheduled task. */
export type DateRange = { start: string; end: string };

/** Days since 1970-01-01 of an ISO date. */
export function parseISOToEpochDay(iso: string): number {
    const [y, m, d] = iso.split("-").map(Number);
    return Math.floor(new Date(0).setUTCFullYear(y, m - 1, d) / 86400000);
}

/** The ISO date of a day since 1970-01-01. */
export function epochDayToISO(epochDay: number): string {
    const date = new Date(epochDay * 86400000);
    const y = date.getUTCFullYear();
    const m = String(date.getUTCMonth() + 1).padStart(2, "0");
    const d = String(date.getUTCDate()).padStart(2, "0");
    return `${String(y).padStart(4, "0")}-${m}-${d}`;
}

/** Add whole days to an ISO date, UTC-safe. */
export function addDays(iso: string, days: number): string {
    return epochDayToISO(parseISOToEpochDay(iso) + days);
}

/** -1 / 0 / 1: ordinary string comparison works for zero-padded ISO dates. */
export function compareISO(a: string, b: string): number {
    return a < b ? -1 : a > b ? 1 : 0;
}

/** The last day of the calendar month `iso` falls in, UTC-safe. */
export function endOfMonth(iso: string): string {
    const [y, m] = iso.split("-").map(Number);
    // Day 0 of the next month is the last day of this one.
    return epochDayToISO(Math.floor(new Date(0).setUTCFullYear(y, m, 0) / 86400000));
}

/** Whether two inclusive ranges share a day. */
export function rangesOverlap(aStart: string, aEnd: string, bStart: string, bEnd: string): boolean {
    return compareISO(aStart, bEnd) <= 0 && compareISO(bStart, aEnd) <= 0;
}

/** The columns a `range` and `timeUnit` make; the last is cut at `range.end`. At most 10,000. */
export function generateColumns(range: DateRange, timeUnit: GanttTimeUnit): GanttColumn[] {
    const columns: GanttColumn[] = [];
    let cursor = range.start;
    while (compareISO(cursor, range.end) <= 0 && columns.length < 10000) {
        let periodEnd =
            timeUnit === "day"
                ? cursor
                : timeUnit === "week"
                  ? addDays(cursor, 6)
                  : endOfMonth(cursor);
        if (compareISO(periodEnd, range.end) > 0) periodEnd = range.end;
        columns.push({ start: cursor, end: periodEnd });
        cursor = addDays(periodEnd, 1);
    }
    return columns;
}

/** The index of the column holding `isoDate`, or -1. */
export function columnIndexOf(columns: readonly GanttColumn[], isoDate: string): number {
    return columns.findIndex((c) => rangesOverlap(c.start, c.end, isoDate, isoDate));
}

/**
 * Depth-first flatten of the parentId tree, skipping collapsed subtrees. A task whose `parentId` names no task is a
 * top-level row, not dropped.
 */
export function flattenTasks<Task extends LayoutTask>(
    tasks: readonly Task[],
    collapsed: ReadonlySet<string>,
): FlatRow<Task>[] {
    const ids = new Set(tasks.map((t) => t.id));
    const childrenOf = new Map<string | undefined, Task[]>();
    for (const task of tasks) {
        const key = task.parentId != null && ids.has(task.parentId) ? task.parentId : undefined;
        const list = childrenOf.get(key) ?? [];
        list.push(task);
        childrenOf.set(key, list);
    }
    const rows: FlatRow<Task>[] = [];
    // A parentId cycle has no top-level task, so it is never walked.
    const walk = (parentId: string | undefined, depth: number): void => {
        for (const task of childrenOf.get(parentId) ?? []) {
            const kids = childrenOf.get(task.id) ?? [];
            rows.push({ task, depth, hasChildren: kids.length > 0 });
            if (kids.length > 0 && !collapsed.has(task.id)) walk(task.id, depth + 1);
        }
    };
    walk(undefined, 0);
    return rows;
}

/**
 * Every task's effective range in one pass over the tree: a parent's start and end are the earliest start and latest end
 * of its scheduled descendants, never its own data. A `parentId` cycle cannot recurse forever: a task already on the
 * walk is read as a leaf.
 */
export function effectiveRanges<Task extends LayoutTask>(
    tasks: readonly Task[],
): Map<string, DateRange> {
    const childrenOf = new Map<string, Task[]>();
    for (const task of tasks) {
        if (task.parentId == null) continue;
        const list = childrenOf.get(task.parentId) ?? [];
        list.push(task);
        childrenOf.set(task.parentId, list);
    }
    const ranges = new Map<string, DateRange>();
    const onWalk = new Set<string>();
    const visit = (task: Task): DateRange => {
        const known = ranges.get(task.id);
        if (known) return known;
        const children = childrenOf.get(task.id) ?? [];
        if (children.length === 0 || onWalk.has(task.id))
            return { start: task.start ?? "", end: task.end ?? "" };
        onWalk.add(task.id);
        let start = "";
        let end = "";
        for (const child of children) {
            const r = visit(child);
            if (!r.start) continue; // an unscheduled child does not shape its parent's span
            if (!start || compareISO(r.start, start) < 0) start = r.start;
            if (!end || compareISO(r.end, end) > 0) end = r.end;
        }
        onWalk.delete(task.id);
        const range = { start, end };
        ranges.set(task.id, range);
        return range;
    };
    for (const task of tasks) ranges.set(task.id, visit(task));
    return ranges;
}

/** One task's effective range (see `effectiveRanges`). */
export function effectiveRange<Task extends LayoutTask>(
    task: Task,
    allTasks: readonly Task[],
): DateRange {
    return (
        effectiveRanges(allTasks).get(task.id) ?? { start: task.start ?? "", end: task.end ?? "" }
    );
}

/** The span a row draws: a parent's derived range, or a leaf's own dates. */
export function spanOf(
    task: LayoutTask,
    hasChildren: boolean,
    ranges: ReadonlyMap<string, DateRange>,
): DateRange {
    return hasChildren
        ? (ranges.get(task.id) ?? { start: "", end: "" })
        : { start: task.start ?? "", end: task.end ?? "" };
}

/**
 * The tasks a search and a filter match, or null when neither narrows: a task passes `filter` and contains every word
 * of `search` (when it is not blank) in `text(task)`.
 */
export function matchedTaskIds<Task extends LayoutTask>(
    tasks: readonly Task[],
    options: { filter?: (task: Task) => boolean; search?: string; text: (task: Task) => string },
): Set<string> | null {
    const { filter, text } = options;
    const search = options.search?.trim() ? options.search : "";
    if (!search && !filter) return null;
    return new Set(
        tasks
            .filter((t) => (!filter || filter(t)) && (!search || matchesSearch(text(t), search)))
            .map((t) => t.id),
    );
}

/** The matched tasks plus their ancestors, so a match is never shown without its context. Safe on a parentId cycle. */
export function withAncestors<Task extends LayoutTask>(
    matched: ReadonlySet<string>,
    byId: ReadonlyMap<string, Task>,
): Set<string> {
    const keep = new Set(matched);
    for (const id of matched) {
        const seen = new Set<string>([id]);
        for (
            let parent = byId.get(id)?.parentId;
            parent != null && byId.has(parent) && !seen.has(parent);
            parent = byId.get(parent)?.parentId
        ) {
            keep.add(parent);
            seen.add(parent);
        }
    }
    return keep;
}

/** The tasks in sibling order: sorted by `compare` (stable) when given, else as they are. */
export function orderTasks<Task>(
    tasks: readonly Task[],
    compare?: (a: Task, b: Task) => number,
): readonly Task[] {
    return compare ? [...tasks].sort(compare) : tasks;
}

/**
 * The rows the chart shows. While narrowing (`shown` is not null) collapse is ignored, so a match under a collapsed
 * parent can be found; otherwise collapsed subtrees are left out.
 */
export function visibleRows<Task extends LayoutTask>(
    ordered: readonly Task[],
    collapsed: ReadonlySet<string>,
    shown: ReadonlySet<string> | null,
): FlatRow<Task>[] {
    return shown
        ? flattenTasks(ordered, new Set()).filter((r) => shown.has(r.task.id))
        : flattenTasks(ordered, collapsed);
}

/** Every task that has children: the ones a collapse button applies to. */
export function parentTaskIds(tasks: readonly LayoutTask[]): string[] {
    const ids = new Set(tasks.map((t) => t.id));
    return Array.from(
        new Set(tasks.filter((t) => t.parentId != null).map((t) => t.parentId as string)),
    ).filter((id) => ids.has(id));
}

/** The markers in each column. */
export function markersByColumn<Marker extends { date: string }>(
    columns: readonly GanttColumn[],
    markers: readonly Marker[],
): Marker[][] {
    return columns.map((column) =>
        markers.filter((m) => rangesOverlap(column.start, column.end, m.date, m.date)),
    );
}

/** Whether each column holds `today` (never computed here, so it stays server-safe). */
export function todayColumns(
    columns: readonly GanttColumn[],
    today: string | undefined,
): boolean[] {
    return columns.map(
        (column) => today != null && rangesOverlap(column.start, column.end, today, today),
    );
}

/** Whether every day of each column is non-working by the consumer's calendar. */
export function nonWorkingColumns(
    columns: readonly GanttColumn[],
    isNonWorking: ((isoDate: string) => boolean) | undefined,
): boolean[] {
    return columns.map((column) => {
        if (!isNonWorking) return false;
        for (let d = column.start; compareISO(d, column.end) <= 0; d = addDays(d, 1)) {
            if (!isNonWorking(d)) return false;
        }
        return true;
    });
}

/** Whether each day column falls on one of `weekends` (0 or 7 = Sunday, as `Intl` numbers it); week and month columns never do. */
export function weekendColumns(
    columns: readonly GanttColumn[],
    weekends: readonly number[] | undefined,
): boolean[] {
    const days = weekends?.map((day) => day % 7);
    return columns.map(
        (column) =>
            !!days?.length &&
            column.start === column.end &&
            days.includes(weekdayOfEpochDay(parseISOToEpochDay(column.start))),
    );
}

/** Coarsest to finest. */
export const ZOOM_ORDER: readonly GanttTimeUnit[] = ["month", "week", "day"];

/** The unit one zoom step in (`1`, finer) or out (`-1`) from `timeUnit`, or undefined at the end. */
export function zoomStep(timeUnit: GanttTimeUnit, delta: 1 | -1): GanttTimeUnit | undefined {
    return ZOOM_ORDER[ZOOM_ORDER.indexOf(timeUnit) + delta];
}

/** A range entered end-first, start-first. */
export function orderedRange(a: string, b: string): DateRange {
    return compareISO(a, b) <= 0 ? { start: a, end: b } : { start: b, end: a };
}

/**
 * Alt+Arrow: the task moved one column (`delta`), keeping its length; with `endOnly` (Alt+Shift+Arrow) only its end
 * moves, and never before its start. Null when it cannot move or is unscheduled.
 */
export function shiftedRange(
    task: LayoutTask,
    columns: readonly GanttColumn[],
    delta: 1 | -1,
    endOnly: boolean,
): DateRange | null {
    if (!task.start || !task.end) return null;
    if (endOnly) {
        const target = columns[columnIndexOf(columns, task.end) + delta];
        return target && compareISO(task.start, target.end) <= 0
            ? { start: task.start, end: target.end }
            : null;
    }
    const target = columns[columnIndexOf(columns, task.start) + delta];
    if (!target) return null;
    const duration = parseISOToEpochDay(task.end) - parseISOToEpochDay(task.start);
    return { start: target.start, end: addDays(target.start, duration) };
}

/**
 * A bar dropped on `column`: moved there keeping its length, or, with `edge`, that edge moved there (the range never
 * inverts). Null when nothing changes or the task is unscheduled.
 */
export function droppedRange(
    task: LayoutTask,
    column: GanttColumn,
    edge: "start" | "end" | null,
): DateRange | null {
    if (!task.start || !task.end) return null;
    if (edge) {
        const start = edge === "start" ? column.start : task.start;
        const end = edge === "end" ? column.end : task.end;
        return compareISO(start, end) <= 0 && (start !== task.start || end !== task.end)
            ? { start, end }
            : null;
    }
    const duration = parseISOToEpochDay(task.end) - parseISOToEpochDay(task.start);
    return { start: column.start, end: addDays(column.start, duration) };
}

/** Days the current end has slipped past the baseline's end (negative: early); 0 for an unscheduled task. */
export function baselineVariance(currentEnd: string, baselineEnd: string): number {
    return currentEnd ? parseISOToEpochDay(currentEnd) - parseISOToEpochDay(baselineEnd) : 0;
}

/** A row, or a spacer standing for `height` px of rows that are not drawn. */
export type WindowItem =
    { kind: "spacer"; height: number; key: string } | { kind: "row"; index: number };

/**
 * Which rows a virtualised chart draws: those in view plus overscan, and always the roving tab stop's row so the grid
 * never leaves the tab order, with spacers for the gaps. Without `virtualize` every row, and the two getters are not
 * read (so a reactive caller does not rebuild every row on each scroll or focus move).
 */
export function windowRows(
    total: number,
    virtualize: { rowHeight: number; height: number; overscan?: number } | undefined,
    scrollTop: () => number,
    activeRow: () => number,
): WindowItem[] {
    if (!virtualize) return Array.from({ length: total }, (_, index) => ({ kind: "row", index }));
    const overscan = virtualize.overscan ?? 3;
    const top = scrollTop();
    const active = activeRow();
    const start = Math.max(0, Math.floor(top / virtualize.rowHeight) - overscan);
    const end = Math.min(
        total,
        Math.ceil((top + virtualize.height) / virtualize.rowHeight) + overscan,
    );
    const indices = new Set<number>();
    for (let i = start; i < end; i++) indices.add(i);
    if (active >= 0 && active < total) indices.add(active);
    const items: WindowItem[] = [];
    let previous = -1;
    for (const index of [...indices].sort((a, b) => a - b)) {
        if (index - previous > 1)
            items.push({
                kind: "spacer",
                height: (index - previous - 1) * virtualize.rowHeight,
                key: `spacer:${previous}`,
            });
        items.push({ kind: "row", index });
        previous = index;
    }
    if (total - 1 - previous > 0)
        items.push({
            kind: "spacer",
            height: (total - 1 - previous) * virtualize.rowHeight,
            key: `spacer:${previous}`,
        });
    return items;
}

/** The scroll offset that brings row `index` fully into view, or `scrollTop` when it already is. */
export function scrollToReveal(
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
