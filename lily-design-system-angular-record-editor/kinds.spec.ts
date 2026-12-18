import { TestBed } from "@angular/core/testing";
import { describe, expect, test } from "vitest";
import { RecordEditor } from "./record-editor.component";
import { createRecordDraft, required, toRecord, toValues, type RecordField } from "./record-draft";

const fields: RecordField<string>[] = [
    { key: "dose", kind: "number", label: "Dose", badInputMessage: "Enter a number" },
    { key: "half", kind: "number", label: "Half doses", attributes: { step: "0.5" } },
    { key: "at", kind: "time", label: "Time" },
    { key: "email", kind: "email", label: "Email", attributes: { autocomplete: "email" } },
    { key: "site", kind: "url", label: "Website" },
    { key: "phone", kind: "tel", label: "Telephone" },
    {
        key: "agree",
        kind: "checkbox",
        label: "I agree",
        hint: "You can change your mind",
        validate: required("Tick to agree"),
    },
];
const byKey = (key: string) =>
    document.querySelector<HTMLInputElement>('[data-key="' + key + '"] input')!;
const type = (key: string, text: string) => {
    byKey(key).value = text;
    byKey(key).dispatchEvent(new Event("input", { bubbles: true }));
};

describe("numbers, times, checkboxes and contact details (tasks.md P86-T6)", () => {
    test("each kind is the browser's own control, named by its label, and the patch says what changed", async () => {
        const draft = createRecordDraft(
            fields,
            toValues(fields, { dose: 2, email: "a@example.org", agree: false }),
        );
        const fixture = TestBed.createComponent(RecordEditor);
        for (const [name, value] of Object.entries({
            draft,
            label: "Edit",
            confirmLabel: "Save",
            cancelLabel: "Cancel",
        }))
            fixture.componentRef.setInput(name, value);
        fixture.detectChanges();
        expect(fields.map(({ key }) => byKey(key).type)).toEqual([
            "number",
            "number",
            "time",
            "email",
            "url",
            "tel",
            "checkbox",
        ]);
        expect(fields.map(({ key }) => byKey(key).labels![0].textContent!.trim())).toEqual(
            fields.map(({ label }) => label),
        );
        expect([
            byKey("dose").value,
            byKey("dose").step,
            byKey("half").step,
            byKey("at").getAttribute("step"),
        ]).toEqual(["2", "any", "0.5", null]);
        expect(document.querySelectorAll("label")).toHaveLength(7);

        document.querySelector("form")!.requestSubmit();
        fixture.detectChanges();
        const agree = byKey("agree");
        expect(agree.getAttribute("aria-invalid")).toBe("true");
        expect(
            agree
                .getAttribute("aria-describedby")!
                .split(" ")
                .map((id) => document.getElementById(id)!.textContent!.trim()),
        ).toEqual(["You can change your mind", "Tick to agree"]);
        expect(document.activeElement).toBe(agree);

        agree.click();
        fixture.detectChanges();
        type("dose", "0.5");
        fixture.detectChanges();
        expect([agree.checked, byKey("dose").value]).toEqual([true, "0.5"]);
        const result = draft.confirm();
        expect(result.kind === "done" && toRecord(fields, result.patch)).toEqual({
            dose: 0.5,
            agree: true,
        });

        draft.cancel();
        fixture.detectChanges();
        expect([byKey("agree").checked, byKey("dose").value]).toEqual([false, "2"]);
    });

    test("half a number is left in its box while it is typed", async () => {
        const draft = createRecordDraft(fields, { dose: "2" });
        const fixture = TestBed.createComponent(RecordEditor);
        for (const [name, value] of Object.entries({
            draft,
            label: "Edit",
            confirmLabel: "Save",
            cancelLabel: "Cancel",
        }))
            fixture.componentRef.setInput(name, value);
        fixture.detectChanges();
        // What a browser does with "-": the box shows it, and its value reads as blank. Writing that blank back would wipe it.
        const box = byKey("dose");
        const written: string[] = [];
        Object.defineProperty(box, "value", {
            configurable: true,
            get: () => "",
            set: (text: string) => written.push(text),
        });
        box.dispatchEvent(new Event("input", { bubbles: true }));
        fixture.detectChanges();
        expect(draft.draft.dose).toBe("");
        expect(written).toEqual([]);
    });

    test("a cancel clears half a number", async () => {
        const draft = createRecordDraft(fields, {});
        const fixture = TestBed.createComponent(RecordEditor);
        for (const [name, value] of Object.entries({
            draft,
            label: "Edit",
            confirmLabel: "Save",
            cancelLabel: "Cancel",
        }))
            fixture.componentRef.setInput(name, value);
        fixture.detectChanges();
        // Blank to the draft, and "-" in the box: a cancel changes no value, so it has to clear the box itself.
        const box = byKey("dose");
        const written: string[] = [];
        Object.defineProperty(box, "validity", { value: { badInput: true } });
        Object.defineProperty(box, "value", {
            configurable: true,
            get: () => "",
            set: (text: string) => written.push(text),
        });
        draft.cancel();
        fixture.detectChanges();
        expect(written).toEqual([""]);
    });
});
