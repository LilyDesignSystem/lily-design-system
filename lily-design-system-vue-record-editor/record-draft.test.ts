// @vitest-environment jsdom
import { describe, expect, test, vi } from "vitest";
import {
    resolveAttributes,
    fieldMark,
    isRequired,
    checkSections,
    createRecordDraft,
    itemsOf,
    localToday,
    maxCodePoints,
    maxLength,
    maxItemCodePoints,
    notAfterToday,
    required,
    valueOf,
    valueText,
    chosenOptions,
    controlOf,
    isPromise,
    settleOutcome,
    realDate,
    unreadInput,
    clearUnread,
    isInputKind,
    toValues,
    toRecord,
    type RecordField,
    type RecordValidator,
} from "./record-draft.js";
import type { RecordDraft } from "./record-draft.js";

type Key =
    | "title"
    | "statusLabel"
    | "vision"
    | "shortName"
    | "family"
    | "organisations"
    | "tags"
    | "lastUpdated";

const fields: RecordField<Key>[] = [
    { key: "shortName", kind: "fixed", label: "Short name" },
    {
        key: "title",
        kind: "text",
        label: "Title",
        validate: [required("Enter a title"), maxCodePoints(10, "Too long")],
    },
    { key: "statusLabel", kind: "text", label: "Status" },
    { key: "vision", kind: "paragraph", label: "Vision" },
    { key: "family", kind: "choice", label: "Family", options: [{ value: "f1", label: "One" }] },
    { key: "organisations", kind: "set", label: "Organisations" },
    { key: "tags", kind: "list", label: "Tags" },
    {
        key: "lastUpdated",
        kind: "date",
        label: "Last updated",
        badInputMessage: "Enter a real date",
    },
];

const opening = {
    shortName: "eprs",
    title: "Records",
    statusLabel: "Beta",
    vision: "Saved vision",
    family: "f1",
    organisations: "a\nb",
    tags: "x\ny",
    lastUpdated: "2026-01-01",
};

describe("createRecordDraft", () => {
    // The spec's example: a lead clears the status; a refresh delivers another lead's revised vision; Done returns
    // only the clear, and the base for conflict review is still the opening value.
    test("a deliberate clear is the whole patch, and a refresh does not enter the draft", () => {
        const draft = createRecordDraft(fields, opening);
        draft.change("statusLabel", "");
        const refreshed = { ...opening, vision: "Another lead's vision" };
        expect(draft.draft.vision).toBe("Saved vision");
        expect(refreshed.vision).not.toBe(draft.draft.vision);
        expect(draft.confirm()).toEqual({
            kind: "done",
            patch: { statusLabel: "" },
            base: { statusLabel: "Beta" },
        });
    });

    test("an unchanged edit has an empty patch; trimming and set order do not count as changes", () => {
        const draft = createRecordDraft(fields, opening);
        draft.change("title", "  Records ");
        draft.change("organisations", "b\na");
        expect(draft.changed).toEqual([]);
        expect(draft.confirm()).toEqual({ kind: "done", patch: {}, base: {} });
    });

    test("list order counts; the trimmed value is returned", () => {
        const draft = createRecordDraft(fields, opening);
        draft.change("tags", "y\nx");
        draft.change("title", " Notes ");
        expect(draft.confirm()).toMatchObject({
            kind: "done",
            patch: { title: "Notes", tags: "y\nx" },
        });
    });

    test("a fixed field never changes and never enters the patch", () => {
        const draft = createRecordDraft(fields, opening);
        draft.change("shortName", "other");
        expect(draft.draft.shortName).toBe("eprs");
        expect(draft.confirm()).toEqual({ kind: "done", patch: {}, base: {} });
    });

    test("a fixed field is never validated: the person cannot correct it", () => {
        const draft = createRecordDraft<"id" | "t">(
            [
                { key: "id", kind: "fixed", label: "ID", validate: () => "never shown" },
                { key: "t", kind: "text", label: "T" },
            ],
            { id: "legacy", t: "a" },
        );
        expect(draft.confirm()).toEqual({ kind: "done", patch: {}, base: {} });
    });

    test("validates in field order and reports the first invalid field", () => {
        const draft = createRecordDraft(fields, opening);
        draft.change("title", "   ");
        const result = draft.confirm({ badInput: ["lastUpdated"] });
        expect(result).toEqual({
            kind: "invalid",
            first: "title",
            errors: { title: "Enter a title", lastUpdated: "Enter a real date" },
        });
        expect(draft.errors.title).toBe("Enter a title");
    });

    test("an untouched legacy value over its limit does not block an unrelated edit", () => {
        const draft = createRecordDraft(fields, { ...opening, title: "A very long legacy title" });
        draft.change("statusLabel", "Live");
        expect(draft.confirm()).toMatchObject({ kind: "done", patch: { statusLabel: "Live" } });
        draft.change("title", "A very long legacy title!");
        expect(draft.confirm()).toMatchObject({
            kind: "invalid",
            first: "title",
            errors: { title: "Too long" },
        });
    });

    test("code points, not UTF-16 units: an emoji is one", () => {
        const check = maxCodePoints<"t">(2, "Too long");
        const context = {
            key: "t" as const,
            changed: true,
            opened: "",
            baseline: "",
            draft: { t: "" },
        };
        expect(check("🌷🌷", context)).toBeUndefined();
        expect(check("🌷🌷🌷", context)).toBe("Too long");
    });

    test("each new item has a limit; an old long item is allowed", () => {
        const check = maxItemCodePoints<"t">(3, "Tag too long");
        const context = {
            key: "t" as const,
            changed: true,
            opened: "legacy",
            baseline: "legacy",
            draft: { t: "" },
        };
        expect(check("legacy\nabc", context)).toBeUndefined();
        expect(check("legacy\nabcd", context)).toBe("Tag too long");
    });

    test("notAfterToday asks for today at each confirmation, so midnight counts", () => {
        let today = "2026-12-14";
        const draft = createRecordDraft<"d">(
            [
                {
                    key: "d",
                    kind: "date",
                    label: "Date",
                    validate: notAfterToday(() => today, "Not in the future"),
                },
            ],
            { d: "2026-12-01" },
        );
        draft.change("d", "2026-12-15");
        expect(draft.confirm().kind).toBe("invalid");
        today = "2026-12-15";
        expect(draft.confirm()).toEqual({
            kind: "done",
            patch: { d: "2026-12-15" },
            base: { d: "2026-12-01" },
        });
    });

    test("a field with bad input and no message is a defect, not a silent pass", () => {
        const draft = createRecordDraft<"d">([{ key: "d", kind: "date", label: "Date" }], {});
        expect(() => draft.confirm({ badInput: ["d"] })).toThrow(/badInputMessage/);
    });

    test("cancel restores the opening values and clears errors", () => {
        const draft = createRecordDraft(fields, opening);
        draft.change("title", "");
        draft.confirm();
        expect(draft.cancel()).toEqual({ kind: "cancel" });
        expect(draft.draft.title).toBe("Records");
        expect(draft.errors).toEqual({});
    });

    test("reset starts again from new values, as Add and start another does", () => {
        const draft = createRecordDraft(fields, opening);
        draft.change("title", "First");
        draft.reset({ title: "" });
        expect(draft.opened.title).toBe("");
        expect(draft.draft.vision).toBe("");
        expect(draft.changed).toEqual([]);
    });

    test("subscribers hear every change, a no-op change is silent, and unsubscribing stops it", () => {
        const draft = createRecordDraft(fields, opening);
        const listener = vi.fn();
        const stop = draft.subscribe(listener);
        draft.change("title", "Records");
        expect(listener).not.toHaveBeenCalled();
        draft.change("title", "New");
        expect(listener).toHaveBeenCalledTimes(1);
        const before = draft.snapshot();
        stop();
        draft.change("title", "Newer");
        expect(listener).toHaveBeenCalledTimes(1);
        expect(draft.snapshot()).not.toBe(before);
    });

    test("a duplicate key is refused", () => {
        expect(() =>
            createRecordDraft<"a">(
                [
                    { key: "a", kind: "text", label: "A" },
                    { key: "a", kind: "text", label: "B" },
                ],
                {},
            ),
        ).toThrow(/duplicate/);
    });

    test("helpers", () => {
        expect(itemsOf(" a \n\n b")).toEqual(["a", "b"]);
        expect(valueOf(["a", "b"])).toBe("a\nb");
        expect(localToday(new Date(2026, 0, 5))).toBe("2026-01-05");
    });
});

