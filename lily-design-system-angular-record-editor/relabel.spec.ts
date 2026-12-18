import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";
import { RecordEditor } from "./record-editor.component";
import { createRecordDraft, required, type RecordField } from "./record-draft";

const inLanguage = (label: string, message: string): RecordField<string>[] => [
    { key: "title", kind: "text", label, validate: required(message) },
    { key: "lead", kind: "text", label: label + " 2" },
];
const box = (name: string) => {
    const label = [...document.querySelectorAll("label")].find(
        (l) => l.textContent!.trim() === name,
    )!;
    return document.getElementById(label.htmlFor) as HTMLInputElement;
};
const type = (name: string, text: string) => {
    box(name).value += text;
    box(name).dispatchEvent(new Event("input", { bubbles: true }));
};
const save = () => document.querySelector("form")!.requestSubmit();

describe("relabel: the same fields in another language (tasks.md P86-T6)", () => {
    test("the labels and errors are in the new words, and what was typed stays", async () => {
        const draft = createRecordDraft(inLanguage("Title", "Enter a title"), { title: "One" });
        const fixture = TestBed.createComponent(RecordEditor);
        for (const [name, value] of Object.entries({
            draft,
            label: "Edit",
            confirmLabel: "Save",
            cancelLabel: "Cancel",
        }))
            fixture.componentRef.setInput(name, value);
        fixture.detectChanges();
        type("Title 2", "Sam");
        draft.change("title", "");
        save();
        fixture.detectChanges();
        expect(document.body.textContent).toContain("Enter a title");
        draft.relabel(inLanguage("Teitl", "Rhowch deitl"));
        fixture.detectChanges();
        expect(document.body.textContent).toContain("Rhowch deitl");
        expect(document.body.textContent).not.toContain("Enter a title");
        expect(box("Teitl 2").value).toBe("Sam");
        expect(box("Teitl").getAttribute("aria-invalid")).toBe("true");
        expect(document.querySelectorAll("label")).toHaveLength(2);
        type("Teitl 2", "my");
        expect(draft.draft.lead).toBe("Sammy");
    });
});
