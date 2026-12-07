/**
 * The cell-editing rules of a data grid, as pure functions: which cells can be edited, what the editor starts with, what a
 * draft becomes, and whether a new value differs from the old one. Framework-neutral, so every catalog can use the same rules
 * and they are tested without a browser (tasks.md P12-T11). The component keeps the editor, focus, history and announcements.
 */

import { isZonedTime, linkParts } from "./cell-types";

export type EditableColumn<Row> = {
    type?: string;
    editable?: boolean;
    editor?: string;
    personEditor?: unknown;
    source?: (row: Row) => unknown;
    parse?: (draft: string, row: Row) => unknown;
    timeZones?: readonly { id: string }[];
};

/** A cell a person can edit through the grid: not a rollup, a file cell (it has its own widgets) or a person cell with no editor. */
export function isEditableColumn<Row>(column: EditableColumn<Row>): boolean {
    if (!column.editable) return false;
    if (column.type === "rollup" || column.type === "file") return false;
    return !(column.type === "person" && !column.personEditor);
}

/** The value the row holds: a formula column holds its expression, not the result the cell shows. */
export function heldValue<Row, Column extends EditableColumn<Row>>(
    column: Column,
    row: Row,
    read: (column: Column, row: Row) => unknown,
): unknown {
    return column.type === "formula" && column.source ? column.source(row) : read(column, row);
}

/** What the editor starts with. A time with a zone keeps both; a link edits its address; nothing is an empty box. */
export function draftFor<Row>(
    column: EditableColumn<Row>,
    held: unknown,
): { draft: string; zone?: string } {
    if (column.type === "time-zone") {
        const zoned = isZonedTime(held) ? held : null;
        return {
            draft: zoned?.time ?? "",
            zone: zoned?.timeZone ?? column.timeZones?.[0]?.id ?? "",
        };
    }
    if (column.type === "link") return { draft: linkParts(held)?.href ?? "" };
    return { draft: held === null || held === undefined ? "" : String(held) };
}

/** The value a draft means. A column's own `parse` wins; an empty number, date, time, select or zoned time is no value. */
export function parseDraft<Row>(
    column: EditableColumn<Row>,
    row: Row,
    draft: string,
    zone?: string,
): unknown {
    if (column.parse) return column.parse(draft, row);
    if (column.type === "time-zone")
        return draft === "" ? null : { time: draft, timeZone: zone ?? "" };
    if (column.editor === "number") return draft.trim() === "" ? null : Number(draft);
    if (column.editor === "date" || column.editor === "time" || column.editor === "select")
        return draft === "" ? null : draft;
    return draft;
}

/** Whether two values are the same edit: identical, or objects (links, zoned times) with the same content. */
export function sameValue(a: unknown, b: unknown): boolean {
    if (a === b) return true;
    return (
        typeof a === "object" &&
        typeof b === "object" &&
        a !== null &&
        b !== null &&
        JSON.stringify(a) === JSON.stringify(b)
    );
}
