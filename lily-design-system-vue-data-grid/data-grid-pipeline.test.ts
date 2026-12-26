import { describe, expect, test } from "vitest";
import {
    clampRoving,
    filterEntries,
    orderColumns,
    pagePlan,
    resolveSortKeys,
    rowTotal,
    scrollToReveal,
    shownColumns,
    sortEntries,
    unseenSortKeys,
    windowItems,
    type PipelineEntry,
} from "./data-grid-pipeline";

type Row = Record<string, unknown>;
type Col = { id: string; compare?: (a: never, b: never) => number; locale?: string };
const entry = (id: string, row: Row = {}): PipelineEntry<Row> => ({ id, row });
const ids = (entries: PipelineEntry<Row>[]) => entries.map((e) => e.id);
const read = (column: Col, row: Row) => row[column.id];

describe("orderColumns", () => {
    const cols = [{ id: "a" }, { id: "b" }, { id: "c" }, { id: "d" }];
    test("no order keeps the columns as given (the same array)", () => {
        expect(orderColumns(cols, [])).toBe(cols);
    });
    test("named columns come first in the named order, the rest after in their own order", () => {
        expect(orderColumns(cols, ["c", "a"]).map((c) => c.id)).toEqual(["c", "a", "b", "d"]);
    });
    test("an id that is not a column is ignored", () => {
        expect(orderColumns(cols, ["zz", "d"]).map((c) => c.id)).toEqual(["d", "a", "b", "c"]);
    });
    test("a repeated id keeps its first rank and unlisted columns keep their order", () => {
        expect(orderColumns(cols, ["c", "b", "c"]).map((c) => c.id)).toEqual(["c", "b", "a", "d"]);
    });
});

describe("filterEntries", () => {
    const entries = [entry("0", { n: 1 }), entry("1", { n: 2 }), entry("2", { n: 3 })];
    const index = [
        ["ada lovelace", "london"],
        ["alan turing", "wilmslow"],
        ["grace hopper", "london"],
    ];
    const columnIds = ["name", "town"];
    const never = () => {
        throw new Error("the index must not be built");
    };
    test("no terms and no rowFilter returns the same entries without building the index", () => {
        expect(filterEntries(entries, { terms: [], index: never, columnIds })).toBe(entries);
    });
    test("every term must be somewhere in the row, in any order", () => {
        expect(
            ids(
                filterEntries(entries, {
                    terms: ["london", "grace"],
                    index: () => index,
                    columnIds,
                }),
            ),
        ).toEqual(["2"]);
        expect(
            ids(filterEntries(entries, { terms: ["london"], index: () => index, columnIds })),
        ).toEqual(["0", "2"]);
    });
    test("a field limits the words to that column", () => {
        expect(
            ids(
                filterEntries(entries, {
                    terms: ["london"],
                    index: () => index,
                    columnIds,
                    field: "name",
                }),
            ),
        ).toEqual([]);
        expect(
            ids(
                filterEntries(entries, {
                    terms: ["london"],
                    index: () => index,
                    columnIds,
                    field: "town",
                }),
            ),
        ).toEqual(["0", "2"]);
    });
    test("an unknown field means the whole row", () => {
        expect(
            ids(
                filterEntries(entries, {
                    terms: ["london"],
                    index: () => index,
                    columnIds,
                    field: "nope",
                }),
            ),
        ).toEqual(["0", "2"]);
    });
    test("a rowFilter alone filters without building the index", () => {
        const out = filterEntries(entries, {
            terms: [],
            index: never,
            columnIds,
            rowFilter: (r) => (r["n"] as number) > 1,
        });
        expect(ids(out)).toEqual(["1", "2"]);
    });
    test("a rowFilter and terms must both hold", () => {
        const out = filterEntries(entries, {
            terms: ["london"],
            index: () => index,
            columnIds,
            rowFilter: (r) => (r["n"] as number) > 1,
        });
        expect(ids(out)).toEqual(["2"]);
    });
});

