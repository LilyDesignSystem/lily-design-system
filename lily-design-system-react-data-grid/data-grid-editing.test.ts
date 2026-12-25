import { describe, expect, test } from "vitest";
import {
    beginEdit,
    draftFor,
    personActions,
    heldValue,
    isEditableColumn,
    isInvalidEdit,
    parseEdit,
    parseDraft,
    numberInputType,
    parseLocaleNumber,
    sameValue,
} from "./data-grid-editing";

test("an open editor compares the original content, including changes made in place", () => {
    const held = { name: "Ann" };
    const edit = beginEdit({}, held);
    expect(edit.matchesOriginal({ ...held })).toBe(true);
    held.name = "Anne";
    expect(edit.matchesOriginal(held)).toBe(false);
    expect(edit.matchesOriginal(null)).toBe(false);
    expect(edit.matchesOriginal('{"name":"Ann"}')).toBe(false);
    expect(beginEdit({}, NaN).matchesOriginal(NaN)).toBe(true);
    expect(beginEdit({}, 0).matchesOriginal(-0)).toBe(true);
    expect(beginEdit({}, null).matchesOriginal(undefined)).toBe(false);
    const circular: { self?: unknown } = {};
    circular.self = circular;
    expect(beginEdit({}, circular).matchesOriginal(circular)).toBe(true);
    const opaque = { toJSON: () => undefined };
    expect(beginEdit({}, opaque).matchesOriginal({ ...opaque })).toBe(false);
});

