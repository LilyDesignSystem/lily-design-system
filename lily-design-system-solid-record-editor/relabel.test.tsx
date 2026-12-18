import { describe, expect, test } from "vitest";
import { render, screen } from "./test-utils";
import userEvent from "@testing-library/user-event";
import { act } from "./test-act";
import { RecordEditor } from "./RecordEditor";
import { createRecordDraft, required, type RecordField } from "./record-draft";

const inLanguage = (label: string, message: string): RecordField<string>[] => [
    { key: "title", kind: "text", label, validate: required(message) },
    { key: "lead", kind: "text", label: label + " 2" },
];

describe("relabel: the same fields in another language (tasks.md P86-T6)", () => {
    test("the labels and errors are in the new words, and what was typed stays", async () => {
        const user = userEvent.setup();
        const draft = createRecordDraft(inLanguage("Title", "Enter a title"), { title: "One" });
        render(() => (
            <RecordEditor
                draft={draft}
                label="Edit"
                confirmLabel="Save"
                cancelLabel="Cancel"
            />
        ));
        await user.type(screen.getByRole("textbox", { name: "Title 2" }), "Sam");
        draft.change("title", "");
        await user.click(screen.getByRole("button", { name: "Save" }));
        expect(document.body.textContent).toContain("Enter a title");
        act(() => draft.relabel(inLanguage("Teitl", "Rhowch deitl")));
        expect(document.body.textContent).toContain("Rhowch deitl");
        expect(document.body.textContent).not.toContain("Enter a title");
        expect((screen.getByRole("textbox", { name: "Teitl 2" }) as HTMLInputElement).value).toBe(
            "Sam",
        );
        expect(
            (screen.getByRole("textbox", { name: "Teitl" }) as HTMLInputElement).getAttribute(
                "aria-invalid",
            ),
        ).toBe("true");
        expect(document.querySelectorAll("label")).toHaveLength(2);
        await user.type(screen.getByRole("textbox", { name: "Teitl 2" }), "my");
        expect(draft.draft.lead).toBe("Sammy");
    });
});