describe("resolveSortKeys", () => {
    const columns = [{ id: "a" }, { id: "b" }];
    test("keeps the primary then thenBy, with direction as 1 or -1", () => {
        const keys = resolveSortKeys(
            { columnId: "a", direction: "descending" },
            [{ columnId: "b", direction: "ascending" }],
            columns,
        );
        expect(keys.map((k) => [k.column.id, k.dir])).toEqual([
            ["a", -1],
            ["b", 1],
        ]);
    });
    test("drops an unknown column and a key with no direction", () => {
        const keys = resolveSortKeys(
            { columnId: "zz", direction: "ascending" },
            [
                { columnId: "a", direction: "none" },
                { columnId: "b" },
                { columnId: "b", direction: "ascending" },
            ],
            columns,
        );
        expect(keys.map((k) => k.column.id)).toEqual(["b"]);
    });
});

describe("sortEntries", () => {
    const col = (id: string, extra: Partial<Col> = {}): Col => ({ id, ...extra });
    const asc = (column: Col) => ({ column, dir: 1 as const });
    const desc = (column: Col) => ({ column, dir: -1 as const });
    test("no keys returns the same entries", () => {
        const entries = [entry("0")];
        expect(sortEntries(entries, [], { read })).toBe(entries);
    });
    test("numbers and booleans compare with >, both directions", () => {
        const entries = [entry("a", { v: 3 }), entry("b", { v: 1 }), entry("c", { v: 2 })];
        expect(ids(sortEntries(entries, [asc(col("v"))], { read }))).toEqual(["b", "c", "a"]);
        expect(ids(sortEntries(entries, [desc(col("v"))], { read }))).toEqual(["a", "c", "b"]);
    });
    test("strings use a numeric collator for the grid's locale, so item 10 follows item 2", () => {
        const entries = [
            entry("a", { v: "item 10" }),
            entry("b", { v: "item 2" }),
            entry("c", { v: "Item 1" }),
        ];
        expect(ids(sortEntries(entries, [asc(col("v"))], { read, locale: "en" }))).toEqual([
            "c",
            "b",
            "a",
        ]);
    });
    test("a column's own locale beats the grid's: Swedish puts ä after z", () => {
        const entries = [entry("a", { v: "ä" }), entry("b", { v: "z" })];
        expect(
            ids(sortEntries(entries, [asc(col("v", { locale: "sv" }))], { read, locale: "de" })),
        ).toEqual(["b", "a"]);
        expect(
            ids(sortEntries(entries, [asc(col("v", { locale: "de" }))], { read, locale: "sv" })),
        ).toEqual(["a", "b"]);
    });
    test("without a locale, strings compare with >", () => {
        const entries = [entry("a", { v: "b" }), entry("b", { v: "a" })];
        expect(ids(sortEntries(entries, [asc(col("v"))], { read }))).toEqual(["b", "a"]);
    });
    test("two missing values tie, so the next key decides (null and undefined alike)", () => {
        const entries = [
            entry("b", { v: null, name: "B" }),
            entry("a", { v: undefined, name: "A" }),
        ];
        expect(ids(sortEntries(entries, [asc(col("v")), asc(col("name"))], { read }))).toEqual([
            "a",
            "b",
        ]);
    });
    test("equal values that are different objects tie: three Dates for one instant keep their order", () => {
        const at = Date.UTC(2026, 0, 1);
        const entries = [
            entry("a", { v: new Date(at) }),
            entry("b", { v: new Date(at) }),
            entry("c", { v: new Date(at) }),
        ];
        expect(ids(sortEntries(entries, [asc(col("v"))], { read }))).toEqual(["a", "b", "c"]);
        expect(ids(sortEntries(entries, [desc(col("v"))], { read }))).toEqual(["a", "b", "c"]);
        // ...and the next key decides between them.
        const named = entries.map((e, i) =>
            entry(e.id, { v: e.row["v"], name: ["C", "B", "A"][i] }),
        );
        expect(ids(sortEntries(named, [asc(col("v")), asc(col("name"))], { read }))).toEqual([
            "c",
            "b",
            "a",
        ]);
    });
    test("a column's compare wins and is flipped by direction", () => {
        const byLength = col("v", {
            compare: ((a: string, b: string) => a.length - b.length) as never,
        });
        const entries = [entry("a", { v: "ccc" }), entry("b", { v: "a" }), entry("c", { v: "bb" })];
        expect(ids(sortEntries(entries, [asc(byLength)], { read }))).toEqual(["b", "c", "a"]);
        expect(ids(sortEntries(entries, [desc(byLength)], { read }))).toEqual(["a", "c", "b"]);
    });
    test("missing values sort together at the end, in both directions, or at the start with nulls first", () => {
        const entries = [
            entry("a", { v: null }),
            entry("b", { v: 2 }),
            entry("c", { v: undefined }),
            entry("d", { v: 1 }),
        ];
        expect(
            ids(sortEntries(entries, [asc(col("v"))], { read, nulls: "last" })).slice(0, 2),
        ).toEqual(["d", "b"]);
        expect(
            ids(sortEntries(entries, [desc(col("v"))], { read, nulls: "last" })).slice(0, 2),
        ).toEqual(["b", "d"]);
        expect(
            ids(sortEntries(entries, [asc(col("v"))], { read, nulls: "first" })).slice(2),
        ).toEqual(["d", "b"]);
        // two missing values tie, and the sort is stable
        expect(ids(sortEntries(entries, [asc(col("v"))], { read })).slice(2)).toEqual(["a", "c"]);
    });
    test("two missing primary values (null and undefined) fall through to the secondary sort key", () => {
        const entries = [
            entry("a", { g: null, v: 2 }),
            entry("b", { g: undefined, v: 1 }),
            entry("c", { g: 10, v: 9 }),
        ];
        expect(
            ids(sortEntries(entries, [asc(col("g")), asc(col("v"))], { read, nulls: "last" })),
        ).toEqual(["c", "b", "a"]);
        expect(
            ids(sortEntries(entries, [desc(col("g")), asc(col("v"))], { read, nulls: "first" })),
        ).toEqual(["b", "a", "c"]);
    });
    test("equal values fall through to the next key", () => {
        const entries = [
            entry("a", { g: 1, v: 2 }),
            entry("b", { g: 1, v: 1 }),
            entry("c", { g: 0, v: 9 }),
        ];
        expect(ids(sortEntries(entries, [asc(col("g")), asc(col("v"))], { read }))).toEqual([
            "c",
            "b",
            "a",
        ]);
    });
    test("the accessor is read once per key per row, not per comparison", () => {
        let reads = 0;
        const entries = Array.from({ length: 50 }, (_, i) => entry(String(i), { v: 50 - i }));
        sortEntries(entries, [asc(col("v"))], { read: (c, r) => (reads++, r[c.id]) });
        expect(reads).toBe(50);
    });
    test("ties keep their original order", () => {
        const entries = [entry("a", { v: 1 }), entry("b", { v: 1 }), entry("c", { v: 1 })];
        expect(ids(sortEntries(entries, [asc(col("v"))], { read }))).toEqual(["a", "b", "c"]);
    });
});

