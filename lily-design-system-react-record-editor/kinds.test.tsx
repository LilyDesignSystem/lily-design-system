import { describe, expect, test } from "vitest";
import { act, fireEvent, render } from "@testing-library/react";
import { RecordEditor } from "./RecordEditor";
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

describe("numbers, times, checkboxes and contact details (tasks.md P86-T6)", () => {
    test("each kind is the browser's own control, named by its label, and the patch says what changed", async () => {
        const draft = createRecordDraft(
            fields,
            toValues(fields, { dose: 2, email: "a@example.org", agree: false }),
        );
        render(
            <RecordEditor
                draft={draft}
                label="Edit"
                confirmLabel="Save"
                cancelLabel="Cancel"
            />,
        );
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

        act(() => document.querySelector("form")!.requestSubmit());
        await act(async () => {});
        const agree = byKey("agree");
        expect(agree.getAttribute("aria-invalid")).toBe("true");
        expect(
            agree
                .getAttribute("aria-describedby")!
                .split(" ")
                .map((id) => document.getElementById(id)!.textContent!.trim()),
        ).toEqual(["You can change your mind", "Tick to agree"]);
        expect(document.activeElement).toBe(agree);

        act(() => agree.click());
        await act(async () => {});
        fireEvent.change(byKey("dose"), { target: { value: "0.5" } });
        await act(async () => {});
        expect([agree.checked, byKey("dose").value]).toEqual([true, "0.5"]);
        const result = draft.confirm();
        expect(result.kind === "done" && toRecord(fields, result.patch)).toEqual({
            dose: 0.5,
            agree: true,
        });

        act(() => draft.cancel());
        await act(async () => {});
        expect([byKey("agree").checked, byKey("dose").value]).toEqual([false, "2"]);
    });

    test("half a number is left in its box while it is typed", async () => {
        const draft = createRecordDraft(fields, { dose: "2" });
        render(
            <RecordEditor
                draft={draft}
                label="Edit"
                confirmLabel="Save"
                cancelLabel="Cancel"
            />,
        );
        // What a browser does with "-": the box shows it, and its value reads as blank. Writing that blank back would wipe it.
        const box = byKey("dose");
        const written: string[] = [];
        Object.defineProperty(box, "value", {
            configurable: true,
            get: () => "",
            set: (text: string) => written.push(text),
        });
        act(() => void box.dispatchEvent(new Event("input", { bubbles: true })));
        await act(async () => {});
        expect(draft.draft.dose).toBe("");
        expect(written).toEqual([]);
    });

    test("a cancel clears half a number", async () => {
        const draft = createRecordDraft(fields, {});
        render(
            <RecordEditor
                draft={draft}
                label="Edit"
                confirmLabel="Save"
                cancelLabel="Cancel"
            />,
        );
        // Blank to the draft, and "-" in the box: a cancel changes no value, so it has to clear the box itself.
        const box = byKey("dose");
        const written: string[] = [];
        Object.defineProperty(box, "validity", { value: { badInput: true } });
        Object.defineProperty(box, "value", {
            configurable: true,
            get: () => "",
            set: (text: string) => written.push(text),
        });
        act(() => draft.cancel());
        await act(async () => {});
        expect(written).toEqual([""]);
    });
});