describe("baseline, item parsing and refused writes (P85-T2)", () => {
    type New = "title" | "tags";
    const newFields: RecordField<New>[] = [
        { key: "title", kind: "text", label: "Title", validate: maxCodePoints(5, "Too long") },
        { key: "tags", kind: "list", label: "Tags" },
    ];

    test("a new record's prefilled default is validated and sent; Cancel returns to the default", () => {
        const draft = createRecordDraft(newFields, { title: "Untitled" }, { baseline: {} });
        expect(draft.baseline).toEqual({ title: "", tags: "" });
        expect(draft.changed).toEqual(["title"]);
        expect(draft.confirm()).toEqual({
            kind: "invalid",
            first: "title",
            errors: { title: "Too long" },
        });
        draft.change("title", "New");
        expect(draft.confirm()).toEqual({
            kind: "done",
            patch: { title: "New" },
            base: { title: "" },
        });
        draft.change("title", "Other");
        draft.cancel();
        expect(draft.draft.title).toBe("Untitled");
    });

    test("an existing record keeps its legacy exemption: the baseline defaults to the opening values", () => {
        const draft = createRecordDraft(newFields, { title: "Far too long" });
        expect(draft.baseline).toEqual(draft.opened);
        draft.change("tags", "a");
        expect(draft.confirm()).toEqual({ kind: "done", patch: { tags: "a" }, base: { tags: "" } });
    });

    test("reset takes a baseline too, as Add and start another needs", () => {
        const draft = createRecordDraft(newFields, { title: "Untitled" }, { baseline: {} });
        draft.reset({ title: "Untitled" }, { baseline: {} });
        expect(draft.changed).toEqual(["title"]);
        draft.reset({ title: "Saved" });
        expect(draft.changed).toEqual([]);
    });

    test("maxItemCodePoints parses items with the caller's parser, and exempts only items in the baseline", () => {
        const commas = (value: string) =>
            value
                .split(",")
                .map((item) => item.trim())
                .filter(Boolean);
        const validate = maxItemCodePoints<"tags">(4, "Too long", { parse: commas });
        const context = (baseline: string) => ({
            key: "tags" as const,
            changed: true,
            opened: baseline,
            baseline,
            draft: { tags: "" },
        });
        expect(validate("abc, defgh", context(""))).toBe("Too long");
        expect(validate("abc, defgh", context("defgh"))).toBeUndefined();
        // With the default line parser, "abc, defgh" is one long item.
        expect(maxItemCodePoints<"tags">(4, "Too long")("abc, defgh", context("defgh"))).toBe(
            "Too long",
        );
    });

    test("reject shows a refused write's errors in field order and keeps the draft for a retry", () => {
        const draft: RecordDraft<Key> = createRecordDraft(fields, opening);
        draft.change("title", "Mine");
        draft.change("vision", "Typed");
        const heard = vi.fn();
        draft.subscribe(heard);
        expect(draft.reject({ vision: "Refused", title: "Taken" })).toBe("title");
        expect(heard).toHaveBeenCalled();
        expect(draft.errors).toEqual({ title: "Taken", vision: "Refused" });
        expect(Object.keys(draft.errors)).toEqual(["title", "vision"]);
        expect(draft.draft.title).toBe("Mine");
        expect(draft.draft.vision).toBe("Typed");
        expect(draft.reject({})).toBeUndefined();
        expect(draft.errors).toEqual({});
    });

    test("reject refuses a key that is not a field", () => {
        const draft = createRecordDraft(fields, opening);
        expect(() => draft.reject({ nope: "x" } as never)).toThrow(/not a field/);
    });
});

