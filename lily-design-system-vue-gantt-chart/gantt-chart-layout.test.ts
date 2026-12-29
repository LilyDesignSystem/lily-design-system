import { describe, expect, test, vi } from "vitest";

import {
    addDays,
    baselineVariance,
    columnIndexOf,
    compareISO,
    droppedRange,
    effectiveRange,
    effectiveRanges,
    endOfMonth,
    epochDayToISO,
    flattenTasks,
    generateColumns,
    markersByColumn,
    matchedTaskIds,
    nonWorkingColumns,
    orderTasks,
    orderedRange,
    parentTaskIds,
    parseISOToEpochDay,
    rangesOverlap,
    scrollToReveal,
    shiftedRange,
    spanOf,
    todayColumns,
    visibleRows,
    weekendColumns,
    windowRows,
    withAncestors,
    zoomStep,
} from "./gantt-chart-layout";

type T = { id: string; parentId?: string; start?: string; end?: string; label?: string };

const tasks: T[] = [
    { id: "p", label: "Plan" },
    { id: "a", parentId: "p", start: "2026-03-02", end: "2026-03-04", label: "Draft" },
    { id: "b", parentId: "p", start: "2026-03-05", end: "2026-03-10", label: "Review" },
    { id: "u", parentId: "p", label: "Someday" },
    { id: "x", parentId: "missing", start: "2026-03-01", end: "2026-03-01", label: "Orphan" },
];
const ids = (rows: { task: T }[]) => rows.map((r) => r.task.id);

describe("civil dates", () => {
    test("round-trip epoch days, including before 1970 and a four-digit year", () => {
        expect(parseISOToEpochDay("1970-01-02")).toBe(1);
        expect(epochDayToISO(-1)).toBe("1969-12-31");
        expect(epochDayToISO(parseISOToEpochDay("0099-06-01"))).toBe("0099-06-01");
    });

    test("add days across months, years and a leap day; compare; end of month", () => {
        expect(addDays("2026-03-29", 3)).toBe("2026-04-01");
        expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
        expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
        expect([compareISO("a", "b"), compareISO("b", "b"), compareISO("c", "b")]).toEqual([
            -1, 0, 1,
        ]);
        expect(endOfMonth("2024-02-10")).toBe("2024-02-29");
        expect(endOfMonth("2026-12-31")).toBe("2026-12-31");
    });

    test("overlap is inclusive", () => {
        expect(rangesOverlap("2026-01-01", "2026-01-05", "2026-01-05", "2026-01-09")).toBe(true);
        expect(rangesOverlap("2026-01-01", "2026-01-04", "2026-01-05", "2026-01-09")).toBe(false);
    });
});

describe("columns", () => {
    test("day, week and month columns, the last cut at the range's end", () => {
        expect(generateColumns({ start: "2026-03-01", end: "2026-03-03" }, "day")).toHaveLength(3);
        expect(generateColumns({ start: "2026-03-01", end: "2026-03-10" }, "week")).toEqual([
            { start: "2026-03-01", end: "2026-03-07" },
            { start: "2026-03-08", end: "2026-03-10" },
        ]);
        expect(generateColumns({ start: "2026-01-15", end: "2026-03-01" }, "month")).toEqual([
            { start: "2026-01-15", end: "2026-01-31" },
            { start: "2026-02-01", end: "2026-02-28" },
            { start: "2026-03-01", end: "2026-03-01" },
        ]);
        expect(generateColumns({ start: "2026-03-02", end: "2026-03-01" }, "day")).toEqual([]);
    });

    test("stop at 10,000", () => {
        expect(generateColumns({ start: "2000-01-01", end: "2099-12-31" }, "day")).toHaveLength(
            10000,
        );
    });

    test("find a date's column", () => {
        const columns = generateColumns({ start: "2026-03-01", end: "2026-03-14" }, "week");
        expect(columnIndexOf(columns, "2026-03-09")).toBe(1);
        expect(columnIndexOf(columns, "2026-04-01")).toBe(-1);
    });

    test("markers, today, non-working and weekend flags per column", () => {
        const days = generateColumns({ start: "2026-03-06", end: "2026-03-08" }, "day"); // Fri, Sat, Sun
        expect(markersByColumn(days, [{ date: "2026-03-07" }]).map((m) => m.length)).toEqual([
            0, 1, 0,
        ]);
        expect(todayColumns(days, "2026-03-08")).toEqual([false, false, true]);
        expect(todayColumns(days, undefined)).toEqual([false, false, false]);
        const weekend = (d: string) => d >= "2026-03-07";
        expect(nonWorkingColumns(days, weekend)).toEqual([false, true, true]);
        expect(nonWorkingColumns(days, undefined)).toEqual([false, false, false]);
        const week = generateColumns({ start: "2026-03-02", end: "2026-03-08" }, "week");
        expect(nonWorkingColumns(week, weekend)).toEqual([false]);
        expect(weekendColumns(days, [0, 6])).toEqual([false, true, true]);
        expect(weekendColumns(days, [7, 6])).toEqual([false, true, true]);
        expect(weekendColumns(days, [5, 6])).toEqual([true, true, false]);
        expect(weekendColumns(days, [])).toEqual([false, false, false]);
        expect(weekendColumns(days, undefined)).toEqual([false, false, false]);
        expect(weekendColumns(week, [0, 6])).toEqual([false]);
    });
});

