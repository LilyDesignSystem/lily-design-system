import { describe, expect, test } from "vitest";
import { applyRowChanges } from "./row-changes";

type Row = { id: string; ward?: string; beds?: number };
const rowId = (row: Row) => row.id;
const rows: Row[] = [
    { id: "a", ward: "Ash", beds: 1 },
    { id: "b", ward: "Birch", beds: 2 },
];

describe("applyRowChanges (P100-T5)", () => {
    test("adds at the end, merges updates and removes, in one step", () => {
        const before = structuredClone(rows);
        const result = applyRowChanges(
            [...rows, { id: "c" }],
            {
                add: [{ id: "d", ward: "Damson" }],
                update: [
                    { id: "b", beds: 5 },
                    { id: "b", ward: "Beech" },
                ],
                remove: new Set(["c"]),
            },
            rowId,
        );
        expect(result).toEqual({
            rows: [rows[0], { id: "b", ward: "Beech", beds: 5 }, { id: "d", ward: "Damson" }],
            added: ["d"],
            updated: ["b"],
            removed: ["c"],
            skipped: [],
        });
        expect(result.rows[0]).toBe(rows[0]);
        expect(rows).toEqual(before);
    });
    test("an unknown id is reported, not guessed at", () => {
        const { rows: next, skipped } = applyRowChanges(
            rows,
            { update: [{ id: "x", beds: 9 }], remove: ["y"] },
            rowId,
        );
        expect(next).toBe(rows);
        expect(skipped).toEqual([
            { change: "remove", index: 0, reason: "unknown-id", id: "y" },
            { change: "update", index: 0, reason: "unknown-id", id: "x" },
        ]);
    });
    test("a duplicate id is reported, in the rows or in the same batch", () => {
        const {
            rows: next,
            added,
            skipped,
        } = applyRowChanges(rows, { add: [{ id: "a" }, { id: "c" }, { id: "c" }] }, rowId);
        expect(next.map(rowId)).toEqual(["a", "b", "c"]);
        expect(added).toEqual(["c"]);
        expect(skipped.map(({ index, reason, id }) => [index, reason, id])).toEqual([
            [0, "duplicate-id", "a"],
            [2, "duplicate-id", "c"],
        ]);
    });
    test("a change with no id is reported, even when rowId throws on it", () => {
        const deep = (row: Row) => (row as unknown as { key: { id: string } }).key.id;
        expect(applyRowChanges(rows, { update: [{ beds: 1 }] }, deep).skipped).toEqual([
            { change: "update", index: 0, reason: "no-id" },
        ]);
        expect(
            applyRowChanges(
                rows,
                { add: [{ id: "" }, null as unknown as Row, "c" as unknown as Row] },
                rowId,
            ).skipped.map((skip) => skip.reason),
        ).toEqual(["no-id", "no-id", "no-id"]);
    });
    test("a removed id can be added again in the same batch, and updating it is an error", () => {
        const { rows: next, skipped } = applyRowChanges(
            rows,
            { remove: ["a"], update: [{ id: "a", beds: 3 }], add: [{ id: "a", ward: "Alder" }] },
            rowId,
        );
        expect(next).toEqual([rows[1], { id: "a", ward: "Alder" }]);
        expect(skipped).toEqual([{ change: "update", index: 0, reason: "unknown-id", id: "a" }]);
    });
    test("a row whose own id cannot be read is kept", () => {
        const odd = [{ ward: "No id" } as Row, ...rows];
        expect(applyRowChanges(odd, { remove: ["a"] }, rowId).rows).toEqual([odd[0], rows[1]]);
    });
    test("no changes give back the same list", () => {
        expect(applyRowChanges(rows, {}, rowId).rows).toBe(rows);
    });
});