describe("accepting part of a saved draft (P85-T14)", () => {
    type A = "name" | "assignments";
    const aFields: RecordField<A>[] = [
        { key: "name", kind: "text", label: "Name" },
        { key: "assignments", kind: "set", label: "Assignments" },
    ];

    test("a retry after one addition saved and one removal failed sends only the removal", () => {
        const draft = createRecordDraft(aFields, { name: "Team", assignments: "a\nb" });
        draft.change("assignments", "b\nc"); // add c, remove a
        // The caller saved each entry: adding c succeeded, removing a failed.
        draft.accept({ assignments: "a\nb\nc" });
        expect(draft.changed).toEqual(["assignments"]);
        expect(draft.confirm()).toEqual({
            kind: "done",
            patch: { assignments: "b\nc" },
            base: { assignments: "a\nb\nc" },
        });
    });

    test("an accepted field is no longer changed, Cancel keeps what was saved, and its error goes", () => {
        const draft = createRecordDraft(aFields, { name: "Team", assignments: "a" });
        draft.change("name", "Renamed");
        draft.change("assignments", "a\nb");
        draft.reject({ name: "Refused", assignments: "Refused too" });
        draft.accept({ name: "Renamed" });
        expect(draft.errors).toEqual({ assignments: "Refused too" });
        expect(draft.changed).toEqual(["assignments"]);
        draft.cancel();
        expect(draft.draft).toEqual({ name: "Renamed", assignments: "a" });
    });

    test("accept refuses a key that is not a field", () => {
        const draft = createRecordDraft(aFields, {});
        expect(() => draft.accept({ nope: "x" } as never)).toThrow(/not a field/);
    });
});

describe("own labels, attributes read at focus and a field's own equality (P85-T3)", () => {
    test("ownLabel is for custom and list fields; any other kind throws", () => {
        expect(() =>
            createRecordDraft<"c" | "l">(
                [
                    { key: "c", kind: "custom", label: "C", ownLabel: true },
                    { key: "l", kind: "list", label: "L", ownLabel: true },
                ],
                {},
            ),
        ).not.toThrow();
        expect(() =>
            createRecordDraft<"d">([{ key: "d", kind: "date", label: "D", ownLabel: true }], {}),
        ).toThrow(/field "d" is date; only custom and list fields/);
    });

    test("resolveAttributes reads functions now and passes other values through", () => {
        let today = "2026-12-14";
        const attributes = { max: () => today, rows: 3, required: true, autocomplete: "off" };
        expect(resolveAttributes(attributes)).toEqual({
            max: "2026-12-14",
            rows: 3,
            required: true,
            autocomplete: "off",
        });
        today = "2026-12-15";
        expect(resolveAttributes(attributes).max).toBe("2026-12-15");
        expect(resolveAttributes(undefined)).toEqual({});
    });

    test("a field's own equals decides whether it changed", () => {
        const draft = createRecordDraft<"outline">(
            [
                {
                    key: "outline",
                    kind: "custom",
                    label: "Outline",
                    equals: (a, b) => a.trim() === b.trim(),
                },
            ],
            { outline: "a" },
        );
        draft.change("outline", "a  ");
        expect(draft.changed).toEqual([]);
        draft.change("outline", "b");
        expect(draft.changed).toEqual(["outline"]);
    });
});

describe("maxLength (the Roadmaps audit, 2026-12-16)", () => {
    const ctx = (changed: boolean) => ({ changed }) as never;
    test("counts grapheme clusters, as measureText and a CharacterCounter do", () => {
        const check = maxLength<"t">(2, "Too long");
        const thumbs = String.fromCodePoint(0x1f44d, 0x1f3fd);
        expect(check(thumbs + thumbs, ctx(true))).toBeUndefined();
        expect(check(thumbs + thumbs + "a", ctx(true))).toBe("Too long");
        expect(maxCodePoints<"t">(2, "Too long")(thumbs + thumbs, ctx(true))).toBe("Too long");
    });
    test("an unchanged value is not checked, and options pass through", () => {
        expect(maxLength<"t">(1, "Too long")("abc", ctx(false))).toBeUndefined();
        expect(maxLength<"t">(3, "Too long", { trim: true })("  abc  ", ctx(true))).toBeUndefined();
    });
    test("a bad limit throws at once", () => {
        expect(() => maxLength<"t">(-1, "Too long")).toThrow(RangeError);
    });
});

describe("characterCount (P86-T6)", () => {
    test("a text or paragraph field may count; another kind throws", () => {
        expect(() =>
            createRecordDraft(
                [
                    { key: "a", kind: "text", label: "A", characterCount: { max: 3 } },
                    {
                        key: "b",
                        kind: "paragraph",
                        label: "B",
                        characterCount: { max: 0, unit: "utf16" },
                    },
                ],
                {},
            ),
        ).not.toThrow();
        expect(() =>
            createRecordDraft(
                [{ key: "c", kind: "choice", label: "C", options: [], characterCount: { max: 3 } }],
                {},
            ),
        ).toThrow('field "c" is choice; only text and paragraph fields count characters');
    });

    test("a bad max throws when the draft is made", () => {
        expect(() =>
            createRecordDraft(
                [{ key: "a", kind: "text", label: "A", characterCount: { max: -1 } }],
                {},
            ),
        ).toThrow(RangeError);
    });
});

