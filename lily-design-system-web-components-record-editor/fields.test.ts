// The parts Web Components gained from the Svelte editor (tasks.md P86-T6): sections, groups, read-only, the fields in your
// own form, the error summary, counts, the error prefix, controls beside a field, intents and attributes given as functions.
import { afterEach, describe, expect, test, vi } from "vitest";
import "./index.js";
import {
    createRecordDraft,
    required,
    type RecordDraft,
    type RecordEditorSection,
    type RecordField,
} from "./record-draft.js";
import type { RecordEditor } from "./record-editor.js";
import type { RecordEditorFields } from "./record-editor-fields.js";

/** What a test gives an editor: an attribute, a function switched on, or an event's listener. */
type Given = Partial<{
    confirmLabel: string;
    cancelLabel: string;
    sections: RecordEditorSection<string>[];
    readOnly: boolean;
    errorPrefix: string;
    requiredText: string;
    optionalText: string;
    custom: boolean;
    adjacent: boolean;
    counter: boolean;
    errorSummary: boolean;
    actions: boolean;
    confirmed: (result: unknown) => void;
    invalidated: (result: unknown) => void;
}>;
/** Makes an element with its text, and the click listener of a button. */
function make(tag: string, text: string, click?: (event: Event) => void) {
    const element = document.createElement(tag);
    element.textContent = text;
    if (click) {
        element.setAttribute("type", "button");
        element.addEventListener("click", click);
    }
    return element;
}
/** The fields alone, in an element of the page. */
function fieldsOnly(draft: RecordDraft<string>, only?: readonly string[], idPrefix?: string) {
    const el = document.createElement("lily-record-editor-fields") as RecordEditorFields;
    el.fields = only;
    if (idPrefix) el.setAttribute("id-prefix", idPrefix);
    document.body.append(el);
    el.draft = draft;
    return el;
}
const act = async <T>(step: () => T): Promise<T> => step();
const text = (element: Element | null | undefined) =>
    element?.textContent?.replace(/\s+/g, " ").trim();
const yesNo = [
    { value: "", label: "Choose" },
    { value: "yes", label: "Yes" },
];
const fields: RecordField<string>[] = [
    {
        key: "name",
        kind: "text",
        label: "Name",
        hint: "As on the record",
        validate: required("Enter the name"),
    },
    { key: "takes", kind: "choice", label: "Any medicines?", options: yesNo },
    {
        key: "medicine",
        kind: "text",
        label: "Which medicine?",
        visibleWhen: (draft) => draft.takes === "yes",
    },
    {
        key: "hours",
        kind: "group",
        label: "Opening hours",
        hint: "On weekdays",
        validate: (_value, { draft }) =>
            draft.start && draft.end && draft.end <= draft.start ? "Must end later" : undefined,
    },
    { key: "start", kind: "time", label: "From", partOf: "hours" },
    { key: "end", kind: "time", label: "To", partOf: "hours" },
    { key: "notes", kind: "paragraph", label: "Notes", validate: required("Enter notes") },
];
const sections = [
    { key: "who", legend: "Who", fields: ["name"] },
    { key: "what", legend: "What", fields: ["takes", "medicine", "hours"], collapsible: true },
    { key: "more", legend: "More", fields: ["notes"], collapsible: true },
];
const box = (name: string) => {
    const label = [...document.querySelectorAll("label")].find((each) => text(each) === name)!;
    return (label.querySelector("input") ??
        document.getElementById(label.htmlFor)) as HTMLInputElement;
};
const button = (name: string) =>
    [...document.querySelectorAll("button")].find((each) => text(each) === name)!;
const described = (element: HTMLElement) =>
    (element.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => text(document.getElementById(id)))
        .join(" ");
const section = (key: string) =>
    document.querySelector<HTMLDetailsElement>('[data-section="' + key + '"]')!;
