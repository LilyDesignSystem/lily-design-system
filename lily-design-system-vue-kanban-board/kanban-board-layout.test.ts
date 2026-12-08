import { describe, expect, test } from "vitest";
import {
    applyOptimistic,
    cellKey,
    groupByColumn,
    groupCells,
    isMoveRefused,
    layoutSlots,
    moveTargets,
    movingGroup,
    pushUndo,
    reorderColumns,
    revealOffset,
    viewByColumn,
    windowSlots,
    type BoardCard,
    type BoardColumn,
} from "./kanban-board-layout";

type Card = BoardCard & { title: string };
const card = (id: string, columnId: string, extra: Partial<Card> = {}): Card => ({
    id,
    columnId,
    title: id,
    ...extra,
});
const ids = (list: readonly { id: string }[] | undefined) => (list ?? []).map((c) => c.id);
const columns: BoardColumn[] = [{ id: "todo" }, { id: "doing" }, { id: "done" }];

describe("applyOptimistic and groupByColumn", () => {
    test("a pending move shows the card in its destination; other cards are the same objects", () => {
        const a = card("a", "todo");
        const b = card("b", "todo");
        const moved = applyOptimistic([a, b], { a: "done" });
        expect(moved[0]).toEqual({ ...a, columnId: "done" });
        expect(a.columnId).toBe("todo");
        expect(moved[1]).toBe(b);
    });
    test("every column has a list, cards keep their order, and an unknown column's card is left out", () => {
        const map = groupByColumn(columns, [
            card("a", "doing"),
            card("b", "gone"),
            card("c", "doing"),
        ]);
        expect([...map.keys()]).toEqual(["todo", "doing", "done"]);
        expect(ids(map.get("doing"))).toEqual(["a", "c"]);
        expect(ids(map.get("todo"))).toEqual([]);
    });
});

describe("viewByColumn", () => {
    const byColumn = new Map([
        [
            "todo",
            [card("b", "todo", { title: "Write tests" }), card("a", "todo", { title: "Fix bug" })],
        ],
    ]);
    const text = (c: Card) => c.title;
    test("no filter, search or compare: a copy in the same order", () => {
        const view = viewByColumn(byColumn, { text });
        expect(ids(view.get("todo"))).toEqual(["b", "a"]);
        expect(view.get("todo")).not.toBe(byColumn.get("todo"));
    });
    test("filter, then every word of the search, then sort; the input is unchanged", () => {
        const view = viewByColumn(byColumn, {
            text,
            filter: (c) => c.id !== "zz",
            search: "  ",
            compare: (x, y) => x.id.localeCompare(y.id),
        });
        expect(ids(view.get("todo"))).toEqual(["a", "b"]);
        expect(ids(byColumn.get("todo"))).toEqual(["b", "a"]);
        expect(ids(viewByColumn(byColumn, { text, search: "tests write" }).get("todo"))).toEqual([
            "b",
        ]);
        expect(
            ids(viewByColumn(byColumn, { text, filter: (c) => c.id === "b" }).get("todo")),
        ).toEqual(["b"]);
    });
});

