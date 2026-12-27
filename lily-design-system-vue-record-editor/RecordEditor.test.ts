import { beforeEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/vue";
import userEvent from "@testing-library/user-event";
import { defineComponent, h, nextTick, ref } from "vue";
import RecordEditor from "./RecordEditor.vue";
import {
    createRecordDraft,
    required,
    type RecordDraft,
    type RecordField,
    type RecordEditorCustomField,
} from "./record-draft";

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
    const result = render(RecordEditor, {
        props: {
            draft: loose(draft),
            label: "Edit roadmap",
            confirmLabel: "Done",
            cancelLabel: "Cancel",
            ...props,
        },
    });
    const events = (name: string) => (result.emitted()[name] ?? []) as unknown[][];
    return { draft, events, ...result };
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
        const { events } = setup();
        await user.clear(screen.getByRole("textbox", { name: "Vision" }));
        await user.click(screen.getByRole("checkbox", { name: "Board one" }));
        await user.click(screen.getByRole("button", { name: "Done" }));
        expect(events("confirm")[0][0]).toEqual({
            kind: "done",
            patch: { vision: "", organisations: "o1\no2" },
            base: { vision: "Saved", organisations: "o2" },
        });
    });

    test("an invalid confirmation links the error and focuses the first invalid field", async () => {
        const user = userEvent.setup();
        const { events } = setup();
        const title = screen.getByRole("textbox", { name: "Title" });
        await user.clear(title);
        await user.click(screen.getByRole("button", { name: "Done" }));
        expect(events("confirm")).toHaveLength(0);
        expect(events("invalid")[0][0]).toEqual(
            expect.objectContaining({ kind: "invalid", first: "title" }),
        );
        await vi.waitFor(() => expect(document.activeElement).toBe(title));
        expect(title.getAttribute("aria-invalid")).toBe("true");
        const error = screen.getByText("Enter a title");
        expect(title.getAttribute("aria-describedby")).toContain(error.id);
        // Not a live region: focus reads it, once.
        expect(error.closest("[aria-live], [role=alert]")).toBeNull();
    });

    test("focus reaches the invalid field after its error is linked, so it is read with the error", async () => {
        const user = userEvent.setup();
        setup();
        const title = screen.getByRole("textbox", { name: "Title" });
        await user.clear(title);
        const describedAtFocus: (string | null)[] = [];
        title.addEventListener("focus", () =>
            describedAtFocus.push(title.getAttribute("aria-describedby")),
        );
        await user.click(screen.getByRole("button", { name: "Done" }));
        await vi.waitFor(() => expect(describedAtFocus).toHaveLength(1));
        expect(describedAtFocus[0]).toContain(screen.getByText("Enter a title").id);
    });

    test("Enter in a text field confirms", async () => {
        const user = userEvent.setup();
        const { events } = setup();
        await user.type(screen.getByRole("textbox", { name: "Title" }), "!{Enter}");
        expect(events("confirm")[0][0]).toEqual(
            expect.objectContaining({ patch: { title: "Records!" } }),
        );
    });

    test("Cancel discards only this draft", async () => {
        const user = userEvent.setup();
        const { draft, events } = setup();
        await user.type(screen.getByRole("textbox", { name: "Title" }), " more");
        await user.click(screen.getByRole("button", { name: "Cancel" }));
        expect(events("cancel")).toHaveLength(1);
        expect(draft.draft.title).toBe("Records");
        expect((screen.getByRole("textbox", { name: "Title" }) as HTMLInputElement).value).toBe(
            "Records",
        );
    });

    test("busy ignores confirm and cancel by keyboard and pointer, and keeps the buttons focusable", async () => {
        const user = userEvent.setup();
        const { events } = setup({ busy: true });
        const done = screen.getByRole("button", { name: "Done" });
        expect(done.hasAttribute("disabled")).toBe(false);
        expect(done.getAttribute("aria-disabled")).toBe("true");
        expect(screen.getByRole("form").getAttribute("aria-busy")).toBe("true");
        await user.click(done);
        done.focus();
        await user.keyboard("{Enter}");
        await user.click(screen.getByRole("button", { name: "Cancel" }));
        expect(events("confirm")).toHaveLength(0);
        expect(events("cancel")).toHaveLength(0);
        expect(document.activeElement).toBe(screen.getByRole("button", { name: "Cancel" }));
    });

    test("a change from outside the form (draft.change) shows in the control", async () => {
        const { draft } = setup();
        draft.change("title", "From code");
        await nextTick();
        expect((screen.getByRole("textbox", { name: "Title" }) as HTMLInputElement).value).toBe(
            "From code",
        );
    });

    test("an actions slot replaces the buttons and needs no labels", () => {
        const draft = createRecordDraft(fields, values);
        const { container } = render(RecordEditor, {
            props: { draft: loose(draft), label: "Edit" },
            slots: { actions: '<p class="mine">mine</p>' },
        });
        expect(container.querySelector(".mine")).toBeTruthy();
        expect(container.querySelector(".record-editor-actions")).toBeNull();
    });

    test("the custom slot draws a list field, with describedBy under its own name", () => {
        const draft = createRecordDraft<"tags">(
            [{ key: "tags", kind: "list", label: "Tags", hint: "One per line" }],
            { tags: "a\nb" },
        );
        render(RecordEditor, {
            props: {
                draft: loose(draft),
                label: "Edit",
                confirmLabel: "Done",
                cancelLabel: "Cancel",
            },
            slots: {
                custom: (field: { id: string; value: string; describedBy?: string }) =>
                    h("textarea", {
                        id: field.id,
                        value: field.value,
                        "aria-describedby": field.describedBy,
                    }),
            },
        });
        const tags = screen.getByRole("textbox", { name: "Tags" }) as HTMLTextAreaElement;
        expect(tags.value).toBe("a\nb");
        expect(screen.getByText("One per line").id).toBe(tags.getAttribute("aria-describedby"));
    });

    test("cancel and reset clear what a custom field holds but its value does not", async () => {
        const user = userEvent.setup();
        const draft = createRecordDraft<"born">(
            [{ key: "born", kind: "custom", label: "Born" }],
            {},
        );
        render(RecordEditor, {
            props: {
                draft: loose(draft),
                label: "Edit",
                confirmLabel: "Done",
                cancelLabel: "Cancel",
            },
            slots: { custom: (field: { id: string }) => h("input", { id: field.id }) },
        });
        const born = () => screen.getByRole("textbox", { name: "Born" }) as HTMLInputElement;
        await user.type(born(), "31");
        await user.click(screen.getByRole("button", { name: "Done" }));
        expect(born().value).toBe("31");
        await user.click(screen.getByRole("button", { name: "Cancel" }));
        expect(born().value).toBe("");
        await user.type(born(), "30");
        draft.reset({});
        await nextTick();
        expect(born().value).toBe("");
    });

    test("focusFirst, exposed, skips the fixed field", async () => {
        const draft = createRecordDraft(fields, values);
        const editor = ref<{ focusFirst(): void }>();
        render(
            defineComponent({
                setup: () => () =>
                    h(RecordEditor, {
                        ref: editor,
                        draft: loose(draft),
                        label: "Edit",
                        confirmLabel: "Done",
                        cancelLabel: "Cancel",
                    }),
            }),
        );
        editor.value!.focusFirst();
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Title" })),
        );
    });

    test("a custom field with no slot to draw it is a defect", () => {
        const draft = createRecordDraft<"tags">([{ key: "tags", kind: "list", label: "Tags" }], {});
        // Vue reports the thrown setup error; keep the output clean.
        const quiet = vi.spyOn(console, "warn").mockImplementation(() => {});
        expect(() =>
            render(RecordEditor, {
                props: {
                    draft: loose(draft),
                    label: "Edit",
                    confirmLabel: "Done",
                    cancelLabel: "Cancel",
                },
            }),
        ).toThrow(/no custom slot/);
        quiet.mockRestore();
    });

    test("ships no style and no English", () => {
        const { container } = setup();
        expect(container.querySelector("style, [style]")).toBeNull();
        expect(container.textContent).not.toMatch(/\b(Save|Submit|Required|Error)\b/);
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
    // An earlier test's editor fails to mount and leaves its field behind.
    beforeEach(() => document.body.replaceChildren());
    const keys = () =>
        [...document.querySelectorAll<HTMLElement>("[data-key]")].map((el) => el.dataset.key);
    const medicine = () => document.querySelector<HTMLInputElement>('[data-key="medicine"] input')!;

    test("a follow-up appears in its place, keeps its draft while hidden, and leaves with its error", async () => {
        const draft = createRecordDraft(conditional, {});
        const editor = ref<{ focusFirst(): void }>();
        render(
            defineComponent({
                setup: () => () =>
                    h(RecordEditor, {
                        ref: editor,
                        draft: loose(draft),
                        label: "Edit",
                        confirmLabel: "Done",
                        cancelLabel: "Cancel",
                    }),
            }),
        );
        expect(keys()).toEqual(["takes", "notes"]);
        draft.change("takes", "yes");
        await nextTick();
        expect(keys()).toEqual(["takes", "medicine", "notes"]);
        draft.confirm();
        await nextTick();
        // Field's hooks beside the editor's own, so every theme's Field rules, spacing included, style it (P93-T3).
        const invalid = document.querySelector('[data-key="medicine"]')!;
        expect(invalid.className).toBe("field record-editor-field");
        // The themes space the fields through this wrapper, and can pin the actions outside it.
        expect(invalid.parentElement!.className).toBe("record-editor-fields");
        expect(document.querySelector(".record-editor-fields .record-editor-actions")).toBeNull();
        expect(invalid.querySelector("label")!.className).toBe("field-label record-editor-label");
        expect(invalid.querySelector("p")!.className).toBe("field-error record-editor-error");
        expect(document.querySelector(".record-editor-error")!.textContent).toContain(
            "Enter the medicine",
        );
        medicine().value = "Aspirin";
        medicine().dispatchEvent(new Event("input", { bubbles: true }));
        await nextTick();
        draft.change("takes", "no");
        await nextTick();
        expect(keys()).toEqual(["takes", "notes"]);
        expect(document.querySelector(".record-editor-error")).toBeNull();
        draft.change("takes", "yes");
        await nextTick();
        expect(keys()).toEqual(["takes", "medicine", "notes"]);
        expect(medicine().value).toBe("Aspirin");
        expect(document.querySelector(".record-editor-error")).toBeNull();
    });

    test("focusFirst passes over a hidden first field", async () => {
        const draft = createRecordDraft(conditional, {});
        const editor = ref<{ focusFirst(): void }>();
        render(
            defineComponent({
                setup: () => () =>
                    h(RecordEditor, {
                        ref: editor,
                        draft: loose(draft),
                        label: "Edit",
                        confirmLabel: "Done",
                        cancelLabel: "Cancel",
                    }),
            }),
        );
        editor.value!.focusFirst();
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
        document.body.replaceChildren(); // An earlier test leaves its failed editor behind.
        const draft = createRecordDraft(locked, saved);
        const done = vi.fn();
        const editor = ref<{ focusFirst(): void }>();
        render(
            defineComponent({
                setup: () => () =>
                    h(RecordEditor, {
                        ref: editor,
                        draft: loose(draft),
                        label: "Edit",
                        confirmLabel: "Done",
                        cancelLabel: "Cancel",
                        onConfirm: done,
                    }),
            }),
        );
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
        expect(field("id").className).toBe("field record-editor-field");
        expect(field("id").querySelector("p")!.className).toBe(
            "field-description record-editor-hint",
        );
        expect(value("seen").textContent).toBe("2026-12-01");
        expect(value("status").textContent).toBe("Retired: paused");
        const items = [...value("langs").querySelectorAll("li")];
        expect(items.map((item) => [item.textContent, item.lang])).toEqual([["Cymraeg", "cy"]]);
        // A read-only date has no control to ask about unreadable input.
        draft.change("notes", "Seen");
        await nextTick();
        document
            .querySelector("form")!
            .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        expect(done).toHaveBeenCalledWith({
            kind: "done",
            patch: { notes: "Seen" },
            base: { notes: "" },
        });
        editor.value!.focusFirst();
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(document.querySelector("textarea")),
        );
    });
});