const save = () => act(() => button("Save").click());
function setup(given: Given = {}, values = {}, some = fields) {
    const draft = createRecordDraft(some, values);
    const el = document.createElement("lily-record-editor") as RecordEditor;
    const labels = { confirmLabel: "Save", cancelLabel: "Cancel", ...given };
    el.setAttribute("label", "Edit");
    if (labels.confirmLabel) el.setAttribute("confirm-label", labels.confirmLabel);
    if (labels.cancelLabel) el.setAttribute("cancel-label", labels.cancelLabel);
    if (given.errorPrefix) el.setAttribute("error-prefix", given.errorPrefix);
    if (given.requiredText) el.setAttribute("required-text", given.requiredText);
    if (given.optionalText) el.setAttribute("optional-text", given.optionalText);
    el.readOnly = given.readOnly ?? false;
    el.sections = given.sections;
    if (given.custom) el.renderCustom = (field) => make("p", "told " + field.readOnly);
    if (given.adjacent)
        el.renderAdjacent = (field) => make("button", "Fill", () => field.change("Hello"));
    if (given.counter) el.renderCounter = ({ count, max }) => make("p", count + " of " + max);
    if (given.errorSummary)
        el.renderErrorSummary = ({ errors, formErrors }) => {
            const list = document.createElement("ul");
            list.append(...formErrors.map((message) => make("li", message)));
            for (const { id, label, message } of errors) {
                const link = make("a", label + ": " + message) as HTMLAnchorElement;
                link.href = "#" + id;
                const item = document.createElement("li");
                item.append(link);
                list.append(item);
            }
            return list;
        };
    if (given.actions)
        el.renderActions = ({ confirm }) => {
            const both = document.createElement("div");
            both.append(
                make("button", "Save and add", () => confirm("another")),
                make("button", "Save", confirm as unknown as (event: Event) => void),
            );
            return both;
        };
    const heard = (type: string, hear?: (result: unknown) => void) =>
        el.addEventListener(type, (event) => hear?.((event as CustomEvent).detail));
    heard("recordconfirm", given.confirmed);
    heard("recordinvalid", given.invalidated);
    document.body.append(el);
    el.draft = draft;
    return { draft, container: el as HTMLElement, ref: { current: el } };
}
const filled = { name: "Ada", notes: "Seen" };

afterEach(() => document.body.replaceChildren());

describe("sections", () => {
    test("are a named fieldset, or a closed details, around their fields", async () => {
        setup({ sections });
        expect([section("who").tagName, text(section("who").querySelector("legend"))]).toEqual([
            "FIELDSET",
            "Who",
        ]);
        expect([section("what").tagName, section("what").open]).toEqual(["DETAILS", false]);
        expect(
            section("what").querySelector('[role="group"]')!.getAttribute("aria-labelledby"),
        ).toBe(section("what").querySelector("summary")!.id);
        expect(section("what").contains(box("To"))).toBe(true);
    });

    test("open for an error, on a part of a group too, and for focusField; a closed one keeps its draft", async () => {
        const { draft, ref } = setup({ sections }, filled);
        await act(() => void ref.current.reject({ end: "Closed by then" }));
        expect(document.activeElement).toBe(box("To"));
        expect([section("what").open, section("more").open]).toEqual([true, false]);
        expect(section("what").hasAttribute("data-invalid")).toBe(true);
        await act(() => ref.current.focusField("notes"));
        expect([document.activeElement, section("more").open]).toEqual([box("Notes"), true]);
        section("more").open = false;
        await act(() => draft.change("notes", "Later"));
        expect([section("more").open, draft.draft.notes]).toEqual([false, "Later"]);
    });

    test("with no visible field are not drawn, and must hold every field once", async () => {
        const alone = [
            { key: "a", legend: "A", fields: ["name", "takes"] },
            { key: "b", legend: "B", fields: ["medicine"] },
            { key: "c", legend: "C", fields: ["hours", "notes"] },
        ];
        const { draft } = setup({ sections: alone });
        expect(section("b")).toBeNull();
        await act(() => draft.change("takes", "yes"));
        expect(section("b")).not.toBeNull();
        expect(() => setup({ sections: alone.slice(1) })).toThrow(/expected "name"/);
    });
});

describe("a group", () => {
    test("has one name, hint and error, which describes each part, and focus goes to the first", async () => {
        setup({}, { ...filled, start: "09:00", end: "08:00" });
        const group = document.querySelector<HTMLElement>('[data-key="hours"]')!;
        expect(text(group.querySelector("legend"))).toBe("Opening hours");
        expect(described(group)).toBe("On weekdays");
        await save();
        expect(group.querySelectorAll(".record-editor-error")).toHaveLength(1);
        for (const name of ["From", "To"]) {
            expect(box(name).getAttribute("aria-invalid")).toBe("true");
            expect(described(box(name))).toBe("Must end later");
        }
        expect(document.activeElement).toBe(box("From"));
        expect(box("Name").getAttribute("aria-invalid")).toBeNull();
    });
});