describe("visibleWhen (tasks.md P86-T6)", () => {
    type Key = "takes" | "medicine" | "dose" | "notes";
    const conditional: RecordField<Key>[] = [
        { key: "takes", kind: "choice", label: "Do you take any medicines?" },
        {
            key: "medicine",
            kind: "text",
            label: "Which medicine?",
            visibleWhen: (draft) => draft.takes === "yes",
            validate: required("Enter the medicine"),
            badInputMessage: "Check the medicine",
        },
        {
            key: "dose",
            kind: "text",
            label: "Which dose?",
            visibleWhen: (draft) => draft.medicine !== "",
            validate: required("Enter the dose"),
        },
        { key: "notes", kind: "paragraph", label: "Notes" },
    ];

    test("a hidden field is not validated, not patched and not counted as changed", () => {
        const draft = createRecordDraft(conditional, { takes: "no" });
        expect(draft.hidden).toEqual(["medicine", "dose"]);
        draft.change("notes", "Seen today");
        expect(draft.confirm()).toEqual({
            kind: "done",
            patch: { notes: "Seen today" },
            base: { notes: "" },
        });
    });

    test("hiding keeps the draft and showing restores it; what was saved is left alone", () => {
        const draft = createRecordDraft(conditional, {
            takes: "yes",
            medicine: "Aspirin",
            dose: "75 mg",
        });
        draft.change("medicine", "Ibuprofen");
        draft.change("takes", "no");
        expect(draft.changed).toEqual(["takes"]);
        expect(draft.confirm()).toEqual({
            kind: "done",
            patch: { takes: "no" },
            base: { takes: "yes" },
        });
        draft.change("takes", "yes");
        expect(draft.hidden).toEqual([]);
        expect(draft.draft.medicine).toBe("Ibuprofen");
        expect(draft.changed).toEqual(["medicine"]);
    });

    test("a rule sees a hidden answer as blank, so a follow-up's own follow-up goes with it", () => {
        const draft = createRecordDraft(conditional, {});
        draft.change("takes", "yes");
        draft.change("medicine", "Aspirin");
        expect(draft.hidden).toEqual([]);
        draft.change("takes", "no");
        expect(draft.hidden).toEqual(["medicine", "dose"]);
        expect(draft.confirm()).toMatchObject({ kind: "done", patch: { takes: "no" } });
    });

    test("a validator sees a hidden answer as blank too", () => {
        const seen: string[] = [];
        const draft = createRecordDraft<"a" | "b" | "c">(
            [
                { key: "a", kind: "text", label: "A" },
                { key: "b", kind: "text", label: "B", visibleWhen: ({ a }) => a === "yes" },
                {
                    key: "c",
                    kind: "text",
                    label: "C",
                    validate: (_value, context) => {
                        seen.push(context.draft.b);
                        return undefined;
                    },
                },
            ],
            { a: "no", b: "stale" },
        );
        draft.confirm();
        draft.change("a", "yes");
        draft.confirm();
        expect(seen).toEqual(["", "stale"]);
    });

    test("hiding a field drops its error, and bad input in a hidden control is ignored", () => {
        const draft = createRecordDraft(conditional, { takes: "yes" });
        expect(draft.confirm()).toMatchObject({ kind: "invalid", first: "medicine" });
        draft.change("takes", "no");
        expect(draft.errors).toEqual({});
        expect(draft.confirm({ badInput: ["medicine"] })).toMatchObject({ kind: "done" });
        draft.change("takes", "yes");
        expect(draft.errors).toEqual({});
    });

    test("reject on a hidden field throws: its error could not be seen", () => {
        const draft = createRecordDraft(conditional, { takes: "no" });
        expect(() => draft.reject({ medicine: "Unknown medicine" })).toThrow(/"medicine".*hidden/);
        expect(draft.errors).toEqual({});
    });

    test("spaces round an answer do not change what shows", () => {
        const draft = createRecordDraft<"a" | "b">(
            [
                { key: "a", kind: "text", label: "A" },
                { key: "b", kind: "text", label: "B", visibleWhen: ({ a }) => a !== "" },
            ],
            {},
        );
        draft.change("a", "  ");
        expect(draft.hidden).toEqual(["b"]);
    });
});

describe("readOnly on one field (tasks.md P86-T6)", () => {
    const some: RecordField<"id" | "seen" | "notes">[] = [
        {
            key: "id",
            kind: "text",
            label: "Identifier",
            readOnly: true,
            validate: required("Enter an identifier"),
        },
        { key: "seen", kind: "date", label: "Last seen", readOnly: true },
        { key: "notes", kind: "paragraph", label: "Notes" },
    ];

    test("is not validated, not patched, not changed, and ignores change and bad input", () => {
        // A new record measures its patch from nothing, so a read-only default would otherwise be a change.
        const draft = createRecordDraft(some, { seen: "2026-12-01" }, { baseline: {} });
        draft.change("id", "x");
        expect(draft.draft.id).toBe("");
        expect(draft.changed).toEqual([]);
        draft.change("notes", "Seen");
        expect(draft.confirm({ badInput: ["seen"] })).toEqual({
            kind: "done",
            patch: { notes: "Seen" },
            base: { notes: "" },
        });
    });

    test("reject on a read-only field throws: the person could not fix it", () => {
        const draft = createRecordDraft(some, {});
        expect(() => draft.reject({ id: "Taken" })).toThrow(/"id".*read-only/);
        expect(draft.errors).toEqual({});
    });

    test("other fields' rules and validators still see its value", () => {
        const draft = createRecordDraft<"a" | "b">(
            [
                { key: "a", kind: "text", label: "A", readOnly: true },
                { key: "b", kind: "text", label: "B", visibleWhen: ({ a }) => a === "yes" },
            ],
            { a: "yes" },
        );
        expect(draft.hidden).toEqual([]);
    });
});

describe("record validators (tasks.md P86-T6)", () => {
    type Key = "start" | "end" | "why" | "id";
    const some: RecordField<Key>[] = [
        { key: "id", kind: "fixed", label: "Identifier" },
        { key: "start", kind: "date", label: "Start", validate: required("Enter a start date") },
        { key: "end", kind: "date", label: "End", visibleWhen: ({ why }) => why !== "ongoing" },
        { key: "why", kind: "text", label: "Reason" },
    ];
    const endAfterStart: RecordValidator<Key> = ({ start, end }) =>
        start && end && end < start ? { end: "The end must be after the start" } : undefined;

    test("a check across fields puts its message on the field it names", () => {
        const draft = createRecordDraft(
            some,
            { start: "2026-12-10", end: "2026-12-01" },
            { validate: endAfterStart },
        );
        expect(draft.confirm()).toEqual({
            kind: "invalid",
            first: "end",
            errors: { end: "The end must be after the start" },
        });
        expect(draft.errors).toEqual({ end: "The end must be after the start" });
        draft.change("end", "2026-12-12");
        expect(draft.confirm()).toMatchObject({ kind: "done", patch: { end: "2026-12-12" } });
    });

    test("a field's own message wins, the first validator's message wins, and first is in field order", () => {
        const draft = createRecordDraft(
            some,
            {},
            {
                validate: [
                    () => ({ why: "Say why", start: "Not this one" }),
                    () => ({ why: "Nor this one", end: "Enter an end" }),
                ],
            },
        );
        expect(draft.confirm()).toEqual({
            kind: "invalid",
            first: "start",
            errors: { start: "Enter a start date", end: "Enter an end", why: "Say why" },
        });
    });

    test("it sees what the field validators see, and which fields changed", () => {
        const validate = vi.fn((): undefined => undefined);
        const draft = createRecordDraft(
            some,
            { start: "2026-12-10", end: "2026-12-01" },
            { validate },
        );
        draft.change("why", " ongoing ");
        draft.confirm();
        expect(validate).toHaveBeenCalledWith(
            { id: "", start: "2026-12-10", end: "", why: "ongoing" },
            {
                changed: ["why"],
                opened: { id: "", start: "2026-12-10", end: "2026-12-01", why: "" },
                baseline: { id: "", start: "2026-12-10", end: "2026-12-01", why: "" },
            },
        );
    });

    test.each([
        ["not a field", { nope: "x" }, {}],
        ["hidden", { end: "x" }, { why: "ongoing" }],
        ["fixed", { id: "x" }, {}],
        ["read-only", { why: "x" }, {}],
    ])("a message on a field that is %s throws: nobody could fix it", (what, errors, values) => {
        const draft = createRecordDraft(
            some.map((field) =>
                what === "read-only" && field.key === "why" ? { ...field, readOnly: true } : field,
            ),
            { start: "2026-12-10", ...values },
            { validate: () => errors as Partial<Record<Key, string>> },
        );
        expect(() => draft.confirm()).toThrow(new RegExp(what));
        expect(draft.errors).toEqual({});
    });

    test("a key with no message is no error, and reset keeps the validators", () => {
        const draft = createRecordDraft(
            some,
            { start: "2026-12-10" },
            { validate: [() => ({ end: undefined }), endAfterStart] },
        );
        expect(draft.confirm()).toMatchObject({ kind: "done" });
        draft.reset({ start: "2026-12-10", end: "2026-12-01" });
        expect(draft.confirm()).toMatchObject({ kind: "invalid", first: "end" });
    });
});

