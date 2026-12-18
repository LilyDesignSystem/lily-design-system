import { afterEach, describe, expect, test, vi } from "vitest";
import "./index.js";
import type { RecordEditor } from "./record-editor.js";
import { createRecordDraft, type RecordDraft, type RecordEditorOutcome } from "./record-draft.js";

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
const box = (name: string) => {
    const label = [...document.querySelectorAll("label")].find(
        (l) => l.textContent!.trim() === name,
    )!;
    return document.getElementById(label.htmlFor) as HTMLInputElement;
};
const button = (name: string) =>
    [...document.querySelectorAll("button")].find((b) => b.textContent!.trim() === name)!;
// user-event is not among this package's dependencies: the few presses these tests need.
const user = {
    type: async (control: HTMLInputElement, text: string) => {
        control.focus();
        control.value += text.replace("{Enter}", "");
        control.dispatchEvent(new Event("input", { bubbles: true }));
        if (text.endsWith("{Enter}")) form().requestSubmit();
    },
    click: async (control: HTMLElement) => {
        control.focus();
        control.click();
    },
    dblClick: async (control: HTMLElement) => {
        control.focus();
        control.click();
        control.click();
    },
};
const form = () => document.querySelector("form")!;
const screen = {
    findByText: (text: string) =>
        vi.waitFor(() => expect(document.body.textContent).toContain(text)),
};

afterEach(() => document.body.replaceChildren());

// The whole contract is tested in svelte-record-editor's pending.test.ts; these are this port's own wiring.
describe("a confirmation that takes time (tasks.md P86-T6)", () => {
    test("is asked for once, the editor is busy, and what was saved is no longer a change", async () => {
        const draft = newDraft();
        const { saves, save } = deferred();
        const said: boolean[] = [];
        const el = document.createElement("lily-record-editor") as RecordEditor<string>;
        el.setAttribute("label", "Edit");
        el.setAttribute("confirm-label", "Save");
        el.setAttribute("cancel-label", "Cancel");
        el.confirmWith = save;
        el.addEventListener("recordpending", (event) =>
            said.push((event as CustomEvent<{ pending: boolean }>).detail.pending),
        );
        el.draft = draft;
        document.body.append(el);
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
        const draft = newDraft();
        const { saves, save } = deferred();
        const said: boolean[] = [];
        const el = document.createElement("lily-record-editor") as RecordEditor<string>;
        el.setAttribute("label", "Edit");
        el.setAttribute("confirm-label", "Save");
        el.setAttribute("cancel-label", "Cancel");
        el.confirmWith = save;
        el.addEventListener("recordpending", (event) =>
            said.push((event as CustomEvent<{ pending: boolean }>).detail.pending),
        );
        el.draft = draft;
        document.body.append(el);
        await user.type(box("Title"), "!");
        await user.click(button("Save"));
        saves[0].resolve({ errors: { title: "Already used" } });
        await screen.findByText("Already used");
        await vi.waitFor(() => expect(document.activeElement).toBe(box("Title")));
        expect(draft.changed).toEqual(["title"]);
        await vi.waitFor(() => expect(said.at(-1)).toBe(false));
    });

    test("a new draft is not held up by the old one's save, which goes to the old draft", async () => {
        const draft = newDraft();
        const next = newDraft();
        const { saves, save } = deferred();
        const said: boolean[] = [];
        const el = document.createElement("lily-record-editor") as RecordEditor<string>;
        el.setAttribute("label", "Edit");
        el.setAttribute("confirm-label", "Save");
        el.setAttribute("cancel-label", "Cancel");
        el.confirmWith = save;
        el.addEventListener("recordpending", (event) =>
            said.push((event as CustomEvent<{ pending: boolean }>).detail.pending),
        );
        el.draft = draft;
        document.body.append(el);
        await user.click(button("Save"));
        el.draft = next;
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