test("person callbacks follow the open edit through validation, never a replacement session", () => {
    const column = { editor: "person", locale: "de" };
    const original = { id: "a", name: "Ann" };
    let current: ReturnType<typeof beginEdit> | null = beginEdit(column, original, "en");
    expect(current.matchesOriginal({ ...original })).toBe(true);
    expect(current.locale).toBe("de");
    const results: unknown[] = [];
    const actions = personActions(
        current.session,
        () => current,
        ({ value }) => results.push(value),
        () => results.push("cancel"),
    );
    current = { ...current, draft: "retry" };
    actions.commit(null);
    actions.cancel();
    current = beginEdit({}, original, "fr");
    expect(current.locale).toBe("fr");
    actions.commit("stale");
    actions.cancel();
    current = null;
    actions.commit("late");
    actions.cancel();
    expect(results).toEqual([null, "cancel"]);
});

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
    test("a number is read in the column's locale, else the grid's (P80-T1)", () => {
        expect(parseDraft({ editor: "number" }, {}, "1,5", undefined, "de")).toBe(1.5);
        expect(
            parseDraft({ editor: "number", locale: "en" }, {}, "1,5", undefined, "de"),
        ).toBeNaN();
        expect(parseDraft({ editor: "number" }, {}, "1,5")).toBeNaN();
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

describe("parseLocaleNumber (P80-T1)", () => {
    test("the four languages of the task", () => {
        expect(parseLocaleNumber("1,5", "de")).toBe(1.5);
        expect(parseLocaleNumber("1 234,5", "fr")).toBe(1234.5);
        expect(parseLocaleNumber("1,234.5", "en")).toBe(1234.5);
        expect(parseLocaleNumber("1,23,456.7", "hi")).toBe(123456.7);
    });
    test("without a locale, Number as before", () => {
        expect(parseLocaleNumber(" 4.5 ")).toBe(4.5);
        expect(parseLocaleNumber("1e3")).toBe(1000);
        expect(parseLocaleNumber("1,5")).toBeNaN();
        expect(parseLocaleNumber("1,5", "")).toBeNaN();
    });
    test("any space groups when the locale groups with a space", () => {
        for (const space of [" ", "\u00a0", "\u202f", "\u2009"])
            expect(parseLocaleNumber(`1${space}234,5`, "fr")).toBe(1234.5);
    });
    test("a point is a decimal point too, unless it sits where the locale's groups go", () => {
        expect(parseLocaleNumber("1.5", "de")).toBe(1.5);
        expect(parseLocaleNumber("1234.5", "fr")).toBe(1234.5);
        expect(parseLocaleNumber("1.234", "de")).toBe(1234);
        expect(parseLocaleNumber("1.234.567,89", "de")).toBe(1234567.89);
        expect(parseLocaleNumber(",5", "de")).toBe(0.5);
    });
    test("an apostrophe for the Swiss group mark", () => {
        expect(parseLocaleNumber("1'234.5", "de-CH")).toBe(1234.5);
        expect(parseLocaleNumber("1\u2019234.5", "de-CH")).toBe(1234.5);
    });
    test("signs, native digits and direction marks", () => {
        expect(parseLocaleNumber("-1,5", "de")).toBe(-1.5);
        expect(parseLocaleNumber("\u22123,5", "sv")).toBe(-3.5);
        expect(parseLocaleNumber("+7", "en")).toBe(7);
        expect(parseLocaleNumber("\u0661\u0662\u066b\u0665", "ar-EG")).toBe(12.5);
        expect(parseLocaleNumber("\u200e-1,234.5", "he")).toBe(-1234.5);
    });
    test("what each locale formats, it reads back", () => {
        const locales = [
            "ar-EG",
            "bn",
            "de",
            "de-CH",
            "en-IN",
            "fa",
            "fr",
            "hi",
            "ja",
            "ps",
            "pt-BR",
            "sv",
            "th-TH-u-nu-thai",
        ];
        for (const locale of locales) {
            const format = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
            for (const value of [7, -1234.5, 123456.75, 98765432.1, -0.25])
                expect(parseLocaleNumber(format.format(value), locale), `${locale} ${value}`).toBe(
                    value,
                );
        }
    });
    test("anything else is NaN, as Number gives", () => {
        for (const text of [
            "",
            "abc",
            "1,5",
            "1,2,3",
            "1,,234",
            "12,3456",
            "1e3",
            "1.2.3",
            "1,5.5,5",
            "1,234.5x",
            "12,3.5",
        ])
            expect(parseLocaleNumber(text, "en"), text).toBeNaN();
        expect(parseLocaleNumber("1,5,5", "de")).toBeNaN();
        expect(parseLocaleNumber("1.23", "de")).toBe(1.23);
    });
});

describe("a number editor in a locale (P80-T1)", () => {
    test("a changed column locale only applies to the next edit", () => {
        const column = { editor: "number", locale: "en" };
        expect(parseEdit(column, {}, { draft: "1,234", locale: "de" })).toBe(1.234);
        expect(parseDraft(column, {}, "1,234")).toBe(1234);
        expect(parseEdit({ ...column, locale: "de" }, {}, { draft: "1.234" })).toBe(1.234);
    });
    test("the built-in parser rejects non-finite results but accepts a cleared value and respects a custom parser", () => {
        const column = { id: "dose", editor: "number" };
        for (const text of ["oops", "1e+999", "-1e+999"])
            expect(isInvalidEdit(column, parseDraft(column, {}, text, undefined, "de"))).toBe(true);
        expect(isInvalidEdit(column, parseDraft(column, {}, "   "))).toBe(false);
        expect(isInvalidEdit(column, 0)).toBe(false);
        const custom = { ...column, parse: (draft: string) => ({ dose: draft }) };
        const dose = parseDraft(custom, {}, "2 mg");
        expect(isInvalidEdit(custom, dose)).toBe(false);
        expect(isInvalidEdit({ ...custom, type: "number" }, dose)).toBe(true);
        expect(isInvalidEdit({ id: "name" }, "Lee")).toBe(false);
    });
    test("is a text box with a locale, the browser's number box without", () => {
        expect(numberInputType({}, "de")).toBe("text");
        expect(numberInputType({ locale: "fr" })).toBe("text");
        expect(numberInputType({})).toBe("number");
        expect(numberInputType({}, "")).toBe("number");
    });
    test("round trips the signed exponent notation emitted by the editor without grouping the mantissa", () => {
        const column = { editor: "number" };
        for (const locale of ["de", "en", "ar-EG", "fr"])
            for (const value of [1e-7, 1e21, -1.234e-7, Number.MIN_VALUE, Number.MAX_VALUE]) {
                const { draft } = draftFor(column, value, locale);
                expect(parseDraft(column, {}, draft, undefined, locale), draft).toBe(value);
            }
        for (const bad of ["e+1", "1e+", "1.234.5e-2", "1e-2x", "1e--2", "1e+2e+3"])
            expect(parseLocaleNumber(bad, "de"), bad).toBeNaN();
    });
    test("starts with the locale's decimal sign, and reads back as it was", () => {
        const column = { editor: "number" };
        expect(draftFor(column, 1.234, "de")).toEqual({ draft: "1,234" });
        expect(parseDraft(column, {}, draftFor(column, 1.234, "de").draft, undefined, "de")).toBe(
            1.234,
        );
        expect(draftFor({ editor: "number", locale: "fr" }, 1234.5)).toEqual({ draft: "1234,5" });
        expect(draftFor(column, 1234.5, "en")).toEqual({ draft: "1234.5" });
        expect(draftFor(column, 1.5)).toEqual({ draft: "1.5" });
        expect(draftFor(column, 1e-25, "de")).toEqual({ draft: "1e-25" });
        expect(draftFor(column, "7", "de")).toEqual({ draft: "7" });
    });
});
