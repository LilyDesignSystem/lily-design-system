// readOnly (tasks.md P86-T6): labelled, selectable values, no controls, errors, counts or actions.
import { describe, expect, test, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/svelte";
import Harness from "./RecordEditorReadOnlyHarness.test.svelte";
import { createRecordDraft, required, type RecordDraft, type RecordField } from "./record-draft.js";

type Key = "nhs" | "name" | "notes" | "seen" | "status" | "old" | "langs" | "tags";
const fields: RecordField<Key>[] = [
    { key: "nhs", kind: "fixed", label: "NHS number" },
    {
        key: "name",
        kind: "text",
        label: "Full name",
        hint: "As on the record",
        characterCount: { max: 50 },
    },
    { key: "notes", kind: "paragraph", label: "Notes", validate: required("Enter notes") },
    { key: "seen", kind: "date", label: "Last seen" },
    {
        key: "status",
        kind: "choice",
        label: "Status",
        options: [
            { value: "active", label: "Active" },
            { value: "closed", label: "Closed" },
        ],
    },
    {
        key: "old",
        kind: "choice",
        label: "Old status",
        options: [{ value: "active", label: "Active" }],
        unlistedLabel: (value) => `Retired: ${value}`,
    },
    {
        key: "langs",
        kind: "set",
        label: "Languages",
        options: [
            { value: "cy", label: "Cymraeg", lang: "cy" },
            { value: "en", label: "English", lang: "en" },
            { value: "fr", label: "Français", lang: "fr" },
        ],
    },
    { key: "tags", kind: "custom", label: "Tags" },
];
const values = {
    nhs: "943 476 5919",
    name: "Ada Lovelace",
    notes: "",
    seen: "2026-12-01",
    status: "closed",
    old: "paused",
    langs: "cy\nfr",
    tags: "urgent",
};
const newDraft = () => createRecordDraft(fields, values) as unknown as RecordDraft<string>;

describe("readOnly", () => {
    test("shows each value as text named by its label, with no controls or actions", () => {
        const { container } = render(Harness, { props: { draft: newDraft() } });
        const form = container.querySelector("form.record-editor")!;
        expect(form.hasAttribute("data-read-only")).toBe(true);
        expect(container.querySelectorAll("input, textarea, select, button")).toHaveLength(0);
        expect(container.querySelector(".record-editor-actions")).toBeNull();
        const value = (key: string) =>
            container.querySelector(`[data-key="${key}"] .record-editor-value`) as HTMLElement;
        expect(value("nhs").textContent).toBe("943 476 5919");
        expect(value("name").textContent).toBe("Ada Lovelace");
        expect(value("seen").textContent).toBe("2026-12-01");
        expect(value("status").textContent).toBe("Closed");
        expect(value("old").textContent).toBe("Retired: paused");
        const label = container.querySelector(`#${value("name").id}-label`)!;
        expect(label.textContent).toBe("Full name");
        expect(value("name").getAttribute("aria-labelledby")).toBe(
            `${label.id} ${value("name").id}`,
        );
        expect(screen.getByText("As on the record").id).toBe(`${value("name").id}-hint`);
    });

    test("a set shows its chosen options as a list, each in its language", () => {
        const { container } = render(Harness, { props: { draft: newDraft() } });
        const list = container.querySelector('[data-key="langs"] ul.record-editor-value')!;
        const items = [...list.querySelectorAll("li")];
        expect(items.map((item) => item.textContent)).toEqual(["Cymraeg", "Français"]);
        expect(items.map((item) => item.lang)).toEqual(["cy", "fr"]);
        expect(list.getAttribute("aria-labelledby")).toBe(`${list.id}-label`);
    });

    test("a custom field is drawn by custom, told it is read-only", () => {
        const { container } = render(Harness, { props: { draft: newDraft() } });
        const drawn = container.querySelector('[data-key="tags"] .custom-drawn')!;
        expect(drawn.hasAttribute("data-read-only")).toBe(true);
        expect(drawn.textContent?.trim()).toBe("Tags: urgent");
    });

    test("no counter, error summary or confirm labels are needed, and Enter cannot confirm", async () => {
        // characterCount with no counter snippet, and no confirmLabel or cancelLabel: fine when read-only.
        const onconfirm = vi.fn();
        const oninvalid = vi.fn();
        const { container } = render(Harness, {
            props: {
                // No date field: confirm() would look for a date input, and read-only draws none.
                draft: createRecordDraft(
                    fields.filter((field) => field.kind !== "date"),
                    values,
                ) as unknown as RecordDraft<string>,
                onconfirm,
                oninvalid,
            },
        });
        await fireEvent.submit(container.querySelector("form")!);
        expect(onconfirm).not.toHaveBeenCalled();
        expect(oninvalid).not.toHaveBeenCalled();
        expect(container.querySelector(".record-editor-error")).toBeNull();
    });

    test("an editable editor still has its controls", () => {
        const { container } = render(Harness, {
            props: {
                draft: createRecordDraft(
                    fields.map(({ characterCount: _, ...field }) => field),
                    values,
                ) as unknown as RecordDraft<string>,
                readOnly: false,
            },
        });
        expect(container.querySelector("form")!.hasAttribute("data-read-only")).toBe(false);
        expect(screen.getByRole("textbox", { name: "Full name" })).toBeTruthy();
        expect(container.querySelector(".record-editor-value")).toBeNull();
    });
});
