import { describe, expect, test } from "vitest";

import type { TypedColumn } from "./cell-types";
import { columnFacets } from "./column-facets";

const facets = (values: unknown[], column: Partial<TypedColumn> = {}, locale?: string) =>
    columnFacets(
        values.map((v) => ({ v })),
        { id: "v", ...column },
        locale,
    );
const labels = (values: unknown[], column: Partial<TypedColumn> = {}, locale?: string) =>
    facets(values, column, locale).values.map((f) => f.label);
const counts = (values: unknown[], column: Partial<TypedColumn> = {}, locale?: string) =>
    facets(values, column, locale).values.map((f) => [f.id, f.label, f.count]);

describe("columnFacets — values and counts (tasks.md P88-T4)", () => {
    test("each different value once, with how many rows have it", () => {
        expect(facets(["b", "a", "b"])).toEqual({
            values: [
                { id: "a", label: "a", count: 1, value: "a" },
                { id: "b", label: "b", count: 2, value: "b" },
            ],
            empty: 0,
        });
    });

    test("empty cells are counted apart and are never a value", () => {
        expect(
            facets([null, undefined, "", [], Number.NaN, Infinity, "x", 0, false]),
        ).toMatchObject({
            empty: 6,
            values: expect.arrayContaining([
                expect.objectContaining({ id: "x" }),
                expect.objectContaining({ id: "0", value: 0 }),
                expect.objectContaining({ id: "false", value: false }),
            ]),
        });
        expect(facets([null, ""])).toEqual({ values: [], empty: 2 });
        expect(facets([])).toEqual({ values: [], empty: 0 });
    });

    test("neither the rows nor the column is changed", () => {
        const rows = Object.freeze([Object.freeze({ v: "b" }), Object.freeze({ v: "a" })]);
        const column = Object.freeze({ id: "v", type: "text" as const });
        expect(columnFacets(rows, column, "en").values.map((f) => f.id)).toEqual(["a", "b"]);
    });

    test("values are read through the column's accessor and shown with its format", () => {
        const rows = [{ first: "Ann", last: "Lee" }];
        const column = {
            id: "name",
            accessor: (row: Record<string, unknown>) => row["last"],
            format: (value: unknown, row: Record<string, unknown>) => `${value}, ${row["first"]}`,
        };
        expect(columnFacets(rows, column).values).toEqual([
            { id: "Lee", label: "Lee, Ann", count: 1, value: "Lee" },
        ]);
    });

    test("a value the column shows as nothing is labelled by its id", () => {
        expect(labels(["n/a", 2], { type: "number" }, "en")).toEqual(["n/a", "2"]);
    });
});

describe("columnFacets — order", () => {
    test("Swedish puts å, ä and ö after z, German does not", () => {
        const names = ["Öberg", "Zorn", "Ärlig", "Ask", "Åberg"];
        for (const type of [undefined, "text"] as const) {
            expect(labels(names, { type }, "sv")).toEqual([
                "Ask",
                "Zorn",
                "Åberg",
                "Ärlig",
                "Öberg",
            ]);
            expect(labels(names, { type }, "de")).toEqual([
                "Åberg",
                "Ärlig",
                "Ask",
                "Öberg",
                "Zorn",
            ]);
        }
    });

    test("Welsh sorts ch after c, dd after d and ll after l", () => {
        const words = ["llan", "lôn", "chwech", "cwm", "ddoe", "dŵr", "lwc"];
        expect(labels(words, {}, "cy")).toEqual([
            "cwm",
            "chwech",
            "dŵr",
            "ddoe",
            "lôn",
            "lwc",
            "llan",
        ]);
    });

    test("a column's own locale wins, and with none text sorts by code point", () => {
        expect(labels(["Öberg", "Zorn"], { locale: "sv" }, "de")).toEqual(["Zorn", "Öberg"]);
        expect(labels(["b", "a", "B"])).toEqual(["B", "a", "b"]);
    });

    test("numbers sort by size, and a column's own compare wins", () => {
        expect(labels([10, 9, 100])).toEqual(["9", "10", "100"]);
        expect(labels([10, 9], { compare: (a, b) => (b as number) - (a as number) })).toEqual([
            "10",
            "9",
        ]);
    });

    test("options sort by label, or in their own order", () => {
        const options = [
            { id: "h", label: "High" },
            { id: "l", label: "Low" },
            { id: "a", label: "Average" },
        ];
        const held = ["a", "l", "h", "l"];
        expect(counts(held, { type: "select", options }, "en")).toEqual([
            ["a", "Average", 1],
            ["h", "High", 1],
            ["l", "Low", 2],
        ]);
        expect(labels(held, { type: "select", options, sortBy: "order" }, "en")).toEqual([
            "High",
            "Low",
            "Average",
        ]);
        // An option that has gone is still a value some rows have.
        expect(labels(["gone", "h"], { type: "radio", options })).toEqual(["High", "gone"]);
    });
});