describe("hierarchy", () => {
    test("flatten depth-first; an orphan is top-level; collapse hides a subtree", () => {
        expect(
            flattenTasks(tasks, new Set()).map((r) => [r.task.id, r.depth, r.hasChildren]),
        ).toEqual([
            ["p", 0, true],
            ["a", 1, false],
            ["b", 1, false],
            ["u", 1, false],
            ["x", 0, false],
        ]);
        expect(ids(flattenTasks(tasks, new Set(["p"])))).toEqual(["p", "x"]);
    });

    test("a parent's range is its scheduled children's; a cycle ends", () => {
        const ranges = effectiveRanges(tasks);
        expect(ranges.get("p")).toEqual({ start: "2026-03-02", end: "2026-03-10" });
        expect(ranges.get("u")).toEqual({ start: "", end: "" });
        expect(effectiveRange(tasks[0], tasks)).toEqual({ start: "2026-03-02", end: "2026-03-10" });
        expect(effectiveRange({ id: "zz", start: "2026-01-01", end: "2026-01-02" }, tasks)).toEqual(
            {
                start: "2026-01-01",
                end: "2026-01-02",
            },
        );
        expect(effectiveRange({ id: "zz" }, tasks)).toEqual({ start: "", end: "" });
        const cycle: T[] = [
            { id: "c1", parentId: "c2", start: "2026-01-01", end: "2026-01-02" },
            { id: "c2", parentId: "c1", start: "2026-01-03", end: "2026-01-04" },
        ];
        expect(effectiveRanges(cycle).size).toBe(2);
        expect(flattenTasks(cycle, new Set())).toEqual([]);
        // Later children widen the span at both ends, and one inside it changes nothing.
        const wide: T[] = [
            { id: "w" },
            { id: "w1", parentId: "w", start: "2026-05-02", end: "2026-05-03" },
            { id: "w2", parentId: "w", start: "2026-05-01", end: "2026-05-09" },
            { id: "w3", parentId: "w", start: "2026-05-04", end: "2026-05-05" },
        ];
        expect(effectiveRanges(wide).get("w")).toEqual({ start: "2026-05-01", end: "2026-05-09" });
    });

    test("a row's span; the parents", () => {
        const ranges = effectiveRanges(tasks);
        expect(spanOf(tasks[0], true, ranges)).toEqual({ start: "2026-03-02", end: "2026-03-10" });
        expect(spanOf({ id: "none" }, true, ranges)).toEqual({ start: "", end: "" });
        expect(spanOf(tasks[3], false, ranges)).toEqual({ start: "", end: "" });
        expect(spanOf(tasks[1], false, ranges)).toEqual({ start: "2026-03-02", end: "2026-03-04" });
        expect(parentTaskIds(tasks)).toEqual(["p"]);
    });
});

describe("search, filter and order", () => {
    const text = (t: T) => t.label ?? "";

    test("nothing narrows: null", () => {
        expect(matchedTaskIds(tasks, { search: "  ", text })).toBeNull();
    });

    test("search and filter combine; ancestors are kept; collapse is ignored while narrowing", () => {
        const matched = matchedTaskIds(tasks, { search: "rev", text })!;
        expect([...matched]).toEqual(["b"]);
        const shown = withAncestors(matched, new Map(tasks.map((t) => [t.id, t])));
        expect([...shown].sort()).toEqual(["b", "p"]);
        expect(ids(visibleRows(tasks, new Set(["p"]), shown))).toEqual(["p", "b"]);
        expect(ids(visibleRows(tasks, new Set(["p"]), null))).toEqual(["p", "x"]);
        const filtered = matchedTaskIds(tasks, { filter: (t) => !!t.start, text })!;
        expect([...filtered]).toEqual(["a", "b", "x"]);
        const both = matchedTaskIds(tasks, { filter: (t) => t.id !== "b", search: "rev", text })!;
        expect(both.size).toBe(0);
    });

    test("ancestors stop at a cycle", () => {
        const cycle: T[] = [
            { id: "c1", parentId: "c2" },
            { id: "c2", parentId: "c1" },
        ];
        expect(
            [...withAncestors(new Set(["c1"]), new Map(cycle.map((t) => [t.id, t])))].sort(),
        ).toEqual(["c1", "c2"]);
    });

    test("order by compare without changing the input", () => {
        const byLabel = (a: T, b: T) => (a.label ?? "").localeCompare(b.label ?? "");
        const sorted = orderTasks(tasks, byLabel);
        expect(sorted.map((t) => t.id)).toEqual(["a", "x", "p", "b", "u"]);
        expect(tasks[0].id).toBe("p");
        expect(orderTasks(tasks)).toBe(tasks);
    });
});