describe("an error of the form as a whole (tasks.md P86-T6)", () => {
    test("is shown above the fields and takes focus, before any field's own error", async () => {
        const draft = createRecordDraft<"tel" | "email">(
            [
                { key: "tel", kind: "text", label: "Telephone" },
                { key: "email", kind: "text", label: "Email" },
            ],
            {},
            {
                validate: ({ tel, email }) =>
                    tel === "" && email === "" ? "Enter a telephone number or an email" : undefined,
            },
        );
        const editor = ref<{
            reject(errors: Record<string, string>, formErrors?: string): string | undefined;
        }>();
        render(
            defineComponent({
                setup: () => () =>
                    h(RecordEditor, {
                        ref: editor,
                        draft: loose(draft),
                        label: "Edit",
                        confirmLabel: "Done",
                        cancelLabel: "Cancel",
                    }),
            }),
        );
        const box = () => document.querySelector<HTMLElement>(".record-editor-error-summary");
        expect(box()).toBeNull();
        document
            .querySelector("form")!
            .dispatchEvent(new Event("submit", { bubbles: true, cancelable: true }));
        await vi.waitFor(() => expect(box()).not.toBeNull());
        await vi.waitFor(() => expect(document.activeElement).toBe(box()));
        expect(box()!.tabIndex).toBe(-1);
        expect(box()!.querySelector(".record-editor-error")!.textContent!.trim()).toBe(
            "Enter a telephone number or an email",
        );
        expect(box()!.nextElementSibling!.className).toBe("record-editor-fields");
        editor.value!.reject({ email: "Taken" }, "Somebody else has changed this record");
        await vi.waitFor(() =>
            expect(
                [...box()!.querySelectorAll("p")].map((message) => message.textContent!.trim()),
            ).toEqual(["Somebody else has changed this record"]),
        );
        await vi.waitFor(() => expect(document.activeElement).toBe(box()));
        editor.value!.reject({ email: "Taken" });
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(document.querySelectorAll("input")[1]),
        );
        expect(box()).toBeNull();
    });
});

