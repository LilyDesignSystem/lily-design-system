/**
 * The data grid's saved view: column widths, hidden columns, sort and column order, never rows or selection. Reading and
 * writing never throw: storage may be full, blocked by privacy settings, absent on a server, or hold something unreadable
 * (tasks.md P12-T11).
 *
 * What is read is checked entry by entry (tasks.md P80-T5), because it may have been written by an older release, for
 * columns that have since gone, or by hand: a width that is not a positive number, an entry for a column the grid no longer
 * has, and a sort that is not `{ columnId, direction }` are dropped, and the rest is kept. A view carries `version`; one
 * from another version is passed to the consumer's `upgrade` hook, or ignored when there is none. A view saved before
 * versions (no `version`) has today's fields and is read as version 0.
 */

/** The version of the saved view this release writes. */
export const VIEW_STATE_VERSION = 1;

export type ViewState<Sort> = {
    columnWidths?: Record<string, number>;
    hiddenColumnIds?: string[];
    sort?: Sort;
    columnOrder?: string[];
};

/**
 * Turns a view saved by another version into today's shape: given the parsed object and its `version` (0 when it has
 * none), it returns the view to read, or `null` to ignore it. What it returns is checked like any saved view.
 */
export type ViewStateUpgrade = (saved: Record<string, unknown>, version: number) => unknown;

export type ViewStateOptions = {
    /** The grid's column ids: an entry for any other column is dropped. Empty or absent, no entry is dropped for its id. */
    columnIds?: readonly string[];
    /** The consumer's upgrade hook for a view saved by another version. */
    upgrade?: ViewStateUpgrade;
};

/** What a saved view may hold, every field unchecked. */
type SavedView = {
    version?: unknown;
    columnWidths?: unknown;
    hiddenColumnIds?: unknown;
    sort?: unknown;
    columnOrder?: unknown;
};

const SORT_DIRECTIONS = ["ascending", "descending", "none"];

const isRecord = (value: unknown): value is Record<string, unknown> =>
    typeof value === "object" && value !== null && !Array.isArray(value);

/** A saved view, checked: `null` when it is not a view (or another version with no upgrade), else what is valid in it. */
export function readViewState<Sort>(
    value: unknown,
    options: ViewStateOptions = {},
): ViewState<Sort> | null {
    if (!isRecord(value)) return null;
    let saved: unknown = value;
    const raw = value as SavedView;
    const version = typeof raw.version === "number" ? raw.version : 0;
    if (version !== VIEW_STATE_VERSION) {
        if (options.upgrade) {
            try {
                saved = options.upgrade(value, version);
            } catch {
                return null;
            }
            if (!isRecord(saved)) return null;
        } else if (raw.version !== undefined) return null;
    }
    const view = saved as SavedView;
    const ids = options.columnIds?.length ? new Set(options.columnIds) : null;
    const known = (id: unknown): id is string => typeof id === "string" && (!ids || ids.has(id));
    const idList = (list: unknown) =>
        Array.isArray(list) ? [...new Set(list.filter(known))] : undefined;
    const result: ViewState<Sort> = {};
    if (isRecord(view.columnWidths))
        result.columnWidths = Object.fromEntries(
            Object.entries(view.columnWidths).filter(
                ([id, width]) =>
                    known(id) && typeof width === "number" && Number.isFinite(width) && width > 0,
            ),
        ) as Record<string, number>;
    const hidden = idList(view.hiddenColumnIds);
    if (hidden) result.hiddenColumnIds = hidden;
    const sort = (isRecord(view.sort) ? view.sort : {}) as {
        columnId?: unknown;
        direction?: unknown;
    };
    if (known(sort.columnId) && SORT_DIRECTIONS.includes(sort.direction as string))
        result.sort = { columnId: sort.columnId, direction: sort.direction } as Sort;
    const order = idList(view.columnOrder);
    if (order) result.columnOrder = order;
    return result;
}

/** The view saved under `key`, checked (`readViewState`), or `null` when there is none or it cannot be read. */
export function loadViewState<Sort>(
    key: string,
    options: ViewStateOptions = {},
): ViewState<Sort> | null {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        return readViewState<Sort>(JSON.parse(raw), options);
    } catch {
        return null;
    }
}

/** Saves the view under `key`, with this release's `version`; a failure is ignored. */
export function saveViewState<Sort>(key: string, state: ViewState<Sort>): void {
    try {
        localStorage.setItem(key, JSON.stringify({ version: VIEW_STATE_VERSION, ...state }));
    } catch {
        // quota, privacy mode, or no storage on a server
    }
}
