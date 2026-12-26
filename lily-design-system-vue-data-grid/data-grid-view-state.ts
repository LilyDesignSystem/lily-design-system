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
    /** The columns the person can hide and show. A saved hidden column that is not one of them is dropped: they could not bring it back (P100-T1). */
    hidableIds?: readonly string[];
    /** The consumer's upgrade hook for a view saved by another version. */
    upgrade?: ViewStateUpgrade;
};

/** A part of a saved view. */
export type ViewStatePart = "columnWidths" | "hiddenColumnIds" | "sort" | "columnOrder";

/**
 * Why a part of a saved view was left out: `invalid` (not of the expected shape), `unknown-column` (the grid no longer has
 * it), `not-hidable` (the person could not bring it back), `version` (saved by another version, with no usable upgrade) or
 * `unreadable` (not a view at all).
 */
export type ViewStateDropReason =
    "invalid" | "unknown-column" | "not-hidable" | "version" | "unreadable";

/** One thing left out of a restored view: `part` is `"view"` when it is the whole view. */
export type ViewStateDrop = {
    part: ViewStatePart | "view";
    reason: ViewStateDropReason;
    /** The column it was for, when there is one. */
    columnId?: string;
};

/** What a restore did: the parts now in force, and what was left out with the reason (P100-T6). */
export type ViewStateReport = { applied: ViewStatePart[]; dropped: ViewStateDrop[] };

/**
 * What a grid's columns allow a saved view to change, for `ViewStateOptions`. With no columns yet (they are still loading),
 * nothing is ruled out. `hasVisibilityControl` is whether the grid shows the control that brings a hidden column back.
 */
export function viewStateColumns(
    columns: readonly { id: string; hidable?: boolean }[],
    hasVisibilityControl: boolean,
): Omit<ViewStateOptions, "upgrade"> {
    if (columns.length === 0) return {};
    return {
        columnIds: columns.map((column) => column.id),
        hidableIds: columns
            .filter((column) => hasVisibilityControl && column.hidable)
            .map((column) => column.id),
    };
}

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
    return checkViewState<Sort>(value, options).view;
}

/** `readViewState`, with a report of what was applied and what was left out. */
export function checkViewState<Sort>(
    value: unknown,
    options: ViewStateOptions = {},
): { view: ViewState<Sort> | null; report: ViewStateReport } {
    const dropped: ViewStateDrop[] = [];
    const none = (reason: ViewStateDropReason) => ({
        view: null,
        report: { applied: [], dropped: [{ part: "view" as const, reason }] },
    });
    if (!isRecord(value)) return none("unreadable");
    let saved: unknown = value;
    const raw = value as SavedView;
    const version = typeof raw.version === "number" ? raw.version : 0;
    if (version !== VIEW_STATE_VERSION) {
        if (options.upgrade) {
            try {
                saved = options.upgrade(value, version);
            } catch {
                return none("version");
            }
            if (!isRecord(saved)) return none("version");
        } else if (raw.version !== undefined) return none("version");
    }
    const view = saved as SavedView;
    const ids = options.columnIds?.length ? new Set(options.columnIds) : null;
    /** Whether an entry for this column may be used; when not, says why in the report. */
    const usable = (
        part: ViewStatePart,
        id: unknown,
        hidable?: readonly string[],
    ): id is string => {
        if (typeof id !== "string") {
            dropped.push({ part, reason: "invalid" });
            return false;
        }
        const reason =
            ids && !ids.has(id)
                ? "unknown-column"
                : hidable && !hidable.includes(id)
                  ? "not-hidable"
                  : null;
        if (reason) dropped.push({ part, reason, columnId: id });
        return !reason;
    };
    const idList = (
        part: ViewStatePart,
        list: unknown,
        hidable?: readonly string[],
    ): string[] | undefined => {
        if (list === undefined) return undefined;
        if (!Array.isArray(list)) {
            dropped.push({ part, reason: "invalid" });
            return undefined;
        }
        return [...new Set(list)].filter((id) => usable(part, id, hidable));
    };
    const result: ViewState<Sort> = {};
    if (isRecord(view.columnWidths)) {
        result.columnWidths = Object.fromEntries(
            Object.entries(view.columnWidths).filter(([id, width]) => {
                if (!usable("columnWidths", id)) return false;
                if (typeof width === "number" && Number.isFinite(width) && width > 0) return true;
                dropped.push({ part: "columnWidths", reason: "invalid", columnId: id });
                return false;
            }),
        ) as Record<string, number>;
    } else if (view.columnWidths !== undefined)
        dropped.push({ part: "columnWidths", reason: "invalid" });
    const hidden = idList("hiddenColumnIds", view.hiddenColumnIds, options.hidableIds);
    if (hidden) result.hiddenColumnIds = hidden;
    // An unsorted grid saves `{ columnId: "", direction: "none" }`: nothing to apply, and nothing lost.
    const sort = view.sort as { columnId?: unknown; direction?: unknown } | undefined;
    if (isRecord(sort) && SORT_DIRECTIONS.includes(sort.direction as string)) {
        if (sort.columnId !== "" && usable("sort", sort.columnId))
            result.sort = { columnId: sort.columnId, direction: sort.direction } as Sort;
    } else if (sort !== undefined) dropped.push({ part: "sort", reason: "invalid" });
    const order = idList("columnOrder", view.columnOrder);
    if (order) result.columnOrder = order;
    return {
        view: result,
        report: { applied: Object.keys(result) as ViewStatePart[], dropped },
    };
}

/** The view saved under `key`, checked (`readViewState`), or `null` when there is none or it cannot be read. */
export function loadViewState<Sort>(
    key: string,
    options: ViewStateOptions = {},
): ViewState<Sort> | null {
    return restoreViewState<Sort>(key, options)?.view ?? null;
}

/** The view saved under `key` with a report of the restore, or `null` when nothing was saved or storage is blocked. */
export function restoreViewState<Sort>(
    key: string,
    options: ViewStateOptions = {},
): { view: ViewState<Sort> | null; report: ViewStateReport } | null {
    let raw: string | null;
    try {
        raw = localStorage.getItem(key);
    } catch {
        return null;
    }
    if (!raw) return null;
    let value: unknown;
    try {
        value = JSON.parse(raw);
    } catch {
        value = undefined; // not JSON: reported as unreadable
    }
    return checkViewState<Sort>(value, options);
}

/** Saves the view under `key`, with this release's `version`; a failure is ignored. */
export function saveViewState<Sort>(key: string, state: ViewState<Sort>): void {
    try {
        localStorage.setItem(key, JSON.stringify({ version: VIEW_STATE_VERSION, ...state }));
    } catch {
        // quota, privacy mode, or no storage on a server
    }
}