describe("groupCells and layoutSlots", () => {
    test("cards split into (column, lane) cells in order", () => {
        const shown = new Map([
            [
                "todo",
                [
                    card("a", "todo", { laneId: "x" }),
                    card("b", "todo", { laneId: "y" }),
                    card("c", "todo", { laneId: "x" }),
                ],
            ],
        ]);
        const cells = groupCells(shown, (c) => c.laneId ?? "");
        expect(ids(cells.get(cellKey("todo", "x")))).toEqual(["a", "c"]);
        expect(ids(cells.get(cellKey("todo", "y")))).toEqual(["b"]);
    });
    test("without lanes: one band as tall as the fullest open column; a collapsed column does not count", () => {
        const cells = new Map([
            [cellKey("todo", ""), [1, 2]],
            [cellKey("doing", ""), [1, 2, 3]],
        ]);
        const slots = layoutSlots({
            lanes: [],
            columnIds: ["todo", "doing"],
            collapsedLanes: [],
            collapsedColumns: ["doing"],
            cells,
            keepEmptyRow: false,
        });
        expect(slots).toEqual([
            { kind: "row", rowIndex: 0, laneId: "", laneRow: 0 },
            { kind: "row", rowIndex: 1, laneId: "", laneRow: 1 },
        ]);
    });
    test("without lanes and no cards: no rows, or one when an empty column's message needs it", () => {
        const base = {
            lanes: [],
            columnIds: ["todo"],
            collapsedLanes: [],
            collapsedColumns: [],
            cells: new Map(),
        };
        expect(layoutSlots({ ...base, keepEmptyRow: false })).toEqual([]);
        expect(layoutSlots({ ...base, keepEmptyRow: true })).toHaveLength(1);
    });
    test("with lanes: a header per lane, at least one row each, a collapsed lane is its header alone, rows number on", () => {
        const lanes = [{ id: "x" }, { id: "y" }, { id: "z" }];
        const slots = layoutSlots({
            lanes,
            columnIds: ["todo"],
            collapsedLanes: ["y"],
            collapsedColumns: [],
            cells: new Map([[cellKey("todo", "x"), [1, 2]]]),
            keepEmptyRow: false,
        });
        expect(slots).toEqual([
            { kind: "lane", lane: lanes[0] },
            { kind: "row", rowIndex: 0, laneId: "x", laneRow: 0 },
            { kind: "row", rowIndex: 1, laneId: "x", laneRow: 1 },
            { kind: "lane", lane: lanes[1] },
            { kind: "lane", lane: lanes[2] },
            { kind: "row", rowIndex: 2, laneId: "z", laneRow: 0 },
        ]);
    });
});

describe("windowSlots and revealOffset", () => {
    test("without virtualize: every slot, and neither the cursor nor the scroll position is read", () => {
        const never = () => {
            throw new Error("read");
        };
        expect(windowSlots(3, never, never, undefined)).toEqual([
            { kind: "slot", index: 0 },
            { kind: "slot", index: 1 },
            { kind: "slot", index: 2 },
        ]);
    });
    test("the slots in view plus overscan, the active slot, and spacers for the gaps", () => {
        const items = windowSlots(
            20,
            () => 15,
            () => 0,
            { rowHeight: 10, height: 30, overscan: 1 },
        );
        expect(items).toEqual([
            { kind: "slot", index: 0 },
            { kind: "slot", index: 1 },
            { kind: "slot", index: 2 },
            { kind: "slot", index: 3 },
            { kind: "spacer", height: 110, key: "spacer:3" },
            { kind: "slot", index: 15 },
            { kind: "spacer", height: 40, key: "spacer:15" },
        ]);
    });
    test("default overscan of 3; an active slot out of range is ignored; no trailing spacer at the end", () => {
        const items = windowSlots(
            5,
            () => 9,
            () => 20,
            { rowHeight: 10, height: 30 },
        );
        expect(items.map((i) => (i.kind === "slot" ? i.index : i.kind))).toEqual([0, 1, 2, 3, 4]);
    });
    test("reveal scrolls up to a slot above, down to one below, and stays for one in view", () => {
        const v = { rowHeight: 10, height: 30 };
        expect(revealOffset(1, 50, v)).toBe(10);
        expect(revealOffset(9, 0, v)).toBe(70);
        expect(revealOffset(2, 0, v)).toBe(0);
    });
});