describe("read-only", () => {
    test("shows each value as text named by its label, with no controls, labels or confirmation", async () => {
        const onConfirm = vi.fn();
        const { container } = setup(
            {
                readOnly: true,
                confirmLabel: undefined,
                cancelLabel: undefined,
                confirmed: onConfirm,
            },
            { ...filled, takes: "yes", start: "09:00" },
        );
        const form = container.querySelector("form")!;
        expect(form.hasAttribute("data-read-only")).toBe(true);
        expect(container.querySelectorAll("input, textarea, select, button")).toHaveLength(0);
        const value = (key: string) =>
            container.querySelector<HTMLElement>('[data-key="' + key + '"] .record-editor-value')!;
        expect(["name", "takes", "start"].map((key) => value(key).textContent)).toEqual([
            "Ada",
            "Yes",
            "09:00",
        ]);
        expect(value("name").getAttribute("aria-labelledby")).toBe(
            value("name").id + "-label " + value("name").id,
        );
        await act(() => form.requestSubmit());
        expect(onConfirm).not.toHaveBeenCalled();
    });

    test("a custom field is told, and no counter is needed", async () => {
        const some: RecordField<string>[] = [
            { key: "tags", kind: "custom", label: "Tags" },
            { key: "bio", kind: "text", label: "Bio", characterCount: { max: 5 } },
        ];
        setup({ readOnly: true, custom: true }, {}, some);
        expect(document.body.textContent).toContain("told true");
    });
});

describe("RecordEditorFields", () => {
    test("is the fields alone, and confirm, reject and badInput work from your own form", async () => {
        const draft = createRecordDraft(
            fields.map((field) => ({ ...field, badInputMessage: "Enter a time" })),
            { notes: "Seen" },
        );
        const el = fieldsOnly(draft);
        const ref = { current: el };
        expect([...el.children].map((child) => child.className)).toEqual(["record-editor-fields"]);
        expect(el.querySelector("form, button")).toBeNull();
        await act(() => void ref.current.confirm());
        expect(document.activeElement).toBe(box("Name"));
        expect(described(box("Name"))).toBe("As on the record Enter the name");
        await act(() => draft.change("name", "Ada"));
        expect(ref.current.confirm()).toMatchObject({ kind: "done", patch: { name: "Ada" } });
        Object.defineProperty(box("To"), "validity", { value: { badInput: true } });
        expect(ref.current.badInput()).toEqual(["end"]);
        expect(await act(() => ref.current.reject({ notes: "Too long" }))).toBe("notes");
        expect(document.activeElement!.id).toBe(ref.current.fieldId("notes"));
        await act(() => ref.current.focusFirst());
        expect(document.activeElement).toBe(box("Name"));
    });

    test("two on one draft share its values, with no id twice; a list naming a part or a stranger is a defect", async () => {
        const draft = createRecordDraft(fields, {});
        const pair = [
            fieldsOnly(draft, ["name", "hours"]),
            fieldsOnly(draft, ["notes", "name"], "right"),
        ];
        const ids = [...document.querySelectorAll("[id]")].map((element) => element.id);
        expect(new Set(ids).size).toBe(ids.length);
        const [first, second] = pair.map((el) =>
            el.querySelector<HTMLInputElement>('[data-key="name"] input')!,
        );
        first.value = "Ada";
        first.dispatchEvent(new Event("input"));
        expect([second.value, second.id]).toEqual(["Ada", "right-name"]);
        for (const [list, message] of [
            [["end"], /name the group/],
            [["nope"], /not a field/],
        ] as const)
            expect(() => fieldsOnly(draft, list)).toThrow(message);
    });
});

