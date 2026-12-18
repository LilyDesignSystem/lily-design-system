// A date in three parts as a custom field (tasks.md P86-T6): focus, the summary's link and a date left half typed.
import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/svelte";
import { tick } from "svelte";
import userEvent from "@testing-library/user-event";
import Harness from "./RecordEditorDatePartsHarness.test.svelte";
import { createRecordDraft, realDate, type RecordDraft } from "./record-draft.js";

const newDraft = () =>
    createRecordDraft(
        [
            {
                key: "born",
                kind: "custom",
                label: "Date of birth",
                ownLabel: true,
                badInputMessage: "Enter the day, month and year",
                validate: realDate("Enter a real date"),
            },
            { key: "notes", kind: "text", label: "Notes" },
        ],
        {},
    ) as unknown as RecordDraft<string>;
const box = (name: string) => screen.getByRole("textbox", { name });
const save = () => screen.getByRole("button", { name: "Save" });

describe("a date in three parts", () => {
    test("half typed, it is an error and not a blank date; focus goes to its first box", async () => {
        const user = userEvent.setup();
        const ondone = vi.fn();
        const draft = newDraft();
        const { component } = render(Harness, { props: { draft, ondone } });
        await user.type(box("day"), "31");
        await user.type(box("year"), "1970");
        await user.click(save());
        expect(ondone).not.toHaveBeenCalled();
        expect(draft.errors).toEqual({ born: "Enter the day, month and year" });
        await vi.waitFor(() => expect(document.activeElement).toBe(box("day")));
        expect(component.api().fieldId("born")).toBe(box("day").id);
        await user.type(box("month"), "02");
        await user.click(save());
        expect(draft.errors).toEqual({ born: "Enter a real date" });
        await user.clear(box("month"));
        await user.type(box("month"), "01");
        await user.click(save());
        expect(ondone).toHaveBeenCalledExactlyOnceWith({ born: "1970-01-31" });
    });

    test("cancel, reset and a new draft clear a date half typed; an error and a change keep it", async () => {
        const user = userEvent.setup();
        const draft = newDraft();
        const { rerender } = render(Harness, { props: { draft } });
        await user.type(box("day"), "31");
        await user.type(screen.getByRole("textbox", { name: "Notes" }), "n");
        await user.click(save());
        expect((box("day") as HTMLInputElement).value).toBe("31");
        await user.click(screen.getByRole("button", { name: "Cancel" }));
        expect((box("day") as HTMLInputElement).value).toBe("");
        await user.type(box("day"), "30");
        draft.reset({});
        await tick();
        expect((box("day") as HTMLInputElement).value).toBe("");
        await user.type(box("day"), "29");
        await rerender({ draft: newDraft() });
        expect((box("day") as HTMLInputElement).value).toBe("");
    });

    test("left blank, it is no date and no error", async () => {
        const user = userEvent.setup();
        const ondone = vi.fn();
        render(Harness, { props: { draft: newDraft(), ondone } });
        await user.click(save());
        expect(ondone).toHaveBeenCalledExactlyOnceWith({});
    });

    test("the error summary links to the first box", async () => {
        const user = userEvent.setup();
        render(Harness, { props: { draft: newDraft(), withSummary: true } });
        await user.type(box("year"), "1970");
        await user.click(save());
        const link = await screen.findByRole("link", { name: "Enter the day, month and year" });
        expect(link.getAttribute("href")).toBe(`#${box("day").id}`);
    });
});