describe("a read-only field's value (tasks.md P86-T6)", () => {
    const options = [
        { value: "a", label: "Open" },
        { value: "b", label: "Closed" },
    ];

    test("valueText is a choice's label, a retired value's unlistedLabel, else the value", () => {
        const choice: RecordField<"s"> = { key: "s", kind: "choice", label: "Status", options };
        expect(valueText(choice, "b")).toBe("Closed");
        expect(valueText(choice, "")).toBe("");
        expect(valueText(choice, "z")).toBe("z");
        expect(valueText({ ...choice, unlistedLabel: (value) => `${value} (retired)` }, "z")).toBe(
            "z (retired)",
        );
        expect(valueText({ ...choice, options: undefined }, "a")).toBe("a");
        expect(valueText({ key: "s", kind: "text", label: "Status" }, "b")).toBe("b");
    });

    test("chosenOptions are in the options' order", () => {
        const set: RecordField<"s"> = { key: "s", kind: "set", label: "Tags", options };
        expect(chosenOptions(set, valueOf(["b", "a"]))).toEqual(options);
        expect(chosenOptions(set, "b")).toEqual([options[1]]);
        expect(chosenOptions({ ...set, options: undefined }, "a")).toEqual([]);
    });
});

describe("an error of the form as a whole (tasks.md P86-T6)", () => {
    const pair: RecordField<"tel" | "email">[] = [
        { key: "tel", kind: "text", label: "Telephone" },
        {
            key: "email",
            kind: "text",
            label: "Email",
            validate: (value) => (value === "x" ? "Enter an email" : undefined),
        },
    ];
    const oneOf: RecordValidator<"tel" | "email"> = ({ tel, email }) =>
        tel === "" && email === "" ? "Enter a telephone number or an email" : undefined;

    test("a record validator's string is about the form: invalid, with no first field and no patch", () => {
        const draft = createRecordDraft(pair, {}, { validate: oneOf });
        expect(draft.formErrors).toEqual([]);
        const result = draft.confirm();
        expect(result).toEqual({
            kind: "invalid",
            errors: {},
            formErrors: ["Enter a telephone number or an email"],
        });
        expect(draft.formErrors).toEqual(["Enter a telephone number or an email"]);
        expect(draft.snapshot().formErrors).toBe(draft.formErrors);
        draft.change("tel", "029");
        expect(draft.confirm()).toMatchObject({ kind: "done", patch: { tel: "029" } });
        expect(draft.formErrors).toEqual([]);
    });

    test("it comes with the fields' errors, in the validators' order", () => {
        const draft = createRecordDraft(
            pair,
            { email: "x" },
            { validate: [() => "One", () => ({ tel: "Enter a telephone number" }), () => "Two"] },
        );
        expect(draft.confirm()).toEqual({
            kind: "invalid",
            first: "tel",
            errors: { tel: "Enter a telephone number", email: "Enter an email" },
            formErrors: ["One", "Two"],
        });
    });

    test("reject takes it too; cancel, reset and accept clear it, change does not", () => {
        const draft = createRecordDraft(pair, { tel: "1" });
        const refuse = () => draft.reject({}, "Somebody else has changed this record");
        expect(refuse()).toBeUndefined();
        draft.change("tel", "2");
        expect(draft.formErrors).toEqual(["Somebody else has changed this record"]);
        draft.cancel();
        expect(draft.formErrors).toEqual([]);
        refuse();
        draft.reset({});
        expect(draft.formErrors).toEqual([]);
        refuse();
        draft.accept({ tel: "3" });
        expect(draft.formErrors).toEqual([]);
        expect(draft.reject({ email: "Taken" }, ["A", "B"])).toBe("email");
        expect(draft.formErrors).toEqual(["A", "B"]);
        draft.reject({ email: "Taken" });
        expect(draft.formErrors).toEqual([]);
    });
});

