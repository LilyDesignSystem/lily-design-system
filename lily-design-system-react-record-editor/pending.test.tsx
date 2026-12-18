import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { RecordEditor } from "./RecordEditor";
import { createRecordDraft, type RecordDraft, type RecordEditorOutcome } from "./record-draft";

type Outcome = void | RecordEditorOutcome<string>;
const newDraft = () =>
    createRecordDraft(
        [
            { key: "title", kind: "text", label: "Title" },
            { key: "lead", kind: "text", label: "Lead" },
        ],
        { title: "One", lead: "Sam" },
    ) as unknown as RecordDraft<string>;
/** A save the test settles by hand. */
function deferred() {
    const saves: { resolve: (outcome?: Outcome) => void }[] = [];
    const save = vi.fn((_result: unknown) => {
        return new Promise<Outcome>((resolve) => {
            saves.push({ resolve: resolve as (outcome?: Outcome) => void });
        });
    });
    return { saves, save };
}
const box = (name: string) => screen.getByRole("textbox", { name });
const button = (name: string) => screen.getByRole("button", { name });
const form = () => screen.getByRole("form");

// The whole contract is tested in svelte-record-editor's pending.test.ts; these are this port's own wiring.
describe("a confirmation that takes time (tasks.md P86-T6)", () => {
    test("is asked for once, the editor is busy, and what was saved is no longer a change", async () => {
        const user = userEvent.setup();
        const draft = newDraft();
        const { saves, save } = deferred();
        const said: boolean[] = [];
        const ui = (d: RecordDraft<string>) => (
            <RecordEditor
                draft={d}
                label="Edit"
                confirmLabel="Save"
                cancelLabel="Cancel"
                onConfirm={save}
                onPendingChange={(now) => said.push(now)}
            />
        );
        render(ui(draft));
        expect(said.at(-1) ?? false).toBe(false);
        await user.type(box("Title"), "!");
        await user.dblClick(button("Save"));
        await user.type(box("Lead"), "my{Enter}");
        await user.click(button("Cancel"));
        expect(save).toHaveBeenCalledOnce();
        expect(draft.draft.title).toBe("One!");
        expect(form().getAttribute("aria-busy")).toBe("true");
        expect(button("Save").getAttribute("aria-disabled")).toBe("true");
        expect(said.at(-1)).toBe(true);
        saves[0].resolve({ saved: { title: "One!" } });
        await vi.waitFor(() => expect(said.at(-1)).toBe(false));
        expect(form().hasAttribute("aria-busy")).toBe(false);
        expect(draft.changed).toEqual(["lead"]);
    });

    test("refused: the draft is kept, and the first error is shown and focused", async () => {
        const user = userEvent.setup();
        const draft = newDraft();
        const { saves, save } = deferred();
        const said: boolean[] = [];
        const ui = (d: RecordDraft<string>) => (
            <RecordEditor
                draft={d}
                label="Edit"
                confirmLabel="Save"
                cancelLabel="Cancel"
                onConfirm={save}
                onPendingChange={(now) => said.push(now)}
            />
        );
        render(ui(draft));
        await user.type(box("Title"), "!");
        await user.click(button("Save"));
        saves[0].resolve({ errors: { title: "Already used" } });
        await screen.findByText("Already used");
        await vi.waitFor(() => expect(document.activeElement).toBe(box("Title")));
        expect(draft.changed).toEqual(["title"]);
        await vi.waitFor(() => expect(said.at(-1)).toBe(false));
    });

    test("a new draft is not held up by the old one's save, which goes to the old draft", async () => {
        const user = userEvent.setup();
        const draft = newDraft();
        const next = newDraft();
        const { saves, save } = deferred();
        const said: boolean[] = [];
        const ui = (d: RecordDraft<string>) => (
            <RecordEditor
                draft={d}
                label="Edit"
                confirmLabel="Save"
                cancelLabel="Cancel"
                onConfirm={save}
                onPendingChange={(now) => said.push(now)}
            />
        );
        const { rerender } = render(ui(draft));
        await user.click(button("Save"));
        rerender(ui(next));
        await vi.waitFor(() => expect(said.at(-1)).toBe(false));
        await user.click(button("Save"));
        expect(save).toHaveBeenCalledTimes(2);
        saves[0].resolve({ errors: { title: "Already used" } });
        await vi.waitFor(() => expect(draft.errors).toEqual({ title: "Already used" }));
        expect(next.errors).toEqual({});
        expect(said.at(-1)).toBe(true);
        expect(document.activeElement).toBe(button("Save"));
        saves[1].resolve();
        await vi.waitFor(() => expect(said.at(-1)).toBe(false));
    });
});