describe("isMoveRefused", () => {
    const lanes = [{ id: "x" }, { id: "y" }];
    const base = {
        lanes: [] as { id: string }[],
        laneOf: (c: Card) => c.laneId ?? "",
        countIn: () => 0,
    };
    const a = card("a", "todo", { laneId: "x" });
    test("staying where it is is never refused", () => {
        expect(isMoveRefused(a, { id: "todo" }, { ...base, canMove: () => false })).toBe(false);
        expect(isMoveRefused(a, { id: "todo" }, { ...base, lanes, toLaneId: "x" })).toBe(false);
    });
    test("a lane change needs allowLaneChange", () => {
        expect(isMoveRefused(a, { id: "todo" }, { ...base, lanes, toLaneId: "y" })).toBe(true);
        expect(
            isMoveRefused(
                a,
                { id: "todo" },
                { ...base, lanes, toLaneId: "y", allowLaneChange: true },
            ),
        ).toBe(false);
    });
    test("allowedColumns and canMove refuse; canMove gets the destination lane", () => {
        expect(isMoveRefused(a, { id: "done" }, { ...base, allowedColumns: () => ["doing"] })).toBe(
            true,
        );
        expect(
            isMoveRefused(a, { id: "doing" }, { ...base, allowedColumns: () => ["doing"] }),
        ).toBe(false);
        const seen: unknown[] = [];
        const canMove = (_c: Card, _col: BoardColumn, lane: { id: string } | undefined) => {
            seen.push(lane);
            return false;
        };
        expect(isMoveRefused(a, { id: "done" }, { ...base, lanes, canMove })).toBe(true);
        expect(isMoveRefused(a, { id: "done" }, { ...base, canMove })).toBe(true);
        expect(seen).toEqual([lanes[0], undefined]);
    });
    test("a strict WIP limit refuses at the limit, counting cards already admitted", () => {
        const strict = { id: "doing", wipLimit: 2, strictLimit: true };
        expect(isMoveRefused(a, strict, { ...base, countIn: () => 1 })).toBe(false);
        expect(isMoveRefused(a, strict, { ...base, countIn: () => 1, extra: 1 })).toBe(true);
        expect(
            isMoveRefused(a, { ...strict, strictLimit: false }, { ...base, countIn: () => 5 }),
        ).toBe(false);
        expect(
            isMoveRefused(a, { id: "doing", strictLimit: true }, { ...base, countIn: () => 5 }),
        ).toBe(false);
    });
});

describe("move targets, groups, column order and undo", () => {
    const a = card("a", "todo");
    const b = card("b", "doing");
    const c = card("c", "done");
    test("move targets: every column, or the card's own and the allowed ones", () => {
        expect(ids(moveTargets(a, columns))).toEqual(["todo", "doing", "done"]);
        expect(ids(moveTargets(a, columns, () => ["done"]))).toEqual(["todo", "done"]);
    });
    test("the moving group is the selection, in card order, only when the card is in a selection of two or more", () => {
        const all = [a, b, c];
        expect(ids(movingGroup(a, all, new Set(["c", "a"]), true))).toEqual(["a", "c"]);
        expect(ids(movingGroup(a, all, new Set(["c", "a"]), false))).toEqual(["a"]);
        expect(ids(movingGroup(b, all, new Set(["c", "a"]), true))).toEqual(["b"]);
        expect(ids(movingGroup(a, all, new Set(["a"]), true))).toEqual(["a"]);
    });
    test("reorderColumns moves one id, clamps the index, and refuses an unknown id or no change", () => {
        expect(reorderColumns(["a", "b", "c"], "a", 2)).toEqual({ ids: ["b", "c", "a"], to: 2 });
        expect(reorderColumns(["a", "b", "c"], "c", -4)).toEqual({ ids: ["c", "a", "b"], to: 0 });
        expect(reorderColumns(["a", "b", "c"], "z", 0)).toBeNull();
        expect(reorderColumns(["a", "b", "c"], "b", 1)).toBeNull();
    });
    test("pushUndo keeps the newest steps and ignores an empty group", () => {
        let stack: number[][] = [];
        for (let i = 0; i < 4; i++) stack = pushUndo(stack, [i], 3);
        expect(stack).toEqual([[1], [2], [3]]);
        expect(pushUndo(stack, [])).toEqual(stack);
        expect(pushUndo([], [9])).toEqual([[9]]);
    });
});