describe("pagePlan", () => {
    test("no page size is one page starting at 0", () => {
        expect(pagePlan(10, 4, undefined)).toEqual({ pageCount: 1, page: 1, start: 0 });
    });
    test("counts pages, with at least one for no rows", () => {
        expect(pagePlan(25, 1, 10)).toEqual({ pageCount: 3, page: 1, start: 0 });
        expect(pagePlan(0, 1, 10)).toEqual({ pageCount: 1, page: 1, start: 0 });
    });
    test("clamps the page into range", () => {
        expect(pagePlan(25, 99, 10)).toEqual({ pageCount: 3, page: 3, start: 20 });
        expect(pagePlan(25, -4, 10)).toEqual({ pageCount: 3, page: 1, start: 0 });
    });
});

describe("rowTotal (P88-T1)", () => {
    test("the grid pages every row it is given itself", () => {
        expect(rowTotal(25, "client", undefined)).toEqual({ total: 25, onePage: false });
        expect(rowTotal(25, "client", 400)).toEqual({ total: 25, onePage: false });
    });
    test("in server mode with a total, the rows are one page of it", () => {
        expect(rowTotal(25, "server", 400)).toEqual({ total: 400, onePage: true });
        expect(rowTotal(0, "server", 0)).toEqual({ total: 0, onePage: true });
    });
    test("in server mode with no total, the rows are all the server found", () => {
        expect(rowTotal(25, "server", undefined)).toEqual({ total: 25, onePage: false });
    });
});

