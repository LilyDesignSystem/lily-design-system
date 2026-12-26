import { describe, expect, test } from "vitest";
import {
    beginEdit,
    draftFor,
    personActions,
    heldValue,
    isEditableColumn,
    usesCellEditor,
    isInvalidEdit,
    parseEdit,
    parseDraft,
    numberInputType,
    parseLocaleNumber,
    sameValue,
    isPendingSave,
    saveErrorText,
} from "./data-grid-editing";

describe("edits respect the available choices at commit time", () => {
    const options = [
        { id: "UTC", label: "Universal", disabled: true },
        { id: "Asia/Tokyo", label: "Tokyo" },
    ];
    test.each(["select", "radio"] as const)(
        "a disabled %s choice can be retained or cleared but not newly assigned",
        (type) => {
            const column = { id: "z", type, options };
            expect(isInvalidEdit(column, "UTC", "Asia/Tokyo")).toBe(true);
            expect(isInvalidEdit(column, "UTC", "UTC")).toBe(false);
            expect(isInvalidEdit(column, "Asia/Tokyo", "UTC")).toBe(false);
            expect(isInvalidEdit(column, null, "UTC")).toBe(false);
            expect(isInvalidEdit({ ...column, options: undefined }, "UTC")).toBe(true);
        },
    );
    test("new time drafts skip unavailable zones and do not invent a choice", () => {
        const column = { type: "time-zone", timeZones: options };
        expect(draftFor(column, null).zone).toBe("Asia/Tokyo");
        expect(draftFor({ ...column, timeZones: options.slice(0, 1) }, null).zone).toBe("");
        expect(draftFor(column, { time: "09:00", timeZone: "UTC" }).zone).toBe("UTC");
    });
    test("changed zoned times require a live enabled choice when a list was supplied", () => {
        const column = { id: "z", type: "time-zone" as const, timeZones: options };
        const utc = { time: "09:00", timeZone: "UTC" };
        expect(isInvalidEdit(column, utc)).toBe(true);
        expect(isInvalidEdit(column, utc, { ...utc })).toBe(false);
        expect(isInvalidEdit(column, { ...utc, timeZone: "Asia/Tokyo" })).toBe(false);
        expect(isInvalidEdit(column, { ...utc, timeZone: "Europe/London" })).toBe(true);
        expect(isInvalidEdit({ ...column, timeZones: [] }, utc)).toBe(true);
        expect(isInvalidEdit({ ...column, timeZones: undefined }, utc)).toBe(false);
        expect(isInvalidEdit(column, null, utc)).toBe(false);
        expect(isInvalidEdit(column, { time: "bad", timeZone: "UTC" })).toBe(true);
    });
});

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

test("radio changes are editable for history but have no draft editor", () => {
    const radio = { type: "radio", editable: true };
    expect(isEditableColumn(radio)).toBe(true);
    expect(usesCellEditor(radio)).toBe(false);
    expect(usesCellEditor({ type: "select", editable: true })).toBe(true);
    expect(usesCellEditor({ type: "select", editable: false })).toBe(false);
});

