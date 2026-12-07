// @vitest-environment jsdom
import { afterEach, describe, expect, test, vi } from "vitest";
import { loadViewState, saveViewState } from "./data-grid-view-state";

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
        expect(loadViewState("k")).toEqual(state);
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
