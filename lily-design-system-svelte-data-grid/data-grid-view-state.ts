/**
 * The data grid's saved view: column widths, hidden columns, sort and column order, never rows or selection. Reading and
 * writing never throw: storage may be full, blocked by privacy settings, absent on a server, or hold something unreadable
 * (tasks.md P12-T11).
 */

export type ViewState<Sort> = {
    columnWidths?: Record<string, number>;
    hiddenColumnIds?: string[];
    sort?: Sort;
    columnOrder?: string[];
};

/** The view saved under `key`, or `null` when there is none or it cannot be read. A `columnOrder` that is not a list is dropped. */
export function loadViewState<Sort>(key: string): ViewState<Sort> | null {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const saved = JSON.parse(raw) as ViewState<Sort> | null;
        if (!saved) return null;
        if (!Array.isArray(saved.columnOrder)) delete saved.columnOrder;
        return saved;
    } catch {
        return null;
    }
}

/** Saves the view under `key`; a failure is ignored. */
export function saveViewState<Sort>(key: string, state: ViewState<Sort>): void {
    try {
        localStorage.setItem(key, JSON.stringify(state));
    } catch {
        // quota, privacy mode, or no storage on a server
    }
}
