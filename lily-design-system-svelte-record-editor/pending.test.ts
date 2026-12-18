// A confirmation that takes time (tasks.md P86-T6): one call at a time, and what was saved or refused goes to the draft.
import { describe, expect, test, vi } from "vitest";
import { render, screen } from "@testing-library/svelte";
import userEvent from "@testing-library/user-event";
import Harness from "./RecordEditorPendingHarness.test.svelte";
import {
    createRecordDraft,
    type RecordDraft,
    type RecordEditorConfirmHandler,
    type RecordEditorOutcome,
} from "./record-draft.js";

// Node's process, for the rejection a page would report; this package's types are the browser's.
declare const process: {
    listeners(event: string): ((...args: unknown[]) => void)[];
    removeAllListeners(event: string): void;
    once(event: string, listener: (reason: unknown) => void): void;
    on(event: string, listener: (...args: unknown[]) => void): void;
};

const newDraft = () =>
    createRecordDraft(
        [
            { key: "title", kind: "text", label: "Title" },
            { key: "lead", kind: "text", label: "Lead" },
        ],
        { title: "One", lead: "Sam" },
    ) as unknown as RecordDraft<string>;
const box = (name: string) => screen.getByRole<HTMLInputElement>("textbox", { name });
const button = (name: string) => screen.getByRole("button", { name });
const state = () => screen.getByRole("status").textContent;

function setup(draft = newDraft()) {
    const saves: PromiseWithResolvers<void | RecordEditorOutcome<string>>[] = [];
    const onconfirm = vi.fn<RecordEditorConfirmHandler<string>>(() => {
        saves.push(Promise.withResolvers());
        return saves.at(-1)!.promise;
    });
    const oncancel = vi.fn();
    const view = render(Harness, { props: { draft, onconfirm, oncancel } });
    return { draft, saves, onconfirm, oncancel, ...view, user: userEvent.setup() };
}

describe("a confirmation that takes time", () => {
    test("is asked for once, whatever is pressed; the editor is busy and focus stays", async () => {
        const { user, onconfirm, oncancel, saves } = setup();
        await user.type(box("Title"), "!");
        await user.dblClick(button("Save"));
        await user.type(box("Lead"), "{Enter}");
        await user.click(button("Cancel"));
        expect(onconfirm).toHaveBeenCalledOnce();
        expect(oncancel).not.toHaveBeenCalled();
        expect(state()).toBe("saving");
        expect(screen.getByRole("form").getAttribute("aria-busy")).toBe("true");
        expect(button("Save").getAttribute("aria-disabled")).toBe("true");
        button("Save").focus();
        saves[0].resolve();
        await vi.waitFor(() => expect(state()).toBe("idle"));
        expect(screen.getByRole("form").hasAttribute("aria-busy")).toBe(false);
        expect(document.activeElement).toBe(button("Save"));
        await user.click(button("Save"));
        expect(onconfirm).toHaveBeenCalledTimes(2);
    });

    test("that says nothing of what was saved leaves the changes as changes", async () => {
        const { user, draft, saves } = setup();
        await user.type(box("Title"), "!");
        await user.click(button("Save"));
        saves[0].resolve();
        await vi.waitFor(() => expect(state()).toBe("idle"));
        expect(draft.changed).toEqual(["title"]);
    });

    test("saved: the values are the new baseline, and what was typed meanwhile is kept as a change", async () => {
        const { user, draft, saves, onconfirm } = setup();
        await user.type(box("Title"), "!");
        await user.click(button("Save"));
        await user.type(box("Lead"), "my");
        saves[0].resolve({ saved: { title: "One!" } });
        await vi.waitFor(() => expect(state()).toBe("idle"));
        expect(draft.changed).toEqual(["lead"]);
        expect(box("Lead").value).toBe("Sammy");
        await user.click(button("Save"));
        expect(onconfirm.mock.lastCall![0].patch).toEqual({ lead: "Sammy" });
    });

    test("refused: the draft is kept, the errors are shown and the summary has focus", async () => {
        const { user, draft, saves } = setup();
        await user.type(box("Title"), "!");
        await user.click(button("Save"));
        saves[0].resolve({ errors: { title: "Already used" }, formErrors: "Not saved" });
        await screen.findByText("Not saved");
        expect(box("Title").getAttribute("aria-invalid")).toBe("true");
        expect(draft.draft.title).toBe("One!");
        expect(draft.changed).toEqual(["title"]);
        await vi.waitFor(() =>
            expect(document.activeElement!.className).toBe("record-editor-error-summary"),
        );
        expect(state()).toBe("idle");
    });

    test("partly saved: what was saved is accepted and the rest has its error", async () => {
        const { user, draft, saves } = setup();
        await user.type(box("Title"), "!");
        await user.type(box("Lead"), "my");
        await user.click(button("Save"));
        saves[0].resolve({ saved: { title: "One!" }, errors: { lead: "No such person" } });
        await screen.findAllByText("No such person");
        expect(draft.changed).toEqual(["lead"]);
    });

    test("failed: the error reaches the page unchanged, the draft is kept and nothing is tried again", async () => {
        const { user, draft, saves, onconfirm } = setup();
        const others = process.listeners("unhandledRejection");
        process.removeAllListeners("unhandledRejection");
        const seen = new Promise((resolve) => process.once("unhandledRejection", resolve));
        await user.type(box("Title"), "!");
        await user.click(button("Save"));
        const failure = new Error("offline");
        saves[0].reject(failure);
        expect(await seen).toBe(failure);
        for (const listener of others) process.on("unhandledRejection", listener);
        await vi.waitFor(() => expect(state()).toBe("idle"));
        expect(draft.changed).toEqual(["title"]);
        expect(onconfirm).toHaveBeenCalledOnce();
    });

    test("a new draft is not held up by the old one's save, which goes to the old draft", async () => {
        const { user, draft, saves, onconfirm, oncancel, rerender } = setup();
        await user.type(box("Title"), "!");
        await user.click(button("Save"));
        const next = newDraft();
        await rerender({ draft: next, onconfirm, oncancel });
        expect(state()).toBe("idle");
        await user.type(box("Lead"), "my");
        await user.click(button("Save"));
        expect(state()).toBe("saving");
        saves[0].resolve({ errors: { title: "Already used" } });
        await vi.waitFor(() => expect(draft.errors).toEqual({ title: "Already used" }));
        expect(next.errors).toEqual({});
        expect(state()).toBe("saving");
        expect(document.activeElement).toBe(button("Save"));
        saves[1].resolve();
        await vi.waitFor(() => expect(state()).toBe("idle"));
    });

    test("an answer given at once works the same, and any other return is ignored", async () => {
        const user = userEvent.setup();
        const onconfirm = vi
            .fn<RecordEditorConfirmHandler<string>>()
            .mockReturnValueOnce({ errors: { title: "Already used" } })
            .mockReturnValueOnce(3 as never);
        const draft = newDraft();
        render(Harness, { props: { draft, onconfirm } });
        await user.click(button("Save"));
        expect(state()).toBe("idle");
        expect(draft.errors).toEqual({ title: "Already used" });
        await user.click(button("Save"));
        expect(draft.errors).toEqual({});
    });
});
