// fieldId, fieldIds and the errorSummary snippet (tasks.md P86-T6): the GOV.UK and NHS pattern, a summary at the top
// of the form that takes focus on an invalid submit and links to each field.
import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import { tick } from "svelte";
import Harness from "./RecordEditorErrorSummaryHarness.test.svelte";
import { createRecordDraft, required, type RecordDraft, type RecordField } from "./record-draft.js";

type Key = "nhs" | "name" | "dob";
const fields: RecordField<Key>[] = [
    { key: "nhs", kind: "fixed", label: "NHS number" },
    { key: "name", kind: "text", label: "Full name", validate: required("Enter the full name") },
    {
        key: "dob",
        kind: "text",
        label: "Date of birth",
        validate: required("Enter the date of birth"),
    },
];
const newDraft = () =>
    createRecordDraft(fields, {
        nhs: "943 476 5919",
        name: "",
        dob: "",
    }) as unknown as RecordDraft<string>;

describe("errorSummary", () => {
    test("an invalid submit shows the summary in field order and focuses it", async () => {
        const user = userEvent.setup();
        const { container } = render(Harness, { props: { draft: newDraft() } });
        expect(container.querySelector(".record-editor-error-summary")).toBeNull();
        await user.click(screen.getByRole("button", { name: "Save" }));
        await tick();
        const summary = container.querySelector(".record-editor-error-summary") as HTMLElement;
        expect(document.activeElement).toBe(summary);
        expect(summary.getAttribute("tabindex")).toBe("-1");
        const links = [...summary.querySelectorAll("a")];
        expect(links.map((a) => a.textContent)).toEqual([
            "Full name: Enter the full name",
            "Date of birth: Enter the date of birth",
        ]);
        // Each link points at its field's control.
        expect(container.querySelector(links[0].getAttribute("href")!)).toBe(
            screen.getByRole("textbox", { name: "Full name" }),
        );
        expect(container.querySelector(links[1].getAttribute("href")!)).toBe(
            screen.getByRole("textbox", { name: "Date of birth" }),
        );
    });

    test("the summary leaves once the errors are fixed and the form is confirmed", async () => {
        const user = userEvent.setup();
        const { container } = render(Harness, { props: { draft: newDraft() } });
        await user.click(screen.getByRole("button", { name: "Save" }));
        await user.type(screen.getByRole("textbox", { name: "Full name" }), "Ada Lovelace");
        await user.type(screen.getByRole("textbox", { name: "Date of birth" }), "1815-12-10");
        await user.click(screen.getByRole("button", { name: "Save" }));
        expect(container.querySelector(".record-editor-error-summary")).toBeNull();
    });

    test("without the snippet, focus goes to the first invalid field as before", async () => {
        const user = userEvent.setup();
        const { container } = render(Harness, { props: { draft: newDraft(), withSummary: false } });
        await user.click(screen.getByRole("button", { name: "Save" }));
        await tick();
        expect(container.querySelector(".record-editor-error-summary")).toBeNull();
        expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Full name" }));
    });

    test("reject() focuses the summary too", async () => {
        const { component, container } = render(Harness, { props: { draft: newDraft() } });
        const first = component.api().reject({ dob: "The server says this date is in the future" });
        expect(first).toBe("dob");
        await tick();
        await tick();
        const summary = container.querySelector(".record-editor-error-summary") as HTMLElement;
        expect(document.activeElement).toBe(summary);
        expect(summary.textContent).toContain(
            "Date of birth: The server says this date is in the future",
        );
    });
});

describe("fieldId and fieldIds", () => {
    test("fieldId names each field's control; oninvalid gets the invalid fields' ids", async () => {
        const user = userEvent.setup();
        const oninvalid = vi.fn();
        const { component } = render(Harness, { props: { draft: newDraft(), oninvalid } });
        const editor = component.api();
        expect(document.getElementById(editor.fieldId("name"))).toBe(
            screen.getByRole("textbox", { name: "Full name" }),
        );
        await user.click(screen.getByRole("button", { name: "Save" }));
        const result = oninvalid.mock.calls[0][0];
        expect(result.fieldIds).toEqual({
            name: editor.fieldId("name"),
            dob: editor.fieldId("dob"),
        });
        expect(result.first).toBe("name");
        expect(result).not.toHaveProperty("intent");
    });
});

describe("an error of the form as a whole", () => {
    const formDraft = () =>
        createRecordDraft(
            fields,
            { name: "Ada", dob: "" },
            { validate: () => "Check the record with the patient" },
        ) as unknown as RecordDraft<string>;
    const box = () => document.querySelector<HTMLElement>(".record-editor-error-summary");

    test("without the snippet, it is shown above the fields and takes focus", async () => {
        const user = userEvent.setup();
        const oninvalid = vi.fn();
        const { component } = render(Harness, {
            props: { draft: formDraft(), withSummary: false, oninvalid },
        });
        await user.click(screen.getByRole("button", { name: "Save" }));
        await vi.waitFor(() => expect(document.activeElement).toBe(box()));
        expect(box()!.textContent!.trim()).toBe("Check the record with the patient");
        expect(box()!.querySelector("p")!.className).toBe("field-error record-editor-error");
        expect(box()!.nextElementSibling!.className).toContain("record-editor-fields");
        expect(oninvalid.mock.calls[0][0].formErrors).toEqual([
            "Check the record with the patient",
        ]);
        expect(component.api().reject({ name: "Taken" })).toBe("name");
        await vi.waitFor(() =>
            expect(document.activeElement).toBe(screen.getByRole("textbox", { name: "Full name" })),
        );
        expect(box()).toBeNull();
    });

    test("with the snippet, the summary is given it, even with no field's error", async () => {
        const { component } = render(Harness, { props: { draft: newDraft() } });
        expect(component.api().reject({}, "Somebody else has changed this record")).toBeUndefined();
        await vi.waitFor(() => expect(document.activeElement).toBe(box()));
        expect([...box()!.querySelectorAll("li")].map((item) => item.textContent)).toEqual([
            "Somebody else has changed this record",
        ]);
    });
});