describe("errors and extras", () => {
    test("your error summary lists each error with its field's id, and takes the focus", async () => {
        const onInvalid = vi.fn();
        const { ref } = setup({ invalidated: onInvalid, errorSummary: true });
        await save();
        const summary = document.querySelector(".record-editor-error-summary")!;
        expect(document.activeElement).toBe(summary);
        const links = [...summary.querySelectorAll("a")];
        expect(links.map((link) => link.textContent)).toEqual([
            "Name: Enter the name",
            "Notes: Enter notes",
        ]);
        expect(links.map((link) => document.getElementById(link.hash.slice(1)))).toEqual([
            box("Name"),
            box("Notes"),
        ]);
        expect(onInvalid.mock.calls[0][0].fieldIds).toEqual({
            name: box("Name").id,
            notes: box("Notes").id,
        });
        await act(() => void ref.current.reject({}, "Not saved"));
        expect([document.activeElement, text(summary)]).toEqual([summary, "Not saved"]);
    });

    test("the prefix goes before each error, a control sits beside a field, and a count describes it", async () => {
        const some: RecordField<string>[] = [
            {
                key: "bio",
                kind: "text",
                label: "Bio",
                characterCount: { max: 5 },
                validate: required("Enter a bio"),
            },
        ];
        const { draft, ref } = setup(
            { errorPrefix: "Gwall:", counter: true, adjacent: true },
            {},
            some,
        );
        await act(() => void ref.current.reject({}, "Not saved"));
        expect(text(document.querySelector(".record-editor-error-summary"))).toBe(
            "Gwall: Not saved",
        );
        await save();
        expect(described(box("Bio"))).toBe("0 of 5 Gwall: Enter a bio");
        await act(() => button("Fill").click());
        expect([draft.draft["bio"], box("Bio").value]).toEqual(["Hello", "Hello"]);
        expect(described(box("Bio"))).toContain("5 of 5");
        expect(() => setup({}, {}, some)).toThrow(/no renderCounter/);
    });

    test("a field says whether it must be answered, in your words after its label, and only then", async () => {
        const some: RecordField<string>[] = [
            { key: "name", kind: "text", label: "Name", required: true },
            { key: "nick", kind: "text", label: "Nickname" },
            { key: "days", kind: "set", label: "Days", options: yesNo, required: true },
            { key: "hours", kind: "group", label: "Opening hours" },
            { key: "start", kind: "time", label: "From", partOf: "hours" },
            { key: "agree", kind: "checkbox", label: "I agree", required: true },
            { key: "code", kind: "fixed", label: "Code", required: true },
            { key: "seen", kind: "text", label: "Seen", readOnly: true, required: true },
        ];
        const drawn = () => {
            const form = [...document.querySelectorAll("form")].pop()!;
            const all = [...form.querySelectorAll<HTMLElement>(".field")];
            return {
                labels: all.map((field) =>
                    field
                        .querySelector("legend, label, .record-editor-label")!
                        .textContent!.replace(/\s+/g, " ")
                        .trim(),
                ),
                required: all.filter((f) => f.dataset["required"]).map((f) => f.dataset["key"]),
            };
        };
        setup({}, {}, some);
        expect(drawn()).toEqual({
            labels: some.map(({ label }) => label),
            required: ["name", "days", "agree"],
        });
        setup({ requiredText: "(required)", optionalText: "(optional)" }, {}, some);
        expect(drawn().labels).toEqual([
            "Name (required)",
            "Nickname (optional)",
            "Days (required)",
            "Opening hours (optional)",
            "From",
            "I agree (required)",
            "Code",
            "Seen",
        ]);
        const marks = [...document.querySelectorAll(".record-editor-required")];
        expect(marks.map((mark) => mark.className)).toEqual(
            Array(3).fill("field-required record-editor-required"),
        );
    });

    test("a named action's intent comes back; a click event passed on is none", async () => {
        const onConfirm = vi.fn();
        setup({ confirmed: onConfirm, actions: true }, filled);
        await act(() => button("Save and add").click());
        await save();
        expect(onConfirm.mock.calls.map(([result]) => result.intent)).toEqual([
            "another",
            undefined,
        ]);
    });

    test("an attribute given as a function is read again on focus, and an option keeps its language", async () => {
        let today = "2026-12-18";
        const some: RecordField<string>[] = [
            { key: "when", kind: "date", label: "When", attributes: { max: () => today } },
            {
                key: "lang",
                kind: "set",
                label: "Languages",
                options: [{ value: "cy", label: "Cymraeg", lang: "cy" }],
            },
        ];
        setup({}, {}, some);
        expect(box("When").max).toBe("2026-12-18");
        today = "2026-12-19";
        await act(() => box("When").focus());
        expect(box("When").max).toBe("2026-12-19");
        expect(box("Cymraeg").closest("label")!.lang).toBe("cy");
    });
});
