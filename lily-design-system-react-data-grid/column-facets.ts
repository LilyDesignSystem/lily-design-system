/**
 * What a column holds, for a menu that filters it: each different value with its label and how many rows have it, how many
 * rows have none, and the lowest and highest of a number or date column. Pure and framework-neutral (tasks.md P88-T4).
 */
import {
    civilDateToDate,
    filesOf,
    isZonedTime,
    linkParts,
    peopleOf,
    personName,
    resolveColumn,
    type TypedColumn,
} from "./cell-types";
import { sortEntries } from "./data-grid-pipeline";

/** One value of a column. A list of them can be a `select` field's `options` in the filter helper. */
export type FacetValue = {
    /** The value as text, unique in the list: an option's, person's or file's id, an ISO date, a link's address. */
    id: string;
    /** What the column shows for it, or the `id` when that is blank. */
    label: string;
    /** How many rows have it. */
    count: number;
    /** The value as the first row that has it holds it. */
    value: unknown;
};

export type ColumnFacets = {
    /** The different values, in the order the column sorts them. */
    values: FacetValue[];
    /** How many rows have no value. A formula that failed has none. */
    empty: number;
    /** The lowest value of a number or date column (a date as `YYYY-MM-DD`). Absent when there is none. */
    min?: number | string;
    /** The highest, in the same form. */
    max?: number | string;
};

type Member = { id: string; label?: string; value: unknown; sortValue: unknown };

/** A cell's values: one, or each of its people or files. None when the cell is empty. */
function membersOf(column: TypedColumn, held: unknown): Member[] {
    if (held === null || held === undefined || held === "") return [];
    if (typeof held === "number" && !Number.isFinite(held)) return [];
    if (Array.isArray(held) && held.length === 0) return [];
    // A sort reads a cell as it is held, so one person of several is compared as a list of one.
    const list = (value: unknown) => (Array.isArray(held) ? [value] : value);
    if (column.type === "person")
        return peopleOf(held).map((person) => ({
            id: person.id,
            label: personName(person),
            value: person,
            sortValue: list(person),
        }));
    if (column.type === "file")
        return filesOf(held).map((file) => ({
            id: file.id,
            label: file.name,
            value: file,
            sortValue: list(file),
        }));
    const one = (id: string): Member[] => [{ id, value: held, sortValue: held }];
    if (held instanceof Date) return one(isoDate(held) ?? String(held));
    const link = column.type === "link" ? linkParts(held) : null;
    if (link) return one(link.href);
    if (isZonedTime(held)) return one(`${held.time} ${held.timeZone}`);
    return one(typeof held === "object" ? JSON.stringify(held) : String(held));
}

const isoDate = (value: unknown): string | undefined =>
    civilDateToDate(value)?.toISOString().slice(0, 10);

/**
 * The facets of one column over `rows`. Pass the rows the other filters leave, so each count says what choosing that value
 * would show. Labels, order and values are the column's own (`type`, `format`, `compare`, `accessor`), as the grid has them.
 * Without a `locale` (or the column's) text sorts by code point. A person or file cell counts once for each in it.
 */
export function columnFacets<Row extends object, Column extends TypedColumn>(
    rows: readonly Row[],
    column: Column,
    locale?: string,
): ColumnFacets {
    const records = rows as readonly Record<string, unknown>[];
    const resolved: TypedColumn = resolveColumn<TypedColumn>(column, locale, [...records]);
    const kind =
        column.type === "rollup" || column.type === "formula" ? column.resultType : column.type;
    const found = new Map<string, { facet: FacetValue; sortValue: unknown }>();
    let empty = 0;
    // A column with no type is a number column when every value in it is a number.
    let numeric = kind === "number" || kind === undefined;
    let min: number | string | undefined;
    let max: number | string | undefined;
    for (const row of records) {
        const held = resolved.accessor ? resolved.accessor(row) : row[column.id];
        const members = membersOf(column, held);
        if (members.length === 0) {
            empty++;
            continue;
        }
        const counted = new Set<string>();
        for (const { id, label, value, sortValue } of members) {
            if (counted.has(id)) continue;
            counted.add(id);
            const known = found.get(id);
            if (known) {
                known.facet.count++;
                continue;
            }
            const shown = label ?? (resolved.format ? resolved.format(held, row) : id);
            found.set(id, { facet: { id, label: shown || id, count: 1, value }, sortValue });
            const bound = kind === "date" ? isoDate(value) : value;
            if (kind === undefined && typeof value !== "number") numeric = false;
            if (kind === "date" ? bound === undefined : !numeric || typeof bound !== "number")
                continue;
            if (min === undefined || bound! < min) min = bound as number | string;
            if (max === undefined || bound! > max) max = bound as number | string;
        }
    }
    const sorted = sortEntries(
        [...found].map(([id, row]) => ({ id, row })),
        [{ column: resolved, dir: 1 }],
        { read: (_column, row) => row.sortValue, locale },
    ).map((entry) => entry.row.facet);
    const ranged = (kind === "date" || numeric) && min !== undefined;
    return { values: sorted, empty, ...(ranged ? { min, max } : {}) };
}