describe("ownLabel and errorPrefix (tasks.md P85-T4)", () => {
    test("an ownLabel field draws its own label, hint and error; the editor draws none and passes their ids", async () => {
        const draft = createRecordDraft<"outline">(
            [
                {
                    key: "outline",
                    kind: "custom",
                    label: "Outline",
                    hint: "One per row",
                    ownLabel: true,
                },
            ],
            {},
        );
        const seen: RecordEditorCustomField<"outline">[] = [];
        const editor = ref<{ reject(errors: Record<string, string>): string | undefined }>();
        render(
            defineComponent({
                setup: () => () =>
                    h(
                        RecordEditor,
                        {
                            ref: editor,
                            draft: loose(draft),
                            label: "Edit",
                            confirmLabel: "Done",
                            cancelLabel: "Cancel",
                            errorPrefix: "Error:",
                        },
                        {
                            custom: (field: RecordEditorCustomField<"outline">) => {
                                seen.push(field);
                                return h("textarea", { id: field.id });
                            },
                        },
                    ),
            }),
        );
        const wrapper = document.querySelector('[data-key="outline"]')!;
        expect(wrapper.querySelector(".record-editor-label, .record-editor-hint")).toBeNull();
        const id = wrapper.querySelector("textarea")!.id;
        expect(seen[0]).toMatchObject({
            label: "Outline",
            hint: "One per row",
            hintId: `${id}-hint`,
            errorId: `${id}-error`,
            errorPrefix: "Error:",
        });
        expect(editor.value!.reject({ outline: "Too deep" })).toBe("outline");
        await nextTick();
        expect(wrapper.querySelector(".record-editor-error")).toBeNull();
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(wrapper.querySelector("textarea")),
        );
    });

    test("errorPrefix is put before each error, in its own span, and described by the control", async () => {
        const user = userEvent.setup();
        setup({ errorPrefix: "Gwall:" });
        await user.clear(screen.getByRole("textbox", { name: "Title" }));
        await user.click(screen.getByRole("button", { name: "Done" }));
        const title = screen.getByRole("textbox", { name: "Title" });
        const error = document.querySelector('[data-key="title"] .record-editor-error')!;
        expect(error.querySelector(".record-editor-error-prefix")!.textContent).toBe("Gwall:");
        expect(error.textContent!.replace(/\s+/g, " ").trim()).toBe("Gwall: Enter a title");
        expect(title.getAttribute("aria-describedby")).toContain(error.id);
    });
});
