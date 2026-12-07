import { describe, expect, test } from "vitest";
import { buildExportRows, exportCellValue, type ExportColumnSpec } from "./data-grid-export";

type Row = Record<string, unknown>;
type Col = ExportColumnSpec<Row> & { id: string };
const read = (c: Col, row: Row) => row[c.id];
const text = (c: Col, row: Row) => `shown ${String(row[c.id])}`;
const col = (id: string, extra: Partial<Col> = {}): Col => ({
    id,
    header: id.toUpperCase(),
    ...extra,
});

describe("exportCellValue", () => {
    test("typed values stay typed", () => {
        const when = new Date(0);
        for (const v of [0, 3.5, false, when])
            expect(exportCellValue(col("v"), { v }, read, text)).toBe(v);
    });
    test("no value is null, not text", () => {
        expect(exportCellValue(col("v"), { v: null }, read, text)).toBeNull();
        expect(exportCellValue(col("v"), {}, read, text)).toBeNull();
    });
    test("anything else is the text the grid shows", () => {
        expect(exportCellValue(col("v"), { v: "a" }, read, text)).toBe("shown a");
    });
    test("a column's exportValue wins", () => {
        expect(exportCellValue(col("v", { exportValue: () => "raw" }), { v: 1 }, read, text)).toBe(
            "raw",
        );
    });
});

describe("buildExportRows", () => {
    const base = { formulas: false, read, text };
    test("headers and rows in column order", () => {
        const out = buildExportRows({
            ...base,
            columns: [col("a"), col("b")],
            rows: [{ a: 1, b: 2 }],
        });
        expect(out).toEqual({ headers: ["A", "B"], rows: [[1, 2]] });
    });
    const zoned = col("t", { type: "time-zone", exportUtc: true, referenceDate: "2026-01-15" });
    const row = { t: { time: "09:00", timeZone: "Europe/Paris" } };
    test("a zoned column that asks for it gets a UTC column beside it", () => {
        const out = buildExportRows({
            ...base,
            columns: [zoned],
            rows: [row],
            utcHeader: (h) => `${h} UTC`,
        });
        expect(out.headers).toEqual(["T", "T UTC"]);
        expect(out.rows[0]).toHaveLength(2);
        expect(String(out.rows[0][1])).toContain("08:00");
    });
    test("no UTC column without a header for it, a reference date, or the ask", () => {
        expect(buildExportRows({ ...base, columns: [zoned], rows: [row] }).headers).toEqual(["T"]);
        const named = (c: Col) =>
            buildExportRows({ ...base, columns: [c], rows: [row], utcHeader: (h) => h }).headers;
        expect(named({ ...zoned, referenceDate: undefined })).toEqual(["T"]);
        expect(named({ ...zoned, exportUtc: false })).toEqual(["T"]);
        expect(named({ ...zoned, type: "text" })).toEqual(["T"]);
    });
    const formula = col("f", {
        type: "formula",
        source: (r: Row) => r["src"],
        errorOf: (r: Row) => r["bad"],
    });
    test("an Excel export keeps a formula live, with its result", () => {
        const out = buildExportRows({
            ...base,
            formulas: true,
            columns: [formula],
            rows: [{ f: 4, src: "=2+2" }],
        });
        expect(out.rows[0][0]).toEqual({ formula: "=2+2", result: 4 });
    });
    test("an empty or failing formula, a non-text source, or another format is just the value", () => {
        const one = (r: Row, formulas = true) =>
            buildExportRows({ ...base, formulas, columns: [formula], rows: [r] }).rows[0][0];
        expect(one({ f: 4, src: "" })).toBe(4);
        expect(one({ f: 4, src: "=x", bad: "#ERR" })).toBe(4);
        expect(one({ f: 4, src: 7 })).toBe(4);
        expect(one({ f: 4, src: "=2+2" }, false)).toBe(4);
    });
    test("a formula column with no source, or no errorOf, still works", () => {
        const plain = col("f", { type: "formula" });
        expect(
            buildExportRows({ ...base, formulas: true, columns: [plain], rows: [{ f: 4 }] })
                .rows[0][0],
        ).toBe(4);
        const unchecked = col("f", { type: "formula", source: () => "=1" });
        expect(
            buildExportRows({ ...base, formulas: true, columns: [unchecked], rows: [{ f: 1 }] })
                .rows[0][0],
        ).toEqual({
            formula: "=1",
            result: 1,
        });
    });
});
