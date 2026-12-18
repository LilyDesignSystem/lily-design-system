import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import RecordEditor from "./RecordEditor.svelte";
import {
    createRecordDraft,
    required,
    type RecordDraft,
    type RecordEditorCustomField,
    type RecordField,
} from "./record-draft.js";

// testing-library's render cannot infer the component's generic K, so the tests hand it a draft over string keys.
const loose = <K extends string>(draft: RecordDraft<K>) => draft as unknown as RecordDraft<string>;

type Key = "shortName" | "title" | "vision" | "family" | "organisations" | "date";

const fields: RecordField<Key>[] = [
    { key: "shortName", kind: "fixed", label: "Short name" },
    {
        key: "title",
        kind: "text",
        label: "Title",
        hint: "As people say it",
        validate: required("Enter a title"),
    },
    { key: "vision", kind: "paragraph", label: "Vision" },
    {
        key: "family",
        kind: "choice",
        label: "Family",
        options: [
            { value: "", label: "None" },
            { value: "f1", label: "Clinical" },
        ],
        unlistedLabel: (value) => `Unlisted: ${value}`,
    },
    {
        key: "organisations",
        kind: "set",
        label: "Organisations",
        options: [
            { value: "o1", label: "Board one" },
            { value: "o2", label: "Board two" },
        ],
    },
    { key: "date", kind: "date", label: "Last updated", badInputMessage: "Enter a real date" },
];
const values = {
    shortName: "eprs",
    title: "Records",
    vision: "Saved",
    family: "f9",
    organisations: "o2",
    date: "",
};

function setup(props: Record<string, unknown> = {}) {
    const draft = createRecordDraft(fields, values);
    const onconfirm = vi.fn();
    const oninvalid = vi.fn();
    const oncancel = vi.fn();
    const result = render(RecordEditor, {
        props: {
            draft: loose(draft),
            label: "Edit roadmap",
            confirmLabel: "Done",
            cancelLabel: "Cancel",
            onconfirm,
            oninvalid,
            oncancel,
            ...props,
        },
    });
    return { draft, onconfirm, oninvalid, oncancel, ...result };
}

