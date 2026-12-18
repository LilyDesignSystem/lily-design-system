// RecordEditorFields (tasks.md P86-T6): the fields and errors alone, inside the consumer's own form.
import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { flushSync } from "svelte";
import RecordEditorFields from "./RecordEditorFields.svelte";
import Harness from "./RecordEditorFieldsHarness.test.svelte";
import { createRecordDraft, required, type RecordDraft, type RecordField } from "./record-draft.js";

type Key = "id" | "name" | "born" | "notes";
const fields: RecordField<Key>[] = [
    { key: "id", kind: "fixed", label: "Identifier" },
    { key: "name", kind: "text", label: "Name", validate: required("Enter the name") },
    { key: "born", kind: "date", label: "Date of birth", badInputMessage: "Enter a real date" },
    { key: "notes", kind: "paragraph", label: "Notes", validate: required("Enter notes") },
];
const loose = (draft: RecordDraft<Key>) => draft as unknown as RecordDraft<string>;
const setup = (props: Record<string, unknown> = {}, values = {}) => {
    const draft = createRecordDraft(fields, values);
    return { draft, ...render(RecordEditorFields, { props: { draft: loose(draft), ...props } }) };
};
const keys = (root: ParentNode) =>
    [...root.querySelectorAll<HTMLElement>("[data-key]")].map((field) => field.dataset.key);

describe("RecordEditorFields", () => {
    test("draws the fields with no form, buttons or summary; class and the rest go on the root", () => {
        const { container } = setup({ class: "mine", "data-step": "1" });
        expect(container.querySelector("form, button, .record-editor-actions")).toBeNull();
        const root = container.querySelector<HTMLElement>(".record-editor-fields")!;
        expect(root.className).toBe("record-editor-fields mine");
        expect(root.dataset.step).toBe("1");
        expect(keys(root)).toEqual(["id", "name", "born", "notes"]);
    });

    test("confirm shows the errors, focuses the first and returns the draft's result", async () => {
        const { component, draft } = setup();
        expect(component.confirm()).toMatchObject({ kind: "invalid", first: "name" });
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Name" })),
        );
        expect(screen.getByText("Enter the name")).toBeTruthy();
        draft.change("name", "Ada");
        draft.change("notes", "Seen");
        expect(component.confirm()).toEqual({
            kind: "done",
            patch: { name: "Ada", notes: "Seen" },
            base: { name: "", notes: "" },
        });
    });

    test("a date the browser cannot read is an error", () => {
        const { component } = setup({}, { name: "Ada", notes: "Seen" });
        const born = screen.getByLabelText("Date of birth") as HTMLInputElement;
        Object.defineProperty(born, "validity", { value: { badInput: true } });
        expect(component.badInput()).toEqual(["born"]);
        expect(component.confirm()).toMatchObject({ errors: { born: "Enter a real date" } });
    });

    test("reject shows a refused write's error and focuses it; focusFirst skips the fixed field", async () => {
        const { component } = setup();
        component.focusFirst();
        await vi.waitFor(() => expect(document.activeElement?.id).toBe(component.fieldId("name")));
        expect(component.reject({ notes: "Too long" })).toBe("notes");
        await vi.waitFor(() => expect(document.activeElement?.id).toBe(component.fieldId("notes")));
    });

    test("two on one draft share its values and errors, with no id twice, and the form sends once", async () => {
        const user = userEvent.setup();
        const draft = createRecordDraft(fields, { id: "7" });
        const ondone = vi.fn();
        const { container } = render(Harness, {
            props: {
                draft: loose(draft),
                left: ["id", "name"],
                right: ["notes", "name", "born"],
                ondone,
            },
        });
        expect(container.querySelectorAll("form")).toHaveLength(1);
        const roots = [...container.querySelectorAll(".record-editor-fields")];
        // Each in the draft's order, whatever order the list is in.
        expect(roots.map(keys)).toEqual([
            ["id", "name"],
            ["name", "born", "notes"],
        ]);
        const ids = [...container.querySelectorAll("[id]")].map((element) => element.id);
        expect(new Set(ids).size).toBe(ids.length);
        const [first, second] = screen.getAllByRole("textbox", { name: "Name" });
        await user.type(first, "Ada");
        expect((second as HTMLInputElement).value).toBe("Ada");
        await user.keyboard("{Enter}");
        expect(ondone).not.toHaveBeenCalled();
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Notes" })),
        );
        await user.keyboard("Seen");
        await user.click(screen.getByRole("button", { name: "Send" }));
        expect(ondone).toHaveBeenCalledExactlyOnceWith({ name: "Ada", notes: "Seen" });
    });

    test("idPrefix starts every id", () => {
        const { component, container } = setup({ idPrefix: "visit" });
        flushSync();
        expect(component.fieldId("name")).toBe("visit-name");
        expect(container.querySelector("#visit-name")?.tagName).toBe("INPUT");
    });

    test("fields naming something that is not a field is a defect", () => {
        expect(() => setup({ fields: ["name", "nope"] })).toThrow(/"nope"/);
    });
});
