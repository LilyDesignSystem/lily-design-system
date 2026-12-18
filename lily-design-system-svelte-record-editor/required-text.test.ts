// A field that must be answered says so before it is got wrong (tasks.md P86-T10).
import { expect, test } from "vitest";
import { render, screen } from "@testing-library/svelte";
import RecordEditor from "./RecordEditor.svelte";
import { createRecordDraft, type RecordField } from "./record-draft.js";

const yesNo = [
    { value: "y", label: "Yes" },
    { value: "n", label: "No" },
];
const setup = (given: Record<string, string>, _values: object, some: RecordField<string>[]) =>
    render(RecordEditor, {
        props: {
            draft: createRecordDraft(some, {}),
            label: "Edit",
            confirmLabel: "Done",
            cancelLabel: "Cancel",
            ...given,
        },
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