describe("clampRoving", () => {
    test("keeps a position that exists", () => {
        expect(clampRoving(2, 3, 5, 4)).toEqual({ row: 2, col: 3 });
    });
    test("pulls a removed cell back to the last one, and never below the header row or column 0", () => {
        expect(clampRoving(9, 9, 5, 4)).toEqual({ row: 4, col: 4 });
        expect(clampRoving(-7, -2, 5, 4)).toEqual({ row: -1, col: 0 });
        expect(clampRoving(0, 0, 0, 0)).toEqual({ row: -1, col: 0 });
    });
});

describe("windowItems", () => {
    test("without virtualize every row is drawn", () => {
        expect(
            windowItems(
                3,
                () => 0,
                () => 0,
                undefined,
            ),
        ).toEqual([
            { kind: "row", index: 0 },
            { kind: "row", index: 1 },
            { kind: "row", index: 2 },
        ]);
    });
    test("without virtualize the roving row and the scroll position are never read", () => {
        let reads = 0;
        const read = () => ++reads;
        windowItems(3, read, read, undefined);
        expect(reads).toBe(0);
        windowItems(3, read, read, { rowHeight: 10, height: 10 });
        expect(reads).toBe(2);
    });
    test("draws the rows in view plus overscan, with a spacer after", () => {
        const items = windowItems(
            100,
            () => -1,
            () => 0,
            { rowHeight: 10, height: 30, overscan: 1 },
        );
        expect(
            items.filter((i) => i.kind === "row").map((i) => (i as { index: number }).index),
        ).toEqual([0, 1, 2, 3]);
        expect(items.at(-1)).toEqual({ kind: "spacer", rows: 96, key: "spacer-3" });
    });
    test("overscan defaults to 3", () => {
        const items = windowItems(
            100,
            () => -1,
            () => 0,
            { rowHeight: 10, height: 10 },
        );
        expect(items.filter((i) => i.kind === "row")).toHaveLength(4);
    });
    test("scrolled down, a spacer stands for the rows above", () => {
        const items = windowItems(
            100,
            () => -1,
            () => 500,
            { rowHeight: 10, height: 20, overscan: 0 },
        );
        expect(items[0]).toEqual({ kind: "spacer", rows: 50, key: "spacer--1" });
        expect(
            items.filter((i) => i.kind === "row").map((i) => (i as { index: number }).index),
        ).toEqual([50, 51]);
    });
    test("the roving tab stop's row is always drawn, even far from the view", () => {
        const items = windowItems(
            100,
            () => 80,
            () => 0,
            { rowHeight: 10, height: 10, overscan: 0 },
        );
        const rows = items
            .filter((i) => i.kind === "row")
            .map((i) => (i as { index: number }).index);
        expect(rows).toEqual([0, 80]);
        expect(items).toContainEqual({ kind: "spacer", rows: 79, key: "spacer-0" });
        expect(items.at(-1)).toEqual({ kind: "spacer", rows: 19, key: "spacer-80" });
    });
    test("a tab stop past the end or in the header row adds nothing; the last row leaves no trailing spacer", () => {
        expect(
            windowItems(
                3,
                () => 9,
                () => 0,
                { rowHeight: 10, height: 100 },
            ),
        ).toHaveLength(3);
        expect(
            windowItems(
                3,
                () => -1,
                () => 0,
                { rowHeight: 10, height: 100 },
            ),
        ).toHaveLength(3);
    });
    test.each([
        [2000, [2, 3, 4]],
        [-200, [0, 1, 2]],
        [Number.NaN, [0, 1, 2]],
    ] as const)(
        "keeps a full window after the result set shrinks or bounces at %s",
        (top, expected) => {
            const items = windowItems(
                5,
                () => -1,
                () => top,
                { rowHeight: 20, height: 60, overscan: 0 },
            );
            expect(items.flatMap((item) => (item.kind === "row" ? [item.index] : []))).toEqual(
                expected,
            );
        },
    );
    test.each([-2, 1.75, NaN])(
        "overscan %s cannot remove visible rows or create fractional indices",
        (overscan) => {
            const items = windowItems(
                20,
                () => -1,
                () => 100,
                { rowHeight: 20, height: 40, overscan },
            );
            const rows = items.flatMap((item) => (item.kind === "row" ? [item.index] : []));
            expect(rows).toEqual(overscan > 0 ? [4, 5, 6, 7] : [5, 6]);
        },
    );
    test.each([
        [0, 30],
        [10, 0],
        [NaN, 30],
        [10, Infinity],
    ])("invalid dimensions %s by %s fall back to unwindowed rows", (rowHeight, height) => {
        expect(
            windowItems(
                2,
                () => -1,
                () => 100,
                { rowHeight, height },
            ),
        ).toEqual([
            { kind: "row", index: 0 },
            { kind: "row", index: 1 },
        ]);
    });

    test("no rows draws nothing", () => {
        expect(
            windowItems(
                0,
                () => -1,
                () => 0,
                { rowHeight: 10, height: 100 },
            ),
        ).toEqual([]);
    });
});

