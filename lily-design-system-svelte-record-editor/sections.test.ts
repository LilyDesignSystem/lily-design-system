// Sections (tasks.md P86-T6): fields grouped under a legend, optionally collapsible; the draft knows nothing of them.
import { afterEach, describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/svelte";
import { flushSync } from "svelte";
import RecordEditor from "./RecordEditor.svelte";
import { createRecordDraft, required, type RecordDraft, type RecordField } from "./record-draft.js";
import type { RecordEditorSection } from "./record-draft.js";

type Key = "name" | "born" | "takes" | "medicine" | "notes";
const fields: RecordField<Key>[] = [
    { key: "name", kind: "text", label: "Name" },
    { key: "born", kind: "date", label: "Date of birth" },
    {
        key: "takes",
        kind: "choice",
        label: "Do you take any medicines?",
        options: [
            { value: "", label: "Choose" },
            { value: "yes", label: "Yes" },
        ],
    },
    {
        key: "medicine",
        kind: "text",
        label: "Which medicine?",
        visibleWhen: (draft) => draft.takes === "yes",
        validate: required("Enter the medicine"),
    },
    { key: "notes", kind: "paragraph", label: "Notes", validate: required("Enter notes") },
];
const sections: RecordEditorSection<Key>[] = [
    { key: "person", legend: "About the person", fields: ["name", "born"] },
    { key: "medicines", legend: "Medicines", fields: ["takes", "medicine"], collapsible: true },
    { key: "more", legend: "More", fields: ["notes"], collapsible: true },
];
const loose = (draft: RecordDraft<Key>) => draft as unknown as RecordDraft<string>;
function setup(props: Record<string, unknown> = {}, values: Partial<Record<Key, string>> = {}) {
    const draft = createRecordDraft(fields, values);
    const result = render(RecordEditor, {
        props: {
            draft: loose(draft),
            label: "Visit",
            confirmLabel: "Done",
            cancelLabel: "Cancel",
            sections,
            ...props,
        },
    });
    const section = (key: string) =>
        result.container.querySelector<HTMLDetailsElement>(`[data-section="${key}"]`)!;
    return { draft, section, ...result };
}
afterEach(() => vi.restoreAllMocks());

describe("sections", () => {
    test("a plain section is a fieldset named by its legend; a collapsible one a closed details", () => {
        const { section, container } = setup();
        expect(section("person").tagName).toBe("FIELDSET");
        expect(screen.getByRole("group", { name: "About the person" })).toBe(section("person"));
        expect(section("medicines").tagName).toBe("DETAILS");
        expect(section("medicines").open).toBe(false);
        expect(section("medicines").querySelector("summary")!.textContent).toBe("Medicines");
        const body = section("medicines").querySelector('[role="group"]')!;
        expect(body.getAttribute("aria-labelledby")).toBe(
            section("medicines").querySelector("summary")!.id,
        );
        const keys = [...container.querySelectorAll<HTMLElement>("[data-key]")].map(
            (field) => field.dataset.key,
        );
        expect(keys).toEqual(["name", "born", "takes", "notes"]);
    });

    test("open starts a collapsible section open", () => {
        const { section } = setup({
            sections: sections.map((each) => ({ ...each, open: each.key === "more" })),
        });
        expect(section("more").open).toBe(true);
        expect(section("medicines").open).toBe(false);
    });

    test("an invalid confirmation opens every section with an error and focuses the first", async () => {
        const { section, draft } = setup({}, { takes: "yes" });
        screen.getByRole("button", { name: "Done" }).click();
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(screen.getByLabelText("Which medicine?")),
        );
        expect(section("medicines").open).toBe(true);
        expect(section("more").open).toBe(true);
        expect(section("medicines").hasAttribute("data-invalid")).toBe(true);
        expect(section("person").hasAttribute("data-invalid")).toBe(false);
        // Closed again by the person, it keeps its draft and its error.
        section("medicines").open = false;
        draft.change("medicine", "Aspirin");
        flushSync();
        expect(section("medicines").open).toBe(false);
        expect(section("medicines").hasAttribute("data-invalid")).toBe(true);
        expect(draft.draft.medicine).toBe("Aspirin");
    });

    test("focusField and a refused write open the section they need", async () => {
        const { section, component } = setup({}, { notes: "Seen" });
        component.focusField("takes");
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(
                screen.getByLabelText("Do you take any medicines?"),
            ),
        );
        expect(section("medicines").open).toBe(true);
        expect(section("more").open).toBe(false);
        component.reject({ notes: "Too long" });
        await vi.waitFor(() => expect(document.activeElement).toBe(screen.getByLabelText("Notes")));
        expect(section("more").open).toBe(true);
    });

    test("a section whose every field is hidden is not drawn", () => {
        const { section, draft } = setup({
            sections: [
                { key: "a", legend: "A", fields: ["name", "born", "takes"] },
                { key: "b", legend: "B", fields: ["medicine"] },
                { key: "c", legend: "C", fields: ["notes"] },
            ],
        });
        expect(section("b")).toBeNull();
        draft.change("takes", "yes");
        flushSync();
        expect(section("b")).not.toBeNull();
    });

    test.each([
        ["leaves out", sections.slice(0, 2), /"notes"/],
        ["repeats", [...sections, { key: "x", legend: "X", fields: ["name"] }], /"name"/],
        ["reorders", [sections[1], sections[0], sections[2]], /"name"/],
        ["invents", [...sections, { key: "x", legend: "X", fields: ["nope"] }], /"nope"/],
        ["shares a key", [{ ...sections[0], key: "more" }, sections[1], sections[2]], /"more"/],
    ])("a list that %s is a defect", (_, bad, message) => {
        expect(() => setup({ sections: bad })).toThrow(message as RegExp);
    });
});
