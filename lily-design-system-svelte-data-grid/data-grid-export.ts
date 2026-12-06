/**
 * The export table of a data grid, as pure functions: which values go into the cells and which headers sit above them.
 * Framework-neutral, so every catalog exports the same table and it is tested without a browser (tasks.md P12-T11). Writing the
 * file is `export-data.ts`; downloading and copying stay in the component.
 */

import { zonedUtcTime } from "./cell-types";

export type ExportColumnSpec<Row> = {
    header: string;
    type?: string;
    exportValue?: (row: Row) => unknown;
    source?: (row: Row) => unknown;
    errorOf?: (row: Row) => unknown;
    exportUtc?: boolean;
    referenceDate?: Parameters<typeof zonedUtcTime>[1];
};

type Read<Row, Column> = (column: Column, row: Row) => unknown;

/** One cell for an export: typed values (number, boolean, date) stay typed, everything else is the text the grid shows. */
export function exportCellValue<Row, Column extends ExportColumnSpec<Row>>(
    column: Column,
    row: Row,
    read: Read<Row, Column>,
    text: (column: Column, row: Row) => string,
): unknown {
    if (column.exportValue) return column.exportValue(row);
    const value = read(column, row);
    if (value === null || value === undefined) return null;
    if (typeof value === "number" || typeof value === "boolean" || value instanceof Date)
        return value;
    return text(column, row);
}

/**
 * Headers and rows for the columns, in order. A `time-zone` column that asks for it gets a second column, its UTC time at the
 * reference date, when `utcHeader` names it. With `formulas` (an Excel export) a formula column holds a live formula and its
 * result, unless the row's formula is empty or in error.
 */
export function buildExportRows<Row, Column extends ExportColumnSpec<Row>>(options: {
    columns: readonly Column[];
    rows: readonly Row[];
    formulas: boolean;
    utcHeader?: (header: string) => string;
    read: Read<Row, Column>;
    text: (column: Column, row: Row) => string;
}): { headers: string[]; rows: unknown[][] } {
    const { columns, formulas, utcHeader, read, text } = options;
    const hasUtc = (c: Column) =>
        c.type === "time-zone" && !!c.exportUtc && !!c.referenceDate && !!utcHeader;
    const headers: string[] = [];
    for (const c of columns) {
        headers.push(c.header);
        if (hasUtc(c)) headers.push(utcHeader!(c.header));
    }
    const rows = options.rows.map((row) => {
        const cells: unknown[] = [];
        for (const c of columns) {
            const expression =
                formulas && c.type === "formula" && c.source ? c.source(row) : undefined;
            const value = exportCellValue(c, row, read, text);
            cells.push(
                typeof expression === "string" && expression !== "" && !c.errorOf?.(row)
                    ? { formula: expression, result: value }
                    : value,
            );
            if (hasUtc(c)) cells.push(zonedUtcTime(read(c, row), c.referenceDate));
        }
        return cells;
    });
    return { headers, rows };
}
