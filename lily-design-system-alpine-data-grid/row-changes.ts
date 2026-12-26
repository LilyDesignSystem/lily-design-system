/**
 * Applying a batch of row changes (tasks.md P100-T5). A feed sends what was added, changed and removed; this gives back a new list of
 * rows, and says what it could not do and why, so a feed whose ids have drifted is noticed and not dropped in silence. Pure:
 * the list passed in and its rows are never changed, and it never throws for a bad entry.
 */

/** The changes, applied in this order: removals, then updates, then additions. */
export type RowChanges<Row> = {
    /** Rows to add at the end. */
    add?: readonly Row[];
    /** The fields that changed, merged into their row, with whatever `rowId` reads. */
    update?: readonly Partial<Row>[];
    /** Ids of rows to remove. */
    remove?: Iterable<string>;
};

/** A change that was not made. `index` is its place in its own list. */
export type SkippedRowChange = {
    change: "add" | "update" | "remove";
    index: number;
    /** `unknown-id`: no such row; `duplicate-id`: a row with this id is already there; `no-id`: `rowId` gave none for it. */
    reason: "unknown-id" | "duplicate-id" | "no-id";
    id?: string;
};

export type RowChangeResult<Row> = {
    /** The new rows; the same list as before when nothing changed. */
    rows: readonly Row[];
    added: string[];
    updated: string[];
    removed: string[];
    skipped: SkippedRowChange[];
};

/** `rows` with `changes` made. `rowId` reads a row's own id (never its position), and is also given the partial rows in `update`. */
export function applyRowChanges<Row extends object>(
    rows: readonly Row[],
    changes: RowChanges<Row>,
    rowId: (row: Row) => string,
): RowChangeResult<Row> {
    const idOf = (row: unknown): string | undefined => {
        if (typeof row !== "object" || row === null) return undefined;
        try {
            const id: unknown = rowId(row as Row);
            return typeof id === "string" && id !== "" ? id : undefined;
        } catch {
            return undefined; // rowId read a field this partial row does not carry
        }
    };
    const removed: string[] = [];
    const updated = new Set<string>();
    const added: string[] = [];
    const skipped: SkippedRowChange[] = [];

    const present = new Set(rows.map(idOf));
    const gone = new Set<string>();
    [...(changes.remove ?? [])].forEach((id, index) => {
        if (present.delete(id)) {
            gone.add(id);
            removed.push(id);
        } else skipped.push({ change: "remove", index, reason: "unknown-id", id });
    });

    const patches = new Map<string, Partial<Row>>();
    (changes.update ?? []).forEach((patch, index) => {
        const id = idOf(patch);
        if (id === undefined) skipped.push({ change: "update", index, reason: "no-id" });
        else if (!present.has(id))
            skipped.push({ change: "update", index, reason: "unknown-id", id });
        else {
            patches.set(id, { ...patches.get(id), ...patch });
            updated.add(id);
        }
    });

    const extra: Row[] = [];
    (changes.add ?? []).forEach((row, index) => {
        const id = idOf(row);
        if (id === undefined) skipped.push({ change: "add", index, reason: "no-id" });
        else if (present.has(id))
            skipped.push({ change: "add", index, reason: "duplicate-id", id });
        else {
            present.add(id);
            added.push(id);
            extra.push(row);
        }
    });

    if (removed.length + updated.size + added.length === 0)
        return { rows, added, updated: [], removed, skipped };
    const next = rows
        .filter((row) => {
            const id = idOf(row);
            return id === undefined || !gone.has(id);
        })
        .map((row) => {
            const patch = patches.get(idOf(row) ?? "");
            return patch ? { ...row, ...patch } : row;
        });
    return { rows: [...next, ...extra], added, updated: [...updated], removed, skipped };
}