describe("a save that can fail (tasks.md P89-T1)", () => {
    test("isPendingSave knows a promise, or anything with a then, from a plain return value", () => {
        expect(isPendingSave(Promise.resolve())).toBe(true);
        expect(isPendingSave({ then: () => undefined })).toBe(true);
        for (const value of [undefined, null, 3, "text", {}, { then: 1 }])
            expect(isPendingSave(value)).toBe(false);
    });

    test("saveErrorText shows text meant for the person, and never an Error's message", () => {
        expect(saveErrorText("Taken by another ward", "Not saved")).toBe("Taken by another ward");
        for (const reason of [new Error("Failed to fetch"), undefined, "", "  ", 500])
            expect(saveErrorText(reason, "Not saved")).toBe("Not saved");
        expect(saveErrorText(new Error("Failed to fetch"), undefined)).toBe("");
    });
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

describe("native time inputs may add or omit zero seconds", () => {
    test.each([
        ["09:30", "09:30:00"],
        ["09:30:00", "09:30"],
    ])("retains stored precision for %s", (stored, draft) => {
        const time = { editor: "time" };
        expect(parseEdit(time, {}, { draft }, stored)).toBe(stored);
        const zoned = { type: "time-zone" };
        const original = { timeZone: "UTC", time: stored };
        const edit = { draft, zone: "UTC" };
        expect(parseEdit(zoned, {}, edit, original)).toEqual(original);
        expect(parseEdit(zoned, {}, { ...edit, zone: "Asia/Tokyo" }, original)).toEqual({
            time: stored,
            timeZone: "Asia/Tokyo",
        });
    });
    test("real changes, clearing and custom parsers keep their meaning", () => {
        const time = { editor: "time" };
        const draft = "09:30:01";
        expect(parseEdit(time, {}, { draft }, "09:30")).toBe(draft);
        expect(parseEdit(time, {}, { draft: "" }, "09:30")).toBeNull();
        expect(
            parseEdit({ ...time, parse: (v: string) => v }, {}, { draft: "09:30:00" }, "09:30"),
        ).toBe("09:30:00");
        const zoned = { type: "time-zone" };
        const original = { time: "09:30", timeZone: "UTC" };
        expect(parseEdit(zoned, {}, { draft, zone: "UTC" }, original)).toEqual({
            time: draft,
            timeZone: "UTC",
        });
        expect(parseEdit(zoned, {}, { draft: "" }, original)).toBeNull();
    });
});

describe("custom parsed cell values", () => {
    class Token {
        #id = 1;
        toString() {
            return String(this.#id);
        }
    }
    test.each([
        ["set", new Set(["x"]), new Set(["y"])],
        ["map", new Map([["x", 1]]), new Map([["x", 2]])],
        ["file", new File(["x"], "a"), new File(["x"], "a")],
        ["class", new Token(), new Token()],
        ["custom serialization", { toJSON: () => 1 }, { toJSON: () => 1 }],
    ] as const)("%s values require the same instance at commit", (_, original, replacement) => {
        const edit = beginEdit({}, original);
        expect(edit.matchesOriginal(original)).toBe(true);
        expect(edit.matchesOriginal(replacement)).toBe(false);
        expect(sameValue(original, replacement)).toBe(false);
        expect(sameValue({ part: original }, { part: original })).toBe(true);
        expect(sameValue({ part: original }, { part: replacement })).toBe(false);
    });

    test("does not call consumer serialization hooks", () => {
        const original = {
            toJSON() {
                throw new Error("unexpected serialization");
            },
        };
        expect(sameValue(original, {})).toBe(false);
        expect(beginEdit({}, original).matchesOriginal(original)).toBe(true);
    });

    test("nested bigint fields and dates compare by content even after reordering keys", () => {
        const original = { units: BigInt(1), values: [new Date(10)] };
        const edit = beginEdit({}, original);
        const copy = { values: [new Date(10)], units: BigInt(1) };
        expect(sameValue(original, copy)).toBe(true);
        expect(edit.matchesOriginal(copy)).toBe(true);
        original.units++;
        expect(sameValue(original, copy)).toBe(false);
        expect(edit.matchesOriginal(original)).toBe(false);
        original.units--;
        original.values[0].setTime(11);
        expect(edit.matchesOriginal(original)).toBe(false);
        expect(edit.matchesOriginal(copy)).toBe(true);
        expect(sameValue(new Date(10), new Date(10).toISOString())).toBe(false);
        expect(sameValue(new Date(10), {})).toBe(false);
    });

    test("keeps missing keys, sparse arrays, symbols and non-finite values distinct", () => {
        const field = Symbol();
        expect(sameValue({ [field]: 1 }, { [field]: 2 })).toBe(false);
        expect(sameValue({ a: undefined }, {})).toBe(false);
        expect(sameValue({ a: undefined }, { b: undefined })).toBe(false);
        expect(sameValue([undefined], [null])).toBe(false);
        expect(sameValue([NaN], [null])).toBe(false);
        expect(sameValue([NaN], [NaN])).toBe(true);
        expect(sameValue([Infinity], [-Infinity])).toBe(false);
        expect(sameValue(Array(1), [])).toBe(false);
        expect(sameValue(Array(1), [undefined])).toBe(false);
        expect(sameValue([], {})).toBe(false);
        expect(sameValue({}, [])).toBe(false);
        const record = Object.assign(Object.create(null), { [field]: 3 });
        expect(sameValue(record, { [field]: 3 })).toBe(true);
        const original = { record, ["__proto__"]: "data" };
        const edit = beginEdit({}, original);
        expect(edit.matchesOriginal(original)).toBe(true);
        record[field] = 4;
        expect(edit.matchesOriginal(original)).toBe(false);
    });

    test("a cycle cannot hide an in-place change or prevent an unchanged commit", () => {
        const cyclic = () => {
            const value: { self?: unknown; name: string } = { name: "A" };
            value.self = value;
            return value;
        };
        const original = cyclic();
        const edit = beginEdit({}, original);
        const copy = cyclic();
        expect(edit.matchesOriginal(copy)).toBe(true);
        expect(sameValue(original, copy)).toBe(true);
        original.name = "B";
        expect(edit.matchesOriginal(original)).toBe(false);
        expect(sameValue(original, copy)).toBe(false);
        expect(edit.matchesOriginal(copy)).toBe(true);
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
