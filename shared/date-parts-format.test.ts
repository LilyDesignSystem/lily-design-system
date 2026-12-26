// @vitest-environment jsdom
import { expect, test } from "vitest";
import { dateParts, dateSequence, join, restoreDateFields, split } from "./date-parts";

test.each([
    ["day", "9-3-7", "0009-03-07"],
    ["month", "2026-3", "2026-03"],
    ["year", "99", "0099"],
])("a %s value is padded independently of the display order", (precision, source, expected) => {
    const shown = dateParts(precision);
    const parts = split(source, shown);
    expect(join(parts, shown)).toBe(expected);
    expect(join(split(expected, shown), shown)).toBe(expected);
});

test("month precision omits the day in either display order without silently truncating day values", () => {
    const shown = dateParts("month");
    expect(dateSequence("dmy", shown)).toEqual(["month", "year"]);
    expect(dateSequence("mdy", shown)).toEqual(["month", "year"]);
    expect(join(split("2026-02-15", shown), shown)).toBe("");
    expect(join({ year: "2026", month: "", day: "15" }, shown)).toBe("");
});

test("unknown precision and order fall back to a complete date in ISO order", () => {
    const shown = dateParts("quarter");
    expect(dateSequence("unknown", shown)).toEqual(["year", "month", "day"]);
    expect(join(split("2026-04", shown), shown)).toBe("");
    expect(join({ year: "2026", month: "04", day: "X" }, shown)).toBe("");
});

test("reset touches only the parts displayed within its own fieldset", () => {
    const root = document.createElement("fieldset");
    root.innerHTML =
        '<input class="date-field-month"><input class="date-field-year"><input class="date-field-day" value="14">';
    restoreDateFields(root, { year: "2026", month: "11", day: "04" }, dateParts("month"));
    expect(Array.from(root.querySelectorAll("input"), (input) => input.value)).toEqual([
        "11",
        "2026",
        "14",
    ]);
});

test("an empty or malformed value clears mounted parts even during a partial render", () => {
    const shown = dateParts("day");
    const root = document.createElement("div");
    root.innerHTML =
        '<input class="date-field-year" value="2026"><input class="date-field-month" value="12">';
    for (const source of [undefined, "missing"]) {
        const parts = split(source, shown);
        expect(parts).toEqual({ day: "", month: "", year: "" });
        restoreDateFields(null, parts, shown);
        restoreDateFields(root, parts, shown);
        expect(Array.from(root.querySelectorAll("input"), (input) => input.value)).toEqual([
            "",
            "",
        ]);
    }
});

test.each([
    ["year", "10000"],
    ["month", "002"],
    ["day", "029"],
    ["year", "２０２４"],
    ["day", "2\u0301"],
])("a programmatic %s edit of %s cannot produce a value that split rejects", (part, value) => {
    const shown = dateParts("day");
    expect(join({ ...split("2024-02-29", shown), [part]: value }, shown)).toBe("");
});

test("width limits apply only to the displayed parts and leave calendar checks to consumers", () => {
    const parts = { year: "9", month: "2", day: "999" };
    expect(join(parts, dateParts("month"))).toBe("0009-02");
    expect(join({ ...parts, day: "31" }, dateParts("day"))).toBe("0009-02-31");
});

test.each(["year", "month", "day", null])(
    "a consumer changing its %s parts cannot change another field",
    (precision) => {
        const parts = dateParts(precision);
        const expected = [...parts];
        parts.pop();
        expect(dateParts(precision)).toEqual(expected);
    },
);