describe("RecordEditor", () => {
    test("a named form with a labelled control per field, the hint linked, the fixed field read-only", () => {
        const { container } = setup();
        const form = screen.getByRole("form", { name: "Edit roadmap" });
        expect(form.className).toContain("record-editor");
        const title = screen.getByRole("textbox", { name: "Title" });
        expect(title.getAttribute("aria-describedby")).toBe(
            container.querySelector(".record-editor-hint")!.id,
        );
        expect(screen.getByRole("textbox", { name: "Vision" }).tagName).toBe("TEXTAREA");
        expect(container.querySelector(".record-editor-fixed")!.textContent).toBe("eprs");
        expect(screen.queryByRole("textbox", { name: "Short name" })).toBeNull();
        expect(screen.getByRole("group", { name: "Organisations" })).toBeTruthy();
        expect(
            (screen.getByRole("checkbox", { name: "Board two" }) as HTMLInputElement).checked,
        ).toBe(true);
    });

    test("a retired choice stays shown as unlisted, distinct from none", () => {
        setup();
        const select = screen.getByRole("combobox", { name: "Family" }) as HTMLSelectElement;
        expect(select.value).toBe("f9");
        expect(select.selectedOptions[0].textContent).toBe("Unlisted: f9");
    });

    test("Done returns only the changed fields", async () => {
        const user = userEvent.setup();
        const { onconfirm } = setup();
        await user.clear(screen.getByRole("textbox", { name: "Vision" }));
        await user.click(screen.getByRole("checkbox", { name: "Board one" }));
        await user.click(screen.getByRole("button", { name: "Done" }));
        expect(onconfirm).toHaveBeenCalledWith({
            kind: "done",
            patch: { vision: "", organisations: "o1\no2" },
            base: { vision: "Saved", organisations: "o2" },
        });
    });

    test("an invalid confirmation links the error and focuses the first invalid field", async () => {
        const user = userEvent.setup();
        const { onconfirm, oninvalid } = setup();
        const title = screen.getByRole("textbox", { name: "Title" });
        await user.clear(title);
        await user.click(screen.getByRole("button", { name: "Done" }));
        expect(onconfirm).not.toHaveBeenCalled();
        expect(oninvalid).toHaveBeenCalledWith(
            expect.objectContaining({ kind: "invalid", first: "title" }),
        );
        await vi.waitFor(() => expect(document.activeElement).toBe(title));
        expect(title.getAttribute("aria-invalid")).toBe("true");
        const error = screen.getByText("Enter a title");
        expect(title.getAttribute("aria-describedby")).toContain(error.id);
        // Not a live region: focus reads it, once.
        expect(error.closest("[aria-live], [role=alert]")).toBeNull();
    });

    test("Enter in a text field confirms", async () => {
        const user = userEvent.setup();
        const { onconfirm } = setup();
        await user.type(screen.getByRole("textbox", { name: "Title" }), "!{Enter}");
        expect(onconfirm).toHaveBeenCalledWith(
            expect.objectContaining({ patch: { title: "Records!" } }),
        );
    });

    test("Cancel discards only this draft", async () => {
        const user = userEvent.setup();
        const { draft, oncancel } = setup();
        await user.type(screen.getByRole("textbox", { name: "Title" }), " more");
        await user.click(screen.getByRole("button", { name: "Cancel" }));
        expect(oncancel).toHaveBeenCalledOnce();
        expect(draft.draft.title).toBe("Records");
        expect((screen.getByRole("textbox", { name: "Title" }) as HTMLInputElement).value).toBe(
            "Records",
        );
    });

    test("busy ignores confirm and cancel by keyboard and pointer, and keeps the buttons focusable", async () => {
        const user = userEvent.setup();
        const { onconfirm, oncancel } = setup({ busy: true });
        const done = screen.getByRole("button", { name: "Done" });
        expect(done.hasAttribute("disabled")).toBe(false);
        expect(done.getAttribute("aria-disabled")).toBe("true");
        expect(screen.getByRole("form").getAttribute("aria-busy")).toBe("true");
        await user.click(done);
        done.focus();
        await user.keyboard("{Enter}");
        await user.click(screen.getByRole("button", { name: "Cancel" }));
        expect(onconfirm).not.toHaveBeenCalled();
        expect(oncancel).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
    });

    test("a change from outside the form (draft.change) shows in the control", () => {
        const { draft } = setup();
        flushSync(() => draft.change("title", "From code"));
        expect((screen.getByRole("textbox", { name: "Title" }) as HTMLInputElement).value).toBe(
            "From code",
        );
    });

    test("an actions snippet replaces the buttons and needs no labels", async () => {
        const { createRawSnippet } = await import("svelte");
        const actions = createRawSnippet(() => ({ render: () => `<p class="mine">mine</p>` }));
        const draft = createRecordDraft(fields, values);
        const { container } = render(RecordEditor, {
            props: { draft: loose(draft), label: "Edit", actions },
        });
        expect(container.querySelector(".mine")).toBeTruthy();
        expect(container.querySelector(".record-editor-actions")).toBeNull();
    });

    test("a custom field with no snippet to draw it is a defect", () => {
        const draft = createRecordDraft<"tags">([{ key: "tags", kind: "list", label: "Tags" }], {});
        expect(() =>
            render(RecordEditor, {
                props: {
                    draft: loose(draft),
                    label: "Edit",
                    confirmLabel: "Done",
                    cancelLabel: "Cancel",
                },
            }),
        ).toThrow(/no custom snippet/);
    });

    test("ships no style and no English", () => {
        const { container } = setup();
        expect(container.querySelector("style, [style]")).toBeNull();
        expect(container.textContent).not.toMatch(/\b(Save|Submit|Required|Error)\b/);
    });
});

