import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import RecordEditor from "./RecordEditor.svelte";
import { createRecordDraft, required, type RecordDraft, type RecordField } from "./record-draft.js";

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
