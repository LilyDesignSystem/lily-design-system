import { describe, expect, test } from "vitest";
import { draftFor, heldValue, isEditableColumn, parseDraft, sameValue } from "./data-grid-editing";

describe("isEditableColumn", () => {
    test("only an editable column, and never a rollup, a file cell or a person cell with no editor", () => {
        expect(isEditableColumn({})).toBe(false);
        expect(isEditableColumn({ editable: true })).toBe(true);
        expect(isEditableColumn({ editable: true, type: "rollup" })).toBe(false);
        expect(isEditableColumn({ editable: true, type: "file" })).toBe(false);
        expect(isEditableColumn({ editable: true, type: "person" })).toBe(false);
        expect(isEditableColumn({ editable: true, type: "person", personEditor: () => null })).toBe(
            true,
        );
    });
});

describe("heldValue", () => {
    const read = () => "shown";
    test("a formula column holds its expression", () => {
        expect(heldValue({ type: "formula", source: () => "=A1" }, {}, read)).toBe("=A1");
    });
    test("anything else holds what is read, a formula with no source included", () => {
        expect(heldValue({ type: "formula" }, {}, read)).toBe("shown");
        expect(heldValue({ type: "text", source: () => "=A1" }, {}, read)).toBe("shown");
    });
});

describe("draftFor", () => {
    test("a zoned time keeps its time and zone", () => {
        expect(
            draftFor({ type: "time-zone" }, { time: "09:30", timeZone: "Europe/Paris" }),
        ).toEqual({
            draft: "09:30",
            zone: "Europe/Paris",
        });
    });
    test("an empty zoned time takes the column's first zone, or none", () => {
        expect(draftFor({ type: "time-zone", timeZones: [{ id: "Asia/Tokyo" }] }, null)).toEqual({
            draft: "",
            zone: "Asia/Tokyo",
        });
        expect(draftFor({ type: "time-zone" }, "not a time")).toEqual({ draft: "", zone: "" });
    });
    test("a link edits its address", () => {
        expect(
            draftFor({ type: "link" }, { href: "https://example.org/", label: "Example" }),
        ).toEqual({
            draft: "https://example.org/",
        });
        expect(draftFor({ type: "link" }, null)).toEqual({ draft: "" });
    });
    test("anything else is its text, nothing for no value, and 0 and false stay", () => {
        expect(draftFor({}, 0)).toEqual({ draft: "0" });
        expect(draftFor({}, false)).toEqual({ draft: "false" });
        expect(draftFor({}, null)).toEqual({ draft: "" });
        expect(draftFor({}, undefined)).toEqual({ draft: "" });
    });
});

describe("parseDraft", () => {
    test("a column's own parse wins", () => {
        expect(parseDraft({ parse: (d, row: { k: string }) => d + row.k }, { k: "!" }, "a")).toBe(
            "a!",
        );
    });
    test("a zoned time is time and zone, or no value", () => {
        expect(parseDraft({ type: "time-zone" }, {}, "09:00", "UTC")).toEqual({
            time: "09:00",
            timeZone: "UTC",
        });
        expect(parseDraft({ type: "time-zone" }, {}, "09:00")).toEqual({
            time: "09:00",
            timeZone: "",
        });
        expect(parseDraft({ type: "time-zone" }, {}, "", "UTC")).toBeNull();
    });
    test("a number editor gives a number, and blank is no value, not 0", () => {
        expect(parseDraft({ editor: "number" }, {}, " 4.5 ")).toBe(4.5);
        expect(parseDraft({ editor: "number" }, {}, "   ")).toBeNull();
    });
    test("an empty date, time or select is no value", () => {
        for (const editor of ["date", "time", "select"]) {
            expect(parseDraft({ editor }, {}, "")).toBeNull();
            expect(parseDraft({ editor }, {}, "x")).toBe("x");
        }
    });
    test("text stays text, empty included", () => {
        expect(parseDraft({}, {}, "")).toBe("");
    });
});

describe("sameValue", () => {
    test("identical values", () => {
        expect(sameValue(1, 1)).toBe(true);
        expect(sameValue(null, null)).toBe(true);
    });
    test("objects with the same content", () => {
        expect(sameValue({ href: "a" }, { href: "a" })).toBe(true);
        expect(sameValue({ href: "a" }, { href: "b" })).toBe(false);
    });
    test("different kinds are different", () => {
        expect(sameValue(1, "1")).toBe(false);
        expect(sameValue({}, null)).toBe(false);
        expect(sameValue(null, {})).toBe(false);
        expect(sameValue(undefined, null)).toBe(false);
        expect(sameValue({}, 1)).toBe(false);
    });
});
