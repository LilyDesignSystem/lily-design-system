import { describe, expect, test } from "vitest";
import {
    clampWidth,
    hiddenSelectionCount,
    moveColumnOrder,
    nextSelectAll,
    nextSelection,
    nextSort,
    pinnedOffset,
    toggled,
    type SortState,
} from "./data-grid-state";

const none: SortState = { columnId: "", direction: "none" };
const asc = (columnId: string): SortState => ({ columnId, direction: "ascending" });
const desc = (columnId: string): SortState => ({ columnId, direction: "descending" });

describe("nextSort, a plain click", () => {
    test("a new column sorts ascending, then descending, then off, then ascending again", () => {
        let r = nextSort(none, [], "a", false);
        expect(r).toEqual({ kind: "primary", sort: asc("a"), clearsThenBy: false });
        r = nextSort(asc("a"), [], "a", false);
        expect(r).toMatchObject({ kind: "primary", sort: desc("a") });
        r = nextSort(desc("a"), [], "a", false);
        expect(r).toMatchObject({ kind: "primary", sort: none });
        r = nextSort({ columnId: "a", direction: "none" }, [], "a", false);
        expect(r).toMatchObject({ kind: "primary", sort: asc("a") });
    });
    test("another column replaces the sort, and clears thenBy", () => {
        expect(nextSort(asc("a"), [asc("b")], "c", false)).toEqual({
            kind: "primary",
            sort: asc("c"),
            clearsThenBy: true,
        });
    });
});

describe("nextSort, additive (Shift)", () => {
    test("adds a secondary key ascending, flips it to descending, then drops it", () => {
        let r = nextSort(asc("a"), [], "b", true);
        expect(r).toEqual({ kind: "then", thenBy: [asc("b")], direction: "ascending" });
        r = nextSort(asc("a"), [asc("b"), asc("c")], "b", true);
        expect(r).toEqual({ kind: "then", thenBy: [desc("b"), asc("c")], direction: "descending" });
        r = nextSort(asc("a"), [desc("b"), asc("c")], "b", true);
        expect(r).toEqual({ kind: "then", thenBy: [asc("c")], direction: "none" });
    });
    test("with no primary sort, or on the primary column, it acts like a plain click", () => {
        expect(nextSort(none, [], "a", true)).toMatchObject({ kind: "primary", sort: asc("a") });
        expect(nextSort(asc("a"), [], "a", true)).toMatchObject({
            kind: "primary",
            sort: desc("a"),
        });
        expect(nextSort({ columnId: "", direction: "ascending" }, [], "a", true)).toMatchObject({
            kind: "primary",
        });
    });
});

describe("nextSelection", () => {
    const ids = ["a", "b", "c", "d", "e"];
    const base = { ids, anchorId: null };
    test("a grid that is not selectable returns null", () => {
        expect(nextSelection({ ...base, mode: "none", selected: [], index: 1 })).toBeNull();
    });
    test("single mode selects one row, and clears it when pressed again", () => {
        expect(nextSelection({ ...base, mode: "single", selected: ["a"], index: 1 })).toEqual([
            "b",
        ]);
        expect(nextSelection({ ...base, mode: "single", selected: ["b"], index: 1 })).toEqual([]);
    });
    test("multiple: a plain click selects only that row, or clears it when it is the only one", () => {
        expect(
            nextSelection({ ...base, mode: "multiple", selected: ["a", "b"], index: 1 }),
        ).toEqual(["b"]);
        expect(nextSelection({ ...base, mode: "multiple", selected: ["b"], index: 1 })).toEqual([]);
        expect(nextSelection({ ...base, mode: "multiple", selected: [], index: 2 })).toEqual(["c"]);
    });
    test("multiple: Ctrl or Meta toggles one row", () => {
        expect(
            nextSelection({ ...base, mode: "multiple", selected: ["a"], index: 1, ctrl: true }),
        ).toEqual(["a", "b"]);
        expect(
            nextSelection({
                ...base,
                mode: "multiple",
                selected: ["a", "b"],
                index: 1,
                meta: true,
            }),
        ).toEqual(["a"]);
    });
    test("multiple: Shift adds the range from the anchor, in either direction, without duplicates", () => {
        expect(
            nextSelection({
                ...base,
                mode: "multiple",
                selected: ["a"],
                index: 3,
                anchorId: "b",
                shift: true,
            }),
        ).toEqual(["a", "b", "c", "d"]);
        expect(
            nextSelection({
                ...base,
                mode: "multiple",
                selected: ["e"],
                index: 1,
                anchorId: "d",
                shift: true,
            }),
        ).toEqual(["e", "b", "c", "d"]);
    });
    test("the anchor is a row, not a place: after a reversed sort the range runs to where that row is now (P98-T4)", () => {
        expect(
            nextSelection({
                mode: "multiple",
                selected: ["a"],
                ids: [...ids].reverse(),
                index: 2,
                anchorId: "a",
                shift: true,
            }),
        ).toEqual(["a", "c", "b"]);
    });
    test("an anchor that is no longer shown is no anchor (P98-T4)", () => {
        expect(
            nextSelection({
                ...base,
                mode: "multiple",
                selected: ["z"],
                index: 2,
                anchorId: "z",
                shift: true,
            }),
        ).toEqual(["c"]);
    });
    test("Shift with no anchor acts like a plain click", () => {
        expect(
            nextSelection({ ...base, mode: "multiple", selected: [], index: 2, shift: true }),
        ).toEqual(["c"]);
    });
});