describe("scrollToReveal", () => {
    const v = { rowHeight: 10, height: 50 };
    test("invalid dimensions leave native scrolling alone", () => {
        expect(scrollToReveal(10, 7, { ...v, rowHeight: 0 })).toBe(7);
    });
    test("a row in view leaves the scroll alone", () => {
        expect(scrollToReveal(2, 0, v)).toBe(0);
    });
    test("a row above scrolls up to it", () => {
        expect(scrollToReveal(1, 100, v)).toBe(10);
    });
    test("a row below scrolls just far enough", () => {
        expect(scrollToReveal(9, 0, v)).toBe(50);
    });
});

describe("shownColumns (P100-T1)", () => {
    const columns = [{ id: "name" }, { id: "allergy" }, { id: "ward", hidable: true }];
    const shown = (hidden: string[], control = true) =>
        shownColumns(columns, new Set(hidden), control).map((c) => c.id);
    test("a hidden column is left out only while the person can bring it back", () => {
        expect(shown(["ward"])).toEqual(["name", "allergy"]);
        expect(shown(["allergy"])).toEqual(["name", "allergy", "ward"]);
        expect(shown(["ward"], false)).toEqual(["name", "allergy", "ward"]);
        expect(shownColumns(columns, new Set(), true)).toBe(columns);
    });
});

describe("unseenSortKeys (P100-T3)", () => {
    test("names the sort keys with no header on screen, in order", () => {
        const [a, b, c] = [{ id: "a" }, { id: "b" }, { id: "c" }];
        const keys = [
            { column: b, dir: -1 as const },
            { column: a, dir: 1 as const },
            { column: c, dir: 1 as const },
        ];
        expect(unseenSortKeys(keys, [a])).toEqual([
            { column: b, direction: "descending" },
            { column: c, direction: "ascending" },
        ]);
        expect(unseenSortKeys(keys, [a, b, c])).toEqual([]);
    });
});