describe("RecordEditor, from the Roadmaps integration (P85-T3)", () => {
    test("the fields and children are in record-editor-fields; the actions follow it, for a pinned footer", async () => {
        const { createRawSnippet } = await import("svelte");
        const children = createRawSnippet(() => ({ render: () => `<p class="note">note</p>` }));
        const { container } = setup({ children });
        const fieldsBox = container.querySelector("form > .record-editor-fields")!;
        expect(fieldsBox.querySelectorAll(".record-editor-field")).toHaveLength(fields.length);
        expect(fieldsBox.querySelector(".note")).toBeTruthy();
        expect(fieldsBox.nextElementSibling!.className).toBe("record-editor-actions");
    });

    test("a secondary action confirms with an intent; Enter and Done confirm with none", async () => {
        const { createRawSnippet } = await import("svelte");
        const actions = createRawSnippet((get: () => { confirm: (intent?: string) => void }) => ({
            render: () =>
                `<div><button type="submit">Done</button><button type="button" class="another">Add another</button></div>`,
            setup: (node: Element) => {
                node.querySelector<HTMLButtonElement>(".another")!.onclick = () =>
                    get().confirm("another");
            },
        }));
        const user = userEvent.setup();
        const { container, onconfirm, oninvalid } = setup({ actions });
        await user.click(container.querySelector<HTMLButtonElement>(".another")!);
        expect(onconfirm).toHaveBeenLastCalledWith({
            kind: "done",
            patch: {},
            base: {},
            intent: "another",
        });
        await user.type(screen.getByLabelText("Title"), "{Enter}");
        expect(onconfirm).toHaveBeenLastCalledWith({ kind: "done", patch: {}, base: {} });
        await user.clear(screen.getByLabelText("Title"));
        await user.click(container.querySelector<HTMLButtonElement>(".another")!);
        expect(oninvalid).toHaveBeenLastCalledWith(
            expect.objectContaining({ first: "title", intent: "another" }),
        );
    });

    test("confirm passed straight to a click handler gets the event, which is no intent", async () => {
        const { createRawSnippet } = await import("svelte");
        const actions = createRawSnippet((get: () => { confirm: (intent?: string) => void }) => ({
            render: () => `<button type="button" class="plain">Done</button>`,
            setup: (node: Element) => {
                node.addEventListener("click", get().confirm as unknown as EventListener);
            },
        }));
        const user = userEvent.setup();
        const { container, onconfirm } = setup({ actions });
        await user.click(container.querySelector<HTMLButtonElement>(".plain")!);
        expect(onconfirm).toHaveBeenLastCalledWith({ kind: "done", patch: {}, base: {} });
    });

    for (const [lang, prefix] of [
        ["English", "Error:"],
        ["Welsh", "Gwall:"],
    ]) {
        test(`an error prefix (${lang}) is its own span inside the linked error`, async () => {
            const user = userEvent.setup();
            const { container } = setup({ errorPrefix: prefix });
            const title = screen.getByLabelText("Title");
            await user.clear(title);
            await user.click(screen.getByRole("button", { name: "Done" }));
            const error = container.querySelector(".record-editor-error")!;
            expect(error.querySelector(".record-editor-error-prefix")!.textContent).toBe(prefix);
            expect(error.textContent!.replace(/\s+/g, " ").trim()).toBe(`${prefix} Enter a title`);
            expect(title.getAttribute("aria-describedby")).toContain(error.id);
        });
    }

    test("no prefix span without errorPrefix", async () => {
        const user = userEvent.setup();
        const { container } = setup();
        await user.clear(screen.getByLabelText("Title"));
        await user.click(screen.getByRole("button", { name: "Done" }));
        expect(container.querySelector(".record-editor-error-prefix")).toBeNull();
    });

    test("an option's lang reaches the option and the checkbox label", () => {
        const langFields: RecordField<"family" | "orgs">[] = [
            {
                key: "family",
                kind: "choice",
                label: "Teulu",
                options: [
                    { value: "a", label: "Clinigol" },
                    { value: "b", label: "Pathology", lang: "en" },
                ],
            },
            {
                key: "orgs",
                kind: "set",
                label: "Sefydliadau",
                options: [{ value: "x", label: "Board", lang: "en" }],
            },
        ];
        const { container } = render(RecordEditor, {
            props: {
                draft: loose(createRecordDraft(langFields, { family: "a" })),
                label: "Golygu",
                confirmLabel: "Gwneud",
                cancelLabel: "Canslo",
            },
        });
        expect(container.querySelector('option[value="b"]')!.getAttribute("lang")).toBe("en");
        expect(container.querySelector('option[value="a"]')!.hasAttribute("lang")).toBe(false);
        expect(container.querySelector(".record-editor-option")!.getAttribute("lang")).toBe("en");
    });

    test("the adjacent snippet sits after the control and can change the value (a Today button)", async () => {
        const { createRawSnippet } = await import("svelte");
        const adjacent = createRawSnippet(
            (get: () => { field: { key: string }; change: (v: string) => void }) => ({
                render: () =>
                    get().field.key === "date"
                        ? `<button type="button" class="today">Today</button>`
                        : `<span class="none"></span>`,
                setup: (node: Element) => {
                    if (node.matches(".today"))
                        (node as HTMLButtonElement).onclick = () => get().change("2026-12-15");
                },
            }),
        );
        const user = userEvent.setup();
        const { container, draft } = setup({ adjacent });
        const date = screen.getByLabelText("Last updated") as HTMLInputElement;
        expect(date.nextElementSibling!.className).toBe("today");
        await user.click(container.querySelector<HTMLButtonElement>(".today")!);
        expect(draft.draft.date).toBe("2026-12-15");
        expect(date.value).toBe("2026-12-15");
        expect(
            container.querySelector(".record-editor-fixed")!.parentElement!.querySelector(".none"),
        ).toBeNull();
    });

    test("a function attribute is read at render and again on focus (max is today after midnight)", () => {
        let today = "2026-12-14";
        const dated: RecordField<"date">[] = [
            {
                key: "date",
                kind: "date",
                label: "When",
                attributes: { max: () => today, required: true },
            },
        ];
        render(RecordEditor, {
            props: {
                draft: loose(createRecordDraft(dated, {})),
                label: "Edit",
                confirmLabel: "Done",
                cancelLabel: "Cancel",
            },
        });
        const input = screen.getByLabelText("When");
        expect(input.getAttribute("max")).toBe("2026-12-14");
        expect(input.hasAttribute("required")).toBe(true);
        today = "2026-12-15";
        input.focus();
        expect(input.getAttribute("max")).toBe("2026-12-15");
    });

    test("an ownLabel field draws its own label, hint and error; the editor draws none and passes their ids", async () => {
        const { createRawSnippet } = await import("svelte");
        const seen: RecordEditorCustomField<string>[] = [];
        const custom = createRawSnippet((get: () => RecordEditorCustomField<string>) => ({
            render: () => {
                const f = get();
                seen.push(f);
                return `<details open><summary id="${f.id}-summary">${f.label}</summary><textarea id="${f.id}"></textarea></details>`;
            },
        }));
        const own: RecordField<"outline">[] = [
            {
                key: "outline",
                kind: "custom",
                label: "Outline",
                hint: "One per row",
                ownLabel: true,
            },
        ];
        const { container, component } = render(RecordEditor, {
            props: {
                draft: loose(createRecordDraft(own, {})),
                label: "Edit",
                confirmLabel: "Done",
                cancelLabel: "Cancel",
                errorPrefix: "Error:",
                custom,
            },
        });
        const wrapper = container.querySelector('[data-key="outline"]')!;
        expect(wrapper.querySelector(".record-editor-label, .record-editor-hint")).toBeNull();
        expect(seen[0]).toMatchObject({
            label: "Outline",
            hint: "One per row",
            hintId: `${seen[0].id}-hint`,
            errorId: `${seen[0].id}-error`,
            errorPrefix: "Error:",
        });
        expect(
            (component as unknown as { reject: (e: object) => string }).reject({
                outline: "Too deep",
            }),
        ).toBe("outline");
        flushSync();
        expect(wrapper.querySelector(".record-editor-error")).toBeNull();
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(wrapper.querySelector("textarea")),
        );
    });

    test("ownLabel on a kind the editor draws is a defect", () => {
        expect(() =>
            createRecordDraft<"t">([{ key: "t", kind: "text", label: "T", ownLabel: true }], {}),
        ).toThrow(/only custom and list fields/);
    });

    test("reject shows a refused write's errors in field order and focuses the first", async () => {
        const { component, container } = setup();
        const editor = component as unknown as { reject: (e: object) => string | undefined };
        expect(editor.reject({ vision: "Refused", title: "Taken" })).toBe("title");
        flushSync();
        const errors = [...container.querySelectorAll(".record-editor-error")].map((e) =>
            e.textContent!.trim(),
        );
        expect(errors).toEqual(["Taken", "Refused"]);
        await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText("Title")));
        expect((screen.getByLabelText("Vision") as HTMLTextAreaElement).value).toBe("Saved");
    });
});

