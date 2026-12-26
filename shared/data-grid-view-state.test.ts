// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";
import {
    checkViewState,
    loadViewState,
    readViewState,
    restoreViewState,
    saveViewState,
    viewStateColumns,
    VIEW_STATE_VERSION,
} from "./data-grid-view-state";

afterEach(() => {
    vi.restoreAllMocks();
    localStorage.clear();
});

describe("data grid view state", () => {
    test("what is saved is read back", () => {
        const state = {
            columnWidths: { a: 80 },
            hiddenColumnIds: ["b"],
            sort: "s",
            columnOrder: ["b", "a"],
        };
        saveViewState("k", state);
        expect(loadViewState("k")).toEqual({ ...state, sort: undefined });
        expect(JSON.parse(localStorage.getItem("k")!).version).toBe(VIEW_STATE_VERSION);
    });
    test("nothing saved, or a saved null, is null", () => {
        expect(loadViewState("none")).toBeNull();
        localStorage.setItem("k", "null");
        expect(loadViewState("k")).toBeNull();
    });
    test("unreadable text is null, not an error", () => {
        localStorage.setItem("k", "{");
        expect(loadViewState("k")).toBeNull();
    });
    test("a column order that is not a list is dropped, the rest kept", () => {
        localStorage.setItem("k", JSON.stringify({ columnOrder: "a", hiddenColumnIds: ["b"] }));
        expect(loadViewState("k")).toEqual({ hiddenColumnIds: ["b"] });
    });
    test("a view that is not an object is null", () => {
        for (const text of ["[]", "3", '"view"', "true"]) {
            localStorage.setItem("k", text);
            expect(loadViewState("k"), text).toBeNull();
        }
    });
    test("blocked storage neither reads nor throws on save", () => {
        vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
            throw new Error("blocked");
        });
        vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
            throw new Error("full");
        });
        expect(loadViewState("k")).toBeNull();
        expect(() => saveViewState("k", {})).not.toThrow();
    });
});

describe("a saved view survives a change of shape (P80-T5)", () => {
    const columnIds = ["a", "b"];
    test("a removed column's entries are dropped, the rest kept", () => {
        expect(
            readViewState(
                {
                    version: 1,
                    columnWidths: { a: 80, gone: 90 },
                    hiddenColumnIds: ["gone", "b", "b"],
                    sort: { columnId: "gone", direction: "ascending" },
                    columnOrder: ["gone", "b", "a", 7],
                },
                { columnIds },
            ),
        ).toEqual({ columnWidths: { a: 80 }, hiddenColumnIds: ["b"], columnOrder: ["b", "a"] });
    });
    test("with no column ids, no entry is dropped for its id", () => {
        expect(readViewState({ hiddenColumnIds: ["x"] }, { columnIds: [] })).toEqual({
            hiddenColumnIds: ["x"],
        });
        expect(readViewState({ hiddenColumnIds: ["x"] })).toEqual({ hiddenColumnIds: ["x"] });
    });
    test("a width that is not a positive number is dropped", () => {
        expect(
            readViewState({ columnWidths: { a: -5, b: "wide", c: 0, d: null, e: 120.5 } }),
        ).toEqual({ columnWidths: { e: 120.5 } });
        expect(readViewState({ columnWidths: [80] })).toEqual({});
    });
    test("a sort of another shape is dropped", () => {
        for (const sort of [
            "a",
            { columnId: "a" },
            { columnId: "a", direction: "up" },
            { columnId: 1, direction: "none" },
        ])
            expect(readViewState({ sort }, { columnIds }), JSON.stringify(sort)).toEqual({});
        expect(
            readViewState(
                { sort: { columnId: "a", direction: "descending", extra: 1 } },
                { columnIds },
            ),
        ).toEqual({
            sort: { columnId: "a", direction: "descending" },
        });
    });
    test("unreadable text is ignored, without an error", () => {
        localStorage.setItem("k", "{ not json");
        expect(() => loadViewState("k", { columnIds })).not.toThrow();
        expect(loadViewState("k", { columnIds })).toBeNull();
    });
    test("a view from before versions is read as version 0", () => {
        expect(readViewState({ hiddenColumnIds: ["a"] }, { columnIds })).toEqual({
            hiddenColumnIds: ["a"],
        });
    });
    test("another version is ignored with no upgrade hook", () => {
        expect(readViewState({ version: 2, hiddenColumnIds: ["a"] }, { columnIds })).toBeNull();
        expect(readViewState({ version: "1", hiddenColumnIds: ["a"] }, { columnIds })).toBeNull();
    });
    test("the upgrade hook turns an old shape into today's, which is then checked", () => {
        const upgrade = vi.fn((saved: Record<string, unknown>) => ({
            hiddenColumnIds: saved["hidden"],
            columnWidths: { a: 70, b: -1 },
        }));
        expect(readViewState({ hidden: ["b", "gone"] }, { columnIds, upgrade })).toEqual({
            hiddenColumnIds: ["b"],
            columnWidths: { a: 70 },
        });
        expect(upgrade).toHaveBeenCalledWith({ hidden: ["b", "gone"] }, 0);
        readViewState({ version: 7 }, { columnIds, upgrade });
        expect(upgrade).toHaveBeenLastCalledWith({ version: 7 }, 7);
    });
    test("the hook is not called for today's version", () => {
        const upgrade = vi.fn();
        expect(readViewState({ version: 1, hiddenColumnIds: ["a"] }, { upgrade })).toEqual({
            hiddenColumnIds: ["a"],
        });
        expect(upgrade).not.toHaveBeenCalled();
    });
    test("an upgrade that returns nothing usable, or throws, ignores the view", () => {
        expect(readViewState({}, { upgrade: () => null })).toBeNull();
        expect(readViewState({}, { upgrade: () => [] })).toBeNull();
        expect(
            readViewState(
                {},
                {
                    upgrade: () => {
                        throw new Error("old");
                    },
                },
            ),
        ).toBeNull();
    });
});

