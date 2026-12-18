import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { describe, expect, test, vi } from "vitest";
import RecordEditor from "./RecordEditor.svelte";
import RecordEditorFields from "./RecordEditorFields.svelte";
import { createRecordDraft, type RecordField } from "./record-draft.js";

const fields: RecordField<string>[] = [
    { key: "name", kind: "text", label: "Name" },
    {
        key: "hours",
        kind: "group",
        label: "Opening hours",
        hint: "On weekdays",
        validate: (_value, { draft }) => (draft.end <= draft.start ? "Must end later" : undefined),
    },
    { key: "start", kind: "time", label: "From", partOf: "hours" },
    { key: "end", kind: "time", label: "To", partOf: "hours" },
];
const values = { start: "09:00", end: "17:00" };
const props = { label: "Edit", confirmLabel: "Save", cancelLabel: "Cancel" };

const box = (name: string) => screen.getByLabelText<HTMLInputElement>(name);
const described = (element: HTMLElement) =>
    (element.getAttribute("aria-describedby") ?? "")
        .split(" ")
        .map((id) => document.getElementById(id)?.textContent?.trim())
        .join(" ");

describe("a group of parts (tasks.md P86-T6)", () => {
    test("is one named group holding its parts, each drawn once", () => {
        render(RecordEditor, { props: { draft: createRecordDraft(fields, values), ...props } });
        const group = screen.getByRole("group", { name: "Opening hours" });
        expect(described(group)).toBe("On weekdays");
        expect(box("From").value).toBe("09:00");
        expect(box("To").value).toBe("17:00");
        expect(group.contains(box("From")) && group.contains(box("To"))).toBe(true);
        expect(document.querySelectorAll("input")).toHaveLength(3);
    });

    test("its one error is shown once, read with each part, and focus goes to the first", async () => {
        const user = userEvent.setup();
        const draft = createRecordDraft(fields, values);
        render(RecordEditor, { props: { draft, ...props } });
        draft.change("end", "08:00");
        await user.click(screen.getByRole("button", { name: "Save" }));
        await vi.waitFor(() => expect(document.activeElement).toBe(box("From")));
        expect(screen.getAllByText("Must end later")).toHaveLength(1);
        for (const name of ["From", "To"]) {
            expect(box(name).getAttribute("aria-invalid")).toBe("true");
            expect(described(box(name))).toBe("Must end later");
        }
        expect(box("Name").getAttribute("aria-invalid")).toBeNull();
    });

    test("a section, and the fields prop, name the group and bring its parts", () => {
        const draft = createRecordDraft(fields, values);
        const sections = [
            { key: "who", legend: "Who", fields: ["name"] },
            { key: "when", legend: "When", fields: ["hours"] },
        ];
        render(RecordEditor, { props: { draft, ...props, sections } });
        expect(screen.getByRole("group", { name: "When" }).contains(box("To"))).toBe(true);
        document.body.innerHTML = "";
        render(RecordEditorFields, { props: { draft, fields: ["hours"] } });
        expect(document.querySelectorAll("input")).toHaveLength(2);
        expect(() => render(RecordEditorFields, { props: { draft, fields: ["end"] } })).toThrow(
            /name the group/,
        );
    });

    test("read-only, the group is still named and its parts are text", () => {
        render(RecordEditor, {
            props: { draft: createRecordDraft(fields, values), ...props, readOnly: true },
        });
        expect(screen.getByRole("group", { name: "Opening hours" }).textContent).toContain("17:00");
        expect(document.querySelectorAll("input")).toHaveLength(0);
    });

    test("a closed section opens for an error on a part", async () => {
        const draft = createRecordDraft(fields, values);
        const sections = [
            { key: "who", legend: "Who", fields: ["name"] },
            { key: "when", legend: "When", fields: ["hours"], collapsible: true },
        ];
        const { component } = render(RecordEditor, { props: { draft, ...props, sections } });
        const section = document.querySelector("details")!;
        expect(section.open).toBe(false);
        component.reject({ end: "Closed by then" });
        await vi.waitFor(() => expect(document.activeElement).toBe(box("To")));
        expect(section.open).toBe(true);
        expect(described(box("To"))).toBe("Closed by then");
    });
});