describe("columnFacets — lowest and highest", () => {
    test("of a number column, ignoring what is not a number", () => {
        expect(facets([5, -2, null, "9", 3], { type: "number" })).toMatchObject({
            min: -2,
            max: 5,
        });
    });

    test("of a date column, as ISO dates, ignoring what is not a date", () => {
        const held = ["2026-03-01", new Date("2025-12-31T00:00:00Z"), "2026-02-30", null];
        expect(facets(held, { type: "date" })).toMatchObject({
            min: "2025-12-31",
            max: "2026-03-01",
        });
    });

    test("of a column with no type only when every value is a number", () => {
        expect(facets([2, null, 1])).toMatchObject({ min: 1, max: 2 });
        for (const mixed of [[2, "a", 1], ["a", 2], [true]])
            expect(facets(mixed)).not.toHaveProperty("min");
    });

    test("of a computed column by the type of its result", () => {
        const sum = { type: "rollup", aggregate: "sum", resultType: "number" } as const;
        expect(facets([[1, 2], [5]], sum)).toMatchObject({ min: 3, max: 5, empty: 0 });
        const day = {
            type: "formula",
            resultType: "date",
            evaluate: (text: string) => (text === "bad" ? { error: "No" } : { value: text }),
        } as const;
        expect(facets(["2026-01-02", "bad"], day)).toMatchObject({
            min: "2026-01-02",
            max: "2026-01-02",
            empty: 1,
        });
    });

    test("a formula is given every row, for references to other rows", () => {
        const evaluate = (_text: string, { rows }: { rows: unknown[] }) => ({ value: rows.length });
        expect(
            facets(["=a", "=b"], { type: "formula", resultType: "number", evaluate }),
        ).toMatchObject({ min: 2, max: 2 });
    });

    test("not of text, nor of a column with no values", () => {
        for (const found of [facets([3], { type: "text" }), facets([null], { type: "number" })]) {
            expect(found).not.toHaveProperty("min");
            expect(found).not.toHaveProperty("max");
        }
    });
});

describe("columnFacets — values that are not plain text", () => {
    test("a date is one value however it is held", () => {
        const held = ["2026-03-01", new Date("2026-03-01T00:00:00Z")];
        expect(counts(held, { type: "date" }, "en-GB")).toEqual([["2026-03-01", "1 Mar 2026", 2]]);
        expect(counts([new Date(Number.NaN)])).toEqual([["Invalid Date", "Invalid Date", 1]]);
    });

    test("people are counted one by one, once a row, and two of one name stay two", () => {
        const ann = { id: "1", name: "Ann" };
        const bo = { id: "2", name: "Bo" };
        const other = { id: "3", name: "Ann" };
        const held = [[bo, ann, bo], ann, [], [other], { id: "4" }, "not a person"];
        expect(counts(held, { type: "person" }, "en")).toEqual([
            ["4", "4", 1],
            ["1", "Ann", 2],
            ["3", "Ann", 1],
            ["2", "Bo", 1],
        ]);
        expect(facets(held, { type: "person" }).empty).toBe(2);
    });

    test("one of several people is compared as the cell is held", () => {
        const compare = (a: unknown, b: unknown) =>
            (b as { name: string }[])[0].name.localeCompare(
                (a as { name: string }[])[0].name,
                "en",
            );
        const held = [[{ id: "1", name: "Ann" }], [{ id: "2", name: "Bo" }]];
        expect(labels(held, { type: "person", compare })).toEqual(["Bo", "Ann"]);
    });

    test("files, links, zoned times and other objects", () => {
        const file = { id: "f", name: "scan.pdf" };
        const early = { id: "g", name: "a.pdf" };
        expect(counts([[file], [early, file]], { type: "file" }, "en")).toEqual([
            ["g", "a.pdf", 1],
            ["f", "scan.pdf", 2],
        ]);
        const link = { href: "/a", label: "A" };
        expect(counts([link, { ...link }, { no: 1 }], { type: "link" })).toEqual([
            ['{"no":1}', '{"no":1}', 1],
            ["/a", "A", 2],
        ]);
        const zoned = { time: "09:30", timeZone: "Europe/London" };
        expect(counts([zoned, { ...zoned }])).toEqual([
            ["09:30 Europe/London", "09:30 Europe/London", 2],
        ]);
        expect(counts([{ a: 1 }, { a: 1 }, { a: 2 }])).toEqual([
            ['{"a":1}', '{"a":1}', 2],
            ['{"a":2}', '{"a":2}', 1],
        ]);
    });
});