describe("a column is hidden only where the person can bring it back (P100-T1)", () => {
    test("a saved hidden column that is not hidable is dropped, the others kept", () => {
        const value = { version: 1, hiddenColumnIds: ["a", "b"] };
        expect(checkViewState(value, { columnIds: ["a", "b"], hidableIds: ["a"] })).toEqual({
            view: { hiddenColumnIds: ["a"] },
            report: {
                applied: ["hiddenColumnIds"],
                dropped: [{ part: "hiddenColumnIds", reason: "not-hidable", columnId: "b" }],
            },
        });
    });
    test("a width, a sort and an order do not need the column to be hidable", () => {
        const view = {
            columnWidths: { b: 90 },
            sort: { columnId: "b", direction: "ascending" },
            columnOrder: ["b"],
        };
        expect(readViewState(view, { columnIds: ["b"], hidableIds: [] })).toEqual(view);
    });
});

describe("the report of a restore (P100-T6)", () => {
    const report = (value: unknown, options = {}) => checkViewState(value, options).report;
    test("a view that is all valid drops nothing, and an unsorted grid is not a loss", () => {
        expect(
            report({
                version: 1,
                hiddenColumnIds: ["a"],
                sort: { columnId: "", direction: "none" },
            }),
        ).toEqual({ applied: ["hiddenColumnIds"], dropped: [] });
    });
    test("each part of the wrong shape is named", () => {
        expect(
            report({ columnWidths: [80], hiddenColumnIds: "a", sort: "a", columnOrder: [7] })
                .dropped,
        ).toEqual([
            { part: "columnWidths", reason: "invalid" },
            { part: "hiddenColumnIds", reason: "invalid" },
            { part: "sort", reason: "invalid" },
            { part: "columnOrder", reason: "invalid" },
        ]);
        expect(report({ columnWidths: { a: -1 } }).dropped).toEqual([
            { part: "columnWidths", reason: "invalid", columnId: "a" },
        ]);
    });
    test("a column the grid no longer has is named, once", () => {
        expect(report({ hiddenColumnIds: ["gone", "gone"] }, { columnIds: ["a"] }).dropped).toEqual(
            [{ part: "hiddenColumnIds", reason: "unknown-column", columnId: "gone" }],
        );
    });
    test("a whole view that cannot be read says why", () => {
        const whole = (reason: string) => ({ applied: [], dropped: [{ part: "view", reason }] });
        const upgrade = () => {
            throw new Error("old");
        };
        expect(report([])).toEqual(whole("unreadable"));
        expect(report({ version: 2 })).toEqual(whole("version"));
        expect(report({ version: 2 }, { upgrade: () => null })).toEqual(whole("version"));
        expect(report({ version: 2 }, { upgrade })).toEqual(whole("version"));
    });
    test("restoreViewState reports what storage held, and is null when it held nothing", () => {
        expect(restoreViewState("k")).toBeNull();
        localStorage.setItem("k", "{ not json");
        expect(restoreViewState("k")).toEqual({
            view: null,
            report: { applied: [], dropped: [{ part: "view", reason: "unreadable" }] },
        });
        saveViewState("k", { hiddenColumnIds: ["a"] });
        expect(restoreViewState("k")!.view).toEqual({ hiddenColumnIds: ["a"] });
        vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
            throw new Error("blocked");
        });
        expect(restoreViewState("k")).toBeNull();
    });
});

describe("viewStateColumns", () => {
    const columns = [{ id: "a", hidable: true }, { id: "b" }];
    test("lists the columns and which may be hidden, and rules nothing out before there are columns", () => {
        expect(viewStateColumns(columns, true)).toEqual({
            columnIds: ["a", "b"],
            hidableIds: ["a"],
        });
        expect(viewStateColumns([], true)).toEqual({});
    });
    test("nothing may be hidden in a grid with no control to bring it back", () => {
        expect(viewStateColumns(columns, false).hidableIds).toEqual([]);
    });
});