describe("moveColumnOrder", () => {
    test.each([NaN, Infinity, -Infinity, 1.5])(
        "rejects an invalid target %s without reordering",
        (target) => {
            expect(
                moveColumnOrder(["a", "b", "c"], ["a", "hidden", "b", "c"], "b", target),
            ).toBeNull();
        },
    );
    test("a wide grid keeps all interleaved hidden positions and never mutates inputs", () => {
        const ids = Object.freeze(Array.from({ length: 2000 }, (_, i) => String(i)));
        const visible = Object.freeze(ids.filter((_, i) => i % 2 === 0));
        const moved = moveColumnOrder(visible, ids, "0", 999)!;
        expect(moved.order.filter((_, i) => i % 2 === 1)).toEqual(
            ids.filter((_, i) => i % 2 === 1),
        );
        expect(moved.order.filter((_, i) => i % 2 === 0)).toEqual([...visible.slice(1), "0"]);
        expect(moved.to).toBe(999);
    });

    test("moves a visible column and keeps hidden ones in their places", () => {
        // full order a h b c, with h hidden: moving c to the front gives c h a b
        expect(moveColumnOrder(["a", "b", "c"], ["a", "h", "b", "c"], "c", 0)).toEqual({
            order: ["c", "h", "a", "b"],
            to: 0,
            count: 3,
        });
    });
    test("clamps the target into range", () => {
        expect(moveColumnOrder(["a", "b", "c"], ["a", "b", "c"], "a", 99)).toEqual({
            order: ["b", "c", "a"],
            to: 2,
            count: 3,
        });
        expect(moveColumnOrder(["a", "b", "c"], ["a", "b", "c"], "c", -5)).toEqual({
            order: ["c", "a", "b"],
            to: 0,
            count: 3,
        });
    });
    test("an unknown column, or one already there, does not move", () => {
        expect(moveColumnOrder(["a", "b"], ["a", "b"], "zz", 0)).toBeNull();
        expect(moveColumnOrder(["a", "b"], ["a", "b"], "a", 0)).toBeNull();
    });
});

describe("clampWidth, pinnedOffset, toggled", () => {
    test("a width is never below the minimum", () => {
        expect(clampWidth(10, 40)).toBe(40);
        expect(clampWidth(100, 40)).toBe(100);
    });
    type C = { id: string; pinned?: "start" | "end" };
    const cols: C[] = [
        { id: "a", pinned: "start" },
        { id: "b", pinned: "start" },
        { id: "c" },
        { id: "d", pinned: "end" },
        { id: "e", pinned: "end" },
    ];
    const widths: Record<string, number | undefined> = { a: 50, b: 60, d: 70, e: 80 };
    const widthOf = (c: C) => widths[c.id];
    test("an unpinned column has no offset", () => {
        expect(pinnedOffset(cols, cols[2], widthOf)).toBeUndefined();
    });
    test("a start column sits after the pinned ones before it, an end column before the ones after it", () => {
        expect(pinnedOffset(cols, cols[0], widthOf)).toBe(0);
        expect(pinnedOffset(cols, cols[1], widthOf)).toBe(50);
        expect(pinnedOffset(cols, cols[3], widthOf)).toBe(80);
        expect(pinnedOffset(cols, cols[4], widthOf)).toBe(0);
    });
    test("an unknown width among them means no offset yet", () => {
        expect(pinnedOffset(cols, cols[1], (c) => (c.id === "a" ? undefined : 10))).toBeUndefined();
    });
    test("toggled adds or removes, without changing the original", () => {
        const set = new Set(["a"]);
        expect([...toggled(set, "b")]).toEqual(["a", "b"]);
        expect([...toggled(set, "a")]).toEqual([]);
        expect([...set]).toEqual(["a"]);
    });
});

describe("selected rows a filter hides (P100-T2)", () => {
    test("select-all adds the rows it covers and leaves the others selected", () => {
        expect(nextSelectAll([], ["a", "b"])).toEqual(["a", "b"]);
        expect(nextSelectAll(["b", "z"], ["a", "b"])).toEqual(["z", "a", "b"]);
    });
    test("with every covered row selected, it clears those and only those", () => {
        expect(nextSelectAll(["a", "b"], ["a", "b"])).toEqual([]);
        expect(nextSelectAll(["a", "z", "b"], ["a", "b"])).toEqual(["z"]);
    });
    test("the hidden count leaves out rows on show and ids that are no row's", () => {
        expect(hiddenSelectionCount(["a", "b", "stale"], ["a", "b", "c"], ["b", "c"])).toBe(1);
        expect(hiddenSelectionCount([], ["a"], [])).toBe(0);
    });
});