describe("a field made of several controls, such as a date in three parts (tasks.md P86-T6)", () => {
    const pair: RecordField<"born" | "seen" | "notes">[] = [
        {
            key: "born",
            kind: "custom",
            label: "Date of birth",
            badInputMessage: "Enter a whole date",
        },
        { key: "seen", kind: "date", label: "Last seen", badInputMessage: "Enter a real date" },
        { key: "notes", kind: "custom", label: "Notes" },
    ];
    const idOf = (key: string) => `:r1:-${key}`;
    const page = (born = "", notes = "") => {
        const root = document.createElement("form");
        root.innerHTML = `
            <div data-key="born"><fieldset><input type="hidden" value="x"><input disabled value="x">
                <input type="checkbox" value="on"><input id="day" value="${born}"><input id="year"></fieldset></div>
            <div data-key="seen"><input type="date" id=":r1:-seen"></div>
            <div data-key="notes"><textarea>${notes}</textarea></div>`;
        return root;
    };

    test("controlOf is the control with the field's id, else the first that can take focus", () => {
        const root = page();
        expect(controlOf(root, "seen", idOf("seen"))?.id).toBe(":r1:-seen");
        expect(controlOf(root, "born", idOf("born"))?.getAttribute("type")).toBe("checkbox");
        expect(controlOf(root, "notes", idOf("notes"))?.tagName).toBe("TEXTAREA");
        expect(controlOf(root, "gone", idOf("gone"))).toBeNull();
        expect(controlOf(undefined, "born", idOf("born"))).toBeNull();
    });

    test("text in a custom field whose value is blank is unread, when it has a message for it", () => {
        const draft = createRecordDraft(pair, {});
        expect(unreadInput(page(), draft, idOf)).toEqual([]);
        expect(unreadInput(page("31", "typed"), draft, idOf)).toEqual(["born"]);
        expect(unreadInput(page("31"), draft, idOf, ["notes"])).toEqual([]);
        expect(unreadInput(undefined, draft, idOf)).toEqual([]);
        const root = page();
        Object.defineProperty(root.querySelector("[type=date]"), "validity", {
            value: { badInput: true },
        });
        expect(unreadInput(root, draft, idOf)).toEqual(["seen"]);
        draft.change("born", "1970-01-31");
        expect(unreadInput(page("31"), draft, idOf)).toEqual([]);
    });

    test("a read-only field has nothing to read", () => {
        const draft = createRecordDraft(
            pair.map((field) => ({ ...field, readOnly: true })),
            {},
        );
        expect(unreadInput(page("31"), draft, idOf)).toEqual([]);
    });

    test("realDate takes a whole or partial date that is in the calendar", () => {
        const check = (value: string) =>
            realDate("Enter a real date")(value, {
                key: "born",
                changed: true,
                opened: "",
                baseline: "",
                draft: {},
            });
        for (const good of [
            "",
            "2024-02-29",
            "2000-02-29",
            "1969-12-31",
            "2026-04-30",
            "2026-12",
            "1926",
        ])
            expect(check(good), good).toBeUndefined();
        for (const bad of [
            "2026-02-29",
            "1900-02-29",
            "2026-04-31",
            "2026-13-01",
            "2026-00",
            "2026-01-00",
            "0026-01-01",
            "31/01/2026",
            "2026-1-1",
        ])
            expect(check(bad), bad).toBe("Enter a real date");
    });
});

describe("where a draft starts over", () => {
    test("cancel, reset and a new draft each have a start of their own; a change, confirm, reject and accept keep it", () => {
        const field: RecordField<"born"> = { key: "born", kind: "custom", label: "Born" };
        const draft = createRecordDraft([field], {});
        const starts = [draft.snapshot().start];
        draft.change("born", "x");
        draft.confirm();
        draft.reject({ born: "No" });
        draft.accept({ born: "x" });
        expect(draft.snapshot().start).toBe(starts[0]);
        draft.cancel();
        starts.push(draft.snapshot().start);
        draft.reset({});
        starts.push(draft.snapshot().start, createRecordDraft([field], {}).snapshot().start);
        expect(new Set(starts).size).toBe(4);
    });
});

describe("what became of a confirmation (tasks.md P86-T6)", () => {
    const make = () => {
        const draft = createRecordDraft<"title" | "lead">(
            [
                { key: "title", kind: "text", label: "Title" },
                { key: "lead", kind: "text", label: "Lead" },
            ],
            {},
        );
        draft.change("title", "One");
        draft.change("lead", "Sam");
        return draft;
    };

    test("a promise is known by its then", () => {
        expect(isPromise(Promise.resolve())).toBe(true);
        expect(isPromise({ then: () => {} } as unknown)).toBe(true);
        for (const other of [undefined, null, 3, {}])
            expect(isPromise(other as unknown)).toBe(false);
    });

    test("saved values are accepted, refusals rejected, and the first refused field is returned", () => {
        const draft = make();
        expect(settleOutcome(draft, { saved: { title: "One" } })).toBeUndefined();
        expect(draft.changed).toEqual(["lead"]);
        expect(settleOutcome(draft, { errors: { lead: "No" } })).toEqual({ first: "lead" });
        expect(draft.errors).toEqual({ lead: "No" });
        expect(settleOutcome(draft, { formErrors: "Not saved" })).toEqual({ first: undefined });
        expect(draft.formErrors).toEqual(["Not saved"]);
    });

    test("anything else assumes nothing", () => {
        const draft = make();
        for (const other of [undefined, null, 3, {}])
            expect(settleOutcome(draft, other as never)).toBeUndefined();
        expect(draft.changed).toEqual(["title", "lead"]);
    });
});

describe("relabel: the same fields in another language (tasks.md P86-T6)", () => {
    type Key = "title" | "born" | "end";
    const words = {
        en: {
            title: "Title",
            born: "Born",
            end: "End",
            need: "Enter a title",
            bad: "Enter a date",
            late: "Too early",
            form: "Nothing given",
        },
        cy: {
            title: "Teitl",
            born: "Ganwyd",
            end: "Diwedd",
            need: "Rhowch deitl",
            bad: "Rhowch ddyddiad",
            late: "Rhy gynnar",
            form: "Dim byd",
        },
    };
    const inLanguage = (lang: "en" | "cy") => {
        const w = words[lang];
        const fields: RecordField<Key>[] = [
            { key: "title", kind: "text", label: w.title, validate: required(w.need) },
            { key: "born", kind: "date", label: w.born, badInputMessage: w.bad },
            { key: "end", kind: "text", label: w.end },
        ];
        const validate: RecordValidator<Key>[] = [
            (draft) => (draft.end === "early" ? { end: w.late } : undefined),
            (draft) => (draft.title === "" ? w.form : undefined),
        ];
        return { fields, options: { validate } };
    };
    const open = () => {
        const { fields, options } = inLanguage("en");
        return createRecordDraft(fields, { title: "One" }, options);
    };
    const toWelsh = (draft: ReturnType<typeof open>) => {
        const { fields, options } = inLanguage("cy");
        draft.relabel(fields, options);
    };

    test("the labels change, what was typed stays, and the editor is told", () => {
        const draft = open();
        draft.change("end", "now");
        const { start } = draft.snapshot();
        const heard = vi.fn();
        draft.subscribe(heard);
        toWelsh(draft);
        expect(draft.fields.map((field) => field.label)).toEqual(["Teitl", "Ganwyd", "Diwedd"]);
        expect(draft.draft).toEqual({ title: "One", born: "", end: "now" });
        expect(draft.changed).toEqual(["end"]);
        expect(draft.errors).toEqual({});
        expect(draft.snapshot().start).toBe(start);
        expect(heard).toHaveBeenCalledOnce();
    });

    test("each error of the last confirm is put in the new words, from the answers it was about", () => {
        const draft = open();
        draft.change("title", "");
        draft.change("end", "early");
        draft.confirm({ badInput: ["born"] });
        draft.change("title", "Two");
        toWelsh(draft);
        expect(draft.errors).toEqual({
            title: "Rhowch deitl",
            born: "Rhowch ddyddiad",
            end: "Rhy gynnar",
        });
        expect(draft.formErrors).toEqual(["Dim byd"]);
        expect(draft.confirm()).toMatchObject({ errors: { end: "Rhy gynnar" } });
    });

    test("a saved field's error does not come back, and a check that now passes keeps its old words", () => {
        const draft = open();
        draft.change("title", "");
        draft.change("end", "early");
        draft.confirm();
        draft.accept({ title: "" });
        const { fields } = inLanguage("cy");
        draft.relabel(fields);
        expect(draft.errors).toEqual({ end: "Too early" });
        expect(draft.formErrors).toEqual([]);
    });

    test("an error of the form as a whole stays when the new rules do not give it", () => {
        const draft = open();
        draft.change("title", "");
        draft.confirm();
        draft.relabel(inLanguage("cy").fields);
        expect(draft.formErrors).toEqual(["Nothing given"]);
    });

    test("the words given to reject are the caller's", () => {
        const draft = open();
        draft.change("title", "");
        draft.confirm();
        draft.reject({ title: "Already used" }, "Not saved");
        toWelsh(draft);
        expect(draft.errors).toEqual({ title: "Already used" });
        expect(draft.formErrors).toEqual(["Not saved"]);
    });

    test("other fields, another order or another kind are a defect, and change nothing", () => {
        const draft = open();
        const { fields } = inLanguage("cy");
        for (const wrong of [
            fields.slice(1),
            [...fields].reverse(),
            fields.map((field) => ({ ...field, kind: "text" as const })),
        ])
            expect(() => draft.relabel(wrong)).toThrow(/relabel needs the same fields/);
        expect(() => draft.relabel([...fields, fields[0]])).toThrow(/duplicate field key/);
        expect(draft.fields[0].label).toBe("Title");
    });
});