describe("visibleWhen (tasks.md P86-T6)", () => {
    const conditional: RecordField<"never" | "takes" | "medicine" | "notes">[] = [
        { key: "never", kind: "text", label: "Never", visibleWhen: () => false },
        {
            key: "takes",
            kind: "choice",
            label: "Do you take any medicines?",
            options: [
                { value: "", label: "Choose" },
                { value: "yes", label: "Yes" },
                { value: "no", label: "No" },
            ],
        },
        {
            key: "medicine",
            kind: "text",
            label: "Which medicine?",
            visibleWhen: (draft) => draft.takes === "yes",
            validate: required("Enter the medicine"),
        },
        { key: "notes", kind: "paragraph", label: "Notes" },
    ];
    const keys = () =>
        [...document.querySelectorAll<HTMLElement>("[data-key]")].map((el) => el.dataset.key);
    const medicine = () => document.querySelector<HTMLInputElement>('[data-key="medicine"] input')!;

    test("a follow-up appears in its place, keeps its draft while hidden, and leaves with its error", () => {
        const draft = createRecordDraft(conditional, {});
        const { component } = render(RecordEditor, {
            props: {
                draft: loose(draft),
                label: "Edit",
                confirmLabel: "Done",
                cancelLabel: "Cancel",
            },
        });
        void component;
        expect(keys()).toEqual(["takes", "notes"]);
        draft.change("takes", "yes");
        flushSync();
        expect(keys()).toEqual(["takes", "medicine", "notes"]);
        draft.confirm();
        flushSync();
        expect(document.querySelector(".record-editor-error")!.textContent).toContain(
            "Enter the medicine",
        );
        medicine().value = "Aspirin";
        medicine().dispatchEvent(new Event("input", { bubbles: true }));
        flushSync();
        draft.change("takes", "no");
        flushSync();
        expect(keys()).toEqual(["takes", "notes"]);
        expect(document.querySelector(".record-editor-error")).toBeNull();
        draft.change("takes", "yes");
        flushSync();
        expect(keys()).toEqual(["takes", "medicine", "notes"]);
        expect(medicine().value).toBe("Aspirin");
        expect(document.querySelector(".record-editor-error")).toBeNull();
    });

    test("focusFirst passes over a hidden first field", async () => {
        const draft = createRecordDraft(conditional, {});
        const { component } = render(RecordEditor, {
            props: {
                draft: loose(draft),
                label: "Edit",
                confirmLabel: "Done",
                cancelLabel: "Cancel",
            },
        });
        void component;
        component.focusFirst();
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(
                document.querySelector('[data-key="takes"] select'),
            ),
        );
    });
});

