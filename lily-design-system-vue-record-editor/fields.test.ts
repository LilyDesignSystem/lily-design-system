// The parts Vue gained from the Svelte editor (tasks.md P86-T6): sections, groups, read-only, the fields in your own form,
// the error summary, counts, the error prefix, controls beside a field, intents and attributes given as functions.
import { render, screen, within } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, test, vi } from "vitest";
import { h, type VNodeChild } from "vue";
import {
    createRecordDraft,
    required,
    type RecordDraftResult,
    type RecordEditorActions,
    type RecordEditorCounter,
    type RecordEditorCustomField,
    type RecordEditorErrorSummary,
    type RecordField,
} from "./record-draft";
import RecordEditor from "./RecordEditor.vue";
import RecordEditorFields from "./RecordEditorFields.vue";

type Errors = Record<string, string>;
interface Handle {
    focusField(key: string): Promise<void>;
    focusFirst(): void;
    fieldId(key: string): string;
    reject(errors: Errors, formErrors?: string): string | undefined;
    confirm(): RecordDraftResult<string>;
    badInput(): string[];
}
/** Runs a step, then waits until Vue has drawn and focused. */
async function act<T>(step: () => T): Promise<T> {
    const result = step();
    await new Promise((resolve) => setTimeout(resolve));
    return result;
}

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
const box = (name: string) => screen.getByLabelText<HTMLInputElement>(name);
const described = (element: HTMLElement) =>
    (element.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent?.trim())
        .join(" ");
const section = (key: string) =>
    document.querySelector<HTMLDetailsElement>('[data-section="' + key + '"]')!;
const save = () => act(() => screen.getByRole("button", { name: "Save" }).click());
function setup(
    props: Record<string, unknown> = {},
    values = {},
    some = fields,
    slots: Record<string, (given: never) => VNodeChild> = {},
) {
    const draft = createRecordDraft(some, values);
    const ref = { current: null as unknown as Handle };
    const labels = { label: "Edit", confirmLabel: "Save", cancelLabel: "Cancel" };
    const held = (handle: unknown) => void (ref.current = handle as Handle);
    return {
        draft,
        ref,
        ...render({
            render: () => h(RecordEditor, { draft, ...labels, ...props, ref: held }, slots),
        }),
    };
}
// A render that threw was never registered for cleanup, so its page is cleared by hand.
afterEach(() => document.body.replaceChildren());
const filled = { name: "Ada", notes: "Seen" };

describe("sections", () => {
    test("are a named fieldset, or a closed details, around their fields", async () => {
        setup({ sections });
        expect(screen.getByRole("group", { name: "Who" })).toBe(section("who"));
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
        const group = screen.getByRole("group", { name: "Opening hours" });
        expect(described(group)).toBe("On weekdays");
        await save();
        expect(within(group).getAllByText("Must end later")).toHaveLength(1);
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
            { readOnly: true, confirmLabel: undefined, cancelLabel: undefined, onConfirm },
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
        setup({ readOnly: true }, {}, some, {
            custom: (field: RecordEditorCustomField<string>) => h("p", "told " + field.readOnly),
        });
        expect(screen.getByText("told true")).toBeTruthy();
    });
});

describe("RecordEditorFields", () => {
    test("is the fields alone, and confirm, reject and badInput work from your own form", async () => {
        const ref = { current: null as unknown as Handle };
        const draft = createRecordDraft(
            fields.map((field) => ({ ...field, badInputMessage: "Enter a time" })),
            { notes: "Seen" },
        );
        const { container } = render({
            render: () =>
                h(RecordEditorFields, {
                    draft,
                    class: "mine",
                    "data-step": "1",
                    ref: (handle: unknown) => void (ref.current = handle as Handle),
                }),
        });
        const root = container.firstElementChild as HTMLElement;
        expect([root.className, root.dataset.step]).toEqual(["record-editor-fields mine", "1"]);
        expect(container.querySelector("form, button")).toBeNull();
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
        const { container } = render({
            render: () => [
                h(RecordEditorFields, { draft, fields: ["name", "hours"] }),
                h(RecordEditorFields, { draft, fields: ["notes", "name"], idPrefix: "right" }),
            ],
        });
        const ids = [...container.querySelectorAll("[id]")].map((element) => element.id);
        expect(new Set(ids).size).toBe(ids.length);
        const [first, second] = screen.getAllByLabelText<HTMLInputElement>("Name");
        await userEvent.type(first, "Ada");
        expect([second.value, second.id]).toEqual(["Ada", "right-name"]);
        for (const [list, message] of [
            [["end"], /name the group/],
            [["nope"], /not a field/],
        ] as const)
            expect(() =>
                render({ render: () => h(RecordEditorFields, { draft, fields: list }) }),
            ).toThrow(message);
    });
});

describe("errors and extras", () => {
    test("your error summary lists each error with its field's id, and takes the focus", async () => {
        const onInvalid = vi.fn();
        const { ref } = setup({ onInvalid }, {}, fields, {
            "error-summary": ({ errors, formErrors }: RecordEditorErrorSummary<string>) =>
                h("ul", [
                    ...formErrors.map((message) => h("li", message)),
                    ...errors.map(({ id, label, message }) =>
                        h("li", h("a", { href: "#" + id }, label + ": " + message)),
                    ),
                ]),
        });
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
        expect([document.activeElement, summary.textContent]).toEqual([summary, "Not saved"]);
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
        const { draft, ref } = setup({ errorPrefix: "Gwall:" }, {}, some, {
            counter: ({ count, max }: RecordEditorCounter<string>) => h("p", count + " of " + max),
            adjacent: ({ change }: RecordEditorCustomField<string>) =>
                h("button", { type: "button", onClick: () => change("Hello") }, "Fill"),
        });
        await act(() => void ref.current.reject({}, "Not saved"));
        expect(document.querySelector(".record-editor-error-summary")!.textContent).toBe(
            "Gwall: Not saved",
        );
        await save();
        expect(described(box("Bio"))).toBe("0 of 5 Gwall: Enter a bio");
        await userEvent.click(screen.getByRole("button", { name: "Fill" }));
        expect([draft.draft.bio, box("Bio").value]).toEqual(["Hello", "Hello"]);
        expect(described(box("Bio"))).toContain("5 of 5");
        expect(() => setup({}, {}, some)).toThrow(/no counter slot/);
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
        setup({ onConfirm }, filled, fields, {
            actions: ({ confirm }: RecordEditorActions) => [
                h("button", { type: "button", onClick: () => confirm("another") }, "Save and add"),
                h("button", { type: "button", onClick: confirm as unknown as () => void }, "Save"),
            ],
        });
        await act(() => screen.getByRole("button", { name: "Save and add" }).click());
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