describe("numbers, times, checkboxes and contact details (tasks.md P86-T6)", () => {
    type Key = "dose" | "at" | "email" | "agree" | "wards" | "born" | "note";
    const fields: RecordField<Key>[] = [
        { key: "dose", kind: "number", label: "Dose", badInputMessage: "Enter a number" },
        { key: "at", kind: "time", label: "Time", badInputMessage: "Enter a time" },
        { key: "email", kind: "email", label: "Email" },
        { key: "agree", kind: "checkbox", label: "I agree", validate: required("Tick to agree") },
        { key: "wards", kind: "set", label: "Wards", options: [] },
        { key: "born", kind: "date", label: "Born" },
        { key: "note", kind: "text", label: "Note" },
    ];
    const record = {
        dose: 0,
        at: null,
        email: "a@example.org",
        agree: false,
        wards: ["A", "B"],
        note: "",
    };

    test("the application's values become a draft's strings and come back the same, 0, false and null included", () => {
        const values = toValues(fields, record);
        expect(values).toEqual({
            dose: "0",
            at: "",
            email: "a@example.org",
            agree: "",
            wards: "A\nB",
            note: "",
        });
        expect(toRecord(fields, values)).toEqual(record);
        expect(
            toRecord(fields, toValues(fields, { agree: true, dose: 1.5, born: null, at: "09:30" })),
        ).toEqual({
            agree: true,
            dose: 1.5,
            born: null,
            at: "09:30",
        });
    });

    test("what cannot be held is refused, not guessed at", () => {
        expect(() => toValues(fields, { dose: NaN })).toThrow(
            /NaN is not a value for number field "dose"/,
        );
        expect(() => toValues(fields, { agree: 1 })).toThrow(/checkbox field "agree"/);
        expect(() => toValues(fields, { wards: {} })).toThrow(/set field "wards"/);
        expect(() => toValues(fields, { born: new Date(0) })).toThrow(/date field "born"/);
        for (const dose of ["9007199254740993", "12 mg", "1e999"])
            expect(() => toRecord(fields, { dose })).toThrow(/cannot be held as a number/);
    });

    test("a number changes when its amount does, to the last digit, not when it is written another way", () => {
        for (const [from, to, changed] of [
            ["1.5", "1.50", false],
            ["1", "01.0", false],
            ["0", "-0.0", false],
            [".5", "0.5", false],
            ["100", "10", true],
            ["1.5", "-1.5", true],
            ["0", "", true],
            ["9007199254740992", "9007199254740993", true],
            ["1e5", "1e6", true],
        ] as const) {
            const draft = createRecordDraft(fields, { dose: from });
            draft.change("dose", to);
            expect([from, to, draft.changed.includes("dose")]).toEqual([from, to, changed]);
        }
    });

    test("a checkbox is ticked or blank: required means ticked, and unticking again is no change", () => {
        const draft = createRecordDraft(fields, { agree: "false" });
        expect(draft.confirm()).toMatchObject({
            kind: "invalid",
            errors: { agree: "Tick to agree" },
        });
        draft.change("agree", "true");
        expect(draft.confirm()).toMatchObject({ kind: "done", patch: { agree: "true" } });
        draft.change("agree", "");
        expect(draft.changed).toEqual([]);
    });

    test("an email is trimmed, and a read-only checkbox says its state in the consumer's words", () => {
        const draft = createRecordDraft(fields, { email: "a@example.org", agree: "true" });
        draft.change("email", " a@example.org ");
        expect(draft.changed).toEqual([]);
        const agree = {
            ...fields[3],
            options: [
                { value: "true", label: "Yes" },
                { value: "", label: "No" },
            ],
        };
        expect([valueText(agree, "true"), valueText(agree, "false")]).toEqual(["Yes", "No"]);
        expect(() => valueText(fields[3], "true")).toThrow(/needs options for "true" and ""/);
    });

    test("a half-typed number or time is reported, and a kind says whether it is one input", () => {
        document.body.innerHTML = '<input id="dose"><input id="at"><input id="email">';
        for (const id of ["dose", "at", "email"])
            Object.defineProperty(document.getElementById(id), "validity", {
                value: { badInput: true },
            });
        const draft = createRecordDraft(fields, {});
        expect(unreadInput(document.body, draft, (key) => key)).toEqual(["dose", "at"]);
        expect([isInputKind("number"), isInputKind("checkbox"), isInputKind("paragraph")]).toEqual([
            true,
            false,
            false,
        ]);
    });

    test("starting over clears a half-typed number, and leaves what the browser can read", () => {
        document.body.innerHTML = '<input id="dose"><input id="email" value="kept">';
        const [dose, email] = document.querySelectorAll("input");
        dose.value = "-";
        const validity = { badInput: true };
        Object.defineProperty(dose, "validity", { value: validity });
        const draft = createRecordDraft(fields, {});
        clearUnread(document.body, draft, (key) => key);
        expect([dose.value, email.value]).toEqual(["", "kept"]);
        validity.badInput = false;
        dose.value = "3";
        clearUnread(document.body, draft, (key) => key);
        expect(dose.value).toBe("3");
    });

    test("a number shown as text, in a read-only editor, is nothing unread", () => {
        document.body.innerHTML = '<span id="dose">2</span>';
        expect(
            unreadInput(document.body, createRecordDraft(fields, { dose: "2" }), (key) => key),
        ).toEqual([]);
    });
});