describe("readOnly on one field (tasks.md P86-T6)", () => {
    const locked: RecordField<"id" | "seen" | "status" | "langs" | "notes">[] = [
        {
            key: "id",
            kind: "text",
            label: "Identifier",
            hint: "Given by the clinic",
            readOnly: true,
        },
        { key: "seen", kind: "date", label: "Last seen", readOnly: true },
        {
            key: "status",
            kind: "choice",
            label: "Status",
            readOnly: true,
            options: [{ value: "open", label: "Open" }],
            unlistedLabel: (value) => `Retired: ${value}`,
        },
        {
            key: "langs",
            kind: "set",
            label: "Languages",
            readOnly: true,
            options: [
                { value: "cy", label: "Cymraeg", lang: "cy" },
                { value: "en", label: "English", lang: "en" },
            ],
        },
        { key: "notes", kind: "paragraph", label: "Notes" },
    ];
    const saved = { id: "A1", seen: "2026-12-01", status: "paused", langs: "cy" };

    test("shows the value as text named by its label, between fields that are still edited", async () => {
        const draft = createRecordDraft(locked, saved);
        const done = vi.fn();
        const { component } = render(RecordEditor, {
            props: {
                draft: loose(draft),
                label: "Edit",
                confirmLabel: "Done",
                cancelLabel: "Cancel",
                onconfirm: done,
            },
        });
        const field = (key: string) => document.querySelector<HTMLElement>(`[data-key="${key}"]`)!;
        const value = (key: string) =>
            field(key).querySelector<HTMLElement>(".record-editor-value")!;
        expect(document.querySelectorAll("input, select")).toHaveLength(0);
        expect(document.querySelectorAll("textarea")).toHaveLength(1);
        expect(field("id").hasAttribute("data-read-only")).toBe(true);
        expect(field("notes").hasAttribute("data-read-only")).toBe(false);
        expect(value("id").textContent).toBe("A1");
        expect(value("id").getAttribute("aria-labelledby")).toBe(
            `${value("id").id}-label ${value("id").id}`,
        );
        expect(document.getElementById(`${value("id").id}-label`)!.textContent).toBe("Identifier");
        expect(document.getElementById(`${value("id").id}-hint`)!.textContent!.trim()).toBe(
            "Given by the clinic",
        );
        expect(value("seen").textContent).toBe("2026-12-01");
        expect(value("status").textContent).toBe("Retired: paused");
        const items = [...value("langs").querySelectorAll("li")];
        expect(items.map((item) => [item.textContent, item.lang])).toEqual([["Cymraeg", "cy"]]);
        // A read-only date has no control to ask about unreadable input.
        draft.change("notes", "Seen");
        flushSync();
        document
            .querySelector("form")!
            .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        expect(done).toHaveBeenCalledWith({
            kind: "done",
            patch: { notes: "Seen" },
            base: { notes: "" },
        });
        component.focusFirst();
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(document.querySelector("textarea")),
        );
    });
});