describe("zoom and edits", () => {
    test("zoom steps month, week, day and stops at the ends", () => {
        expect(zoomStep("month", 1)).toBe("week");
        expect(zoomStep("week", 1)).toBe("day");
        expect(zoomStep("day", 1)).toBeUndefined();
        expect(zoomStep("month", -1)).toBeUndefined();
    });

    test("an end-first range is put start-first", () => {
        expect(orderedRange("2026-03-05", "2026-03-01")).toEqual({
            start: "2026-03-01",
            end: "2026-03-05",
        });
        expect(orderedRange("2026-03-01", "2026-03-01")).toEqual({
            start: "2026-03-01",
            end: "2026-03-01",
        });
    });

    const days = generateColumns({ start: "2026-03-01", end: "2026-03-10" }, "day");
    const task = { id: "t", start: "2026-03-03", end: "2026-03-05" };

    test("Alt+Arrow moves a task one column keeping its length; Alt+Shift+Arrow moves only its end", () => {
        expect(shiftedRange(task, days, 1, false)).toEqual({
            start: "2026-03-04",
            end: "2026-03-06",
        });
        expect(shiftedRange(task, days, 1, true)).toEqual({
            start: "2026-03-03",
            end: "2026-03-06",
        });
        expect(
            shiftedRange({ id: "s", start: "2026-03-03", end: "2026-03-03" }, days, -1, true),
        ).toBeNull();
        expect(
            shiftedRange({ id: "f", start: "2026-03-01", end: "2026-03-02" }, days, -1, false),
        ).toBeNull();
        expect(
            shiftedRange({ id: "f", start: "2026-03-01", end: "2026-03-10" }, days, 1, true),
        ).toBeNull();
        expect(shiftedRange({ id: "u" }, days, 1, false)).toBeNull();
    });

    test("moving an off-chart edge cannot wrap it to the first column", () => {
        const early = { ...task, start: "2026-02-28" };
        const late = { ...task, start: "2026-03-01", end: "2026-03-11" };
        expect(shiftedRange(early, days, 1, false)).toBeNull();
        expect(shiftedRange(late, days, 1, true)).toBeNull();
        expect(shiftedRange(early, days, 1, true)).toEqual({
            start: early.start,
            end: "2026-03-06",
        });
    });

    test("a drop moves the bar, or one edge without inverting", () => {
        const column = days[6]; // 03-07
        expect(droppedRange(task, column, null)).toEqual({
            start: "2026-03-07",
            end: "2026-03-09",
        });
        expect(droppedRange(task, column, "end")).toEqual({
            start: "2026-03-03",
            end: "2026-03-07",
        });
        expect(droppedRange(task, days[1], "start")).toEqual({
            start: "2026-03-02",
            end: "2026-03-05",
        });
        expect(droppedRange(task, column, "start")).toBeNull();
        expect(droppedRange(task, days[4], "end")).toBeNull();
        expect(droppedRange({ id: "u" }, column, null)).toBeNull();
    });

    test("baseline variance", () => {
        expect(baselineVariance("2026-03-10", "2026-03-07")).toBe(3);
        expect(baselineVariance("2026-03-05", "2026-03-07")).toBe(-2);
        expect(baselineVariance("", "2026-03-07")).toBe(0);
    });
});

describe("windowing", () => {
    test("without virtualize every row, and the getters are not read", () => {
        const scroll = vi.fn(() => 0);
        const active = vi.fn(() => 0);
        expect(windowRows(3, undefined, scroll, active)).toEqual([
            { kind: "row", index: 0 },
            { kind: "row", index: 1 },
            { kind: "row", index: 2 },
        ]);
        expect(scroll).not.toHaveBeenCalled();
        expect(active).not.toHaveBeenCalled();
    });

    test("the rows in view with overscan, the active row, and spacers for the gaps", () => {
        const v = { rowHeight: 10, height: 30, overscan: 1 };
        const items = windowRows(
            100,
            v,
            () => 500,
            () => 90,
        );
        expect(items[0]).toEqual({ kind: "spacer", height: 490, key: "spacer:-1" });
        expect(
            items.filter((i) => i.kind === "row").map((i) => (i as { index: number }).index),
        ).toEqual([49, 50, 51, 52, 53, 90]);
        expect(items.at(-1)).toEqual({ kind: "spacer", height: 90, key: "spacer:90" });
        expect(
            windowRows(
                2,
                { rowHeight: 10, height: 30 },
                () => 0,
                () => -1,
            ),
        ).toEqual([
            { kind: "row", index: 0 },
            { kind: "row", index: 1 },
        ]);
    });

    test("scroll to reveal a row above, below or already in view", () => {
        const v = { rowHeight: 10, height: 30 };
        expect(scrollToReveal(2, 50, v)).toBe(20);
        expect(scrollToReveal(9, 50, v)).toBe(70);
        expect(scrollToReveal(6, 50, v)).toBe(50);
    });
});