describe("a group of parts (tasks.md P86-T6)", () => {
    type Key = "name" | "hours" | "start" | "end";
    const fields: RecordField<Key>[] = [
        { key: "name", kind: "text", label: "Name" },
        {
            key: "hours",
            kind: "group",
            label: "Opening hours",
            validate: (_value, { draft }) =>
                draft.start && draft.end && draft.end <= draft.start ? "Must end later" : undefined,
        },
        { key: "start", kind: "time", label: "From", partOf: "hours" },
        {
            key: "end",
            kind: "time",
            label: "To",
            partOf: "hours",
            validate: required("Enter an end"),
        },
    ];
    const values = { start: "09:00", end: "17:00" };

    test("only the parts that changed are patched, and the group has no value", () => {
        const draft = createRecordDraft(fields, values);
        draft.change("end", "18:00");
        draft.change("hours", "anything");
        expect(draft.draft.hours).toBe("");
        expect(draft.confirm()).toEqual({
            kind: "done",
            patch: { end: "18:00" },
            base: { end: "17:00" },
        });
        expect(toRecord(fields, draft.draft)).toEqual({ name: "", start: "09:00", end: "18:00" });
    });

    test("a rule between the parts is the group's one error; a part's own error is its own", () => {
        const draft = createRecordDraft(fields, values);
        draft.change("end", "08:00");
        expect(draft.confirm()).toEqual({
            kind: "invalid",
            first: "hours",
            errors: { hours: "Must end later" },
        });
        draft.change("end", "");
        expect(draft.confirm()).toEqual({
            kind: "invalid",
            first: "end",
            errors: { end: "Enter an end" },
        });
    });

    test("the parts are hidden, and read-only, with their group", () => {
        const hiding = fields.map((field) =>
            field.key === "hours"
                ? { ...field, visibleWhen: (draft: { name: string }) => draft.name !== "" }
                : field,
        );
        const draft = createRecordDraft(hiding, {});
        expect(draft.hidden).toEqual(["hours", "start", "end"]);
        expect(draft.confirm()).toMatchObject({ kind: "done" });
        draft.change("name", "Clinic");
        expect(draft.hidden).toEqual([]);
        const locked = createRecordDraft(
            fields.map((field) => (field.key === "hours" ? { ...field, readOnly: true } : field)),
            values,
        );
        locked.change("end", "18:00");
        expect(locked.changed).toEqual([]);
        expect(locked.fields.map((field) => Boolean(field.readOnly))).toEqual([
            false,
            true,
            true,
            true,
        ]);
    });

    test("parts out of place are a defect", () => {
        const [name, hours, start, end] = fields;
        for (const wrong of [
            [start, hours, end],
            [hours, start, name, end],
            [{ ...name, key: "hours" as const }, start],
        ])
            expect(() => createRecordDraft(wrong, {})).toThrow(/must follow that group/);
        for (const wrong of [
            [hours],
            [hours, name],
            [hours, { ...hours, key: "name" as const, partOf: "hours" as const }],
        ])
            expect(() => createRecordDraft(wrong, {})).toThrow(/needs parts after it/);
    });
});

describe("fieldMark: the words that say whether a field must be answered (tasks.md P86-T10)", () => {
    const words = { requiredText: "(required)", optionalText: "(optional)" };
    const of = (more: Partial<RecordField<"a" | "b">>, given = {}) =>
        fieldMark({ key: "a", kind: "text", label: "A", ...more }, { ...words, ...given })?.text;

    test("a required field says so, any other says it is optional, and only in the words given", () => {
        expect(of({ required: true })).toBe("(required)");
        expect(of({})).toBe("(optional)");
        expect(of({ required: true }, { requiredText: undefined })).toBeUndefined();
        expect(of({}, { optionalText: null })).toBeUndefined();
    });

    test("a group says it for its parts; a required part still says so", () => {
        expect(of({ partOf: "b" })).toBeUndefined();
        expect(of({ partOf: "b", required: true })).toBe("(required)");
    });

    test("what this person cannot change says nothing", () => {
        for (const more of [{ readOnly: true }, { kind: "fixed" }] as const) {
            expect(of({ ...more, required: true })).toBeUndefined();
            expect(
                isRequired({ key: "a", kind: "text", label: "A", required: true, ...more }),
            ).toBe(false);
        }
        expect(of({}, { readOnly: true })).toBeUndefined();
        const field = { key: "a", kind: "text", label: "A", required: true } as const;
        expect([isRequired(field), isRequired(field, true)]).toEqual([true, false]);
    });
});

describe("checkSections: every field once, in order (tasks.md P86-T6)", () => {
    const fields = ["a", "b"].map((key) => ({ key, kind: "text" as const, label: key }));
    const section = (key: string, ...keys: string[]) => ({ key, legend: key, fields: keys });

    test("says what is wrong", () => {
        expect(() => checkSections(fields, [section("x", "a"), section("y", "b")])).not.toThrow();
        for (const [sections, message] of [
            [[section("x", "a"), section("x", "b")], 'duplicate section key "x"'],
            [[section("x", "a")], 'expected "b", found none'],
            [[section("x", "b", "a")], 'expected "a", found "b"'],
            [[section("x", "a", "b", "c")], '"c" twice, or it is not a field'],
        ] as const)
            expect(() => checkSections(fields, sections)).toThrow(message);
    });
});
