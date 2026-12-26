/* A save that can fail (tasks.md P89-T1b): the data grid's contract (its spec §8.170 to §8.173) in this component. */
import { cleanup, fireEvent, render } from "./test-utils";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, test, vi } from "vitest";

import { KanbanBoard } from "./KanbanBoard";

afterEach(cleanup);

type Edit = { fieldId: string; value: unknown; previous: unknown };
const FIELDS = [
    { id: "points", header: "Points", type: "number" as const },
    {
        id: "owner",
        header: "Owner",
        type: "select" as const,
        options: [
            { id: "a", label: "Ann" },
            { id: "b", label: "Bo" },
        ],
    },
];
const labels = {
    editAnnouncement: (_: string, h: string, text: string) => `${h} is ${text}`,
    editRefused: (_: string, h: string, why: string) => `${h}: ${why}`,
    savingEdit: (_: string, h: string) => `Saving ${h}`,
    saveFailed: (_: string, h: string) => `${h} was not saved`,
    fieldUndoAnnouncement: (_: string, h: string, text: string) => `${h} back to ${text}`,
};

/** The component, with a server that answers when the test says so and data that changes only once a save has succeeded. */
function mount() {
    const asked: Edit[] = [];
    const [values, setValues] = createSignal<Record<string, unknown>>({ points: 3, owner: "a" });
    let answer!: { resolve: (value?: unknown) => void; reject: (reason?: unknown) => void };
    const board = () => (
        <KanbanBoard
            label="B"
            columns={[{ id: "todo", title: "To do" }]}
            fields={FIELDS}
            labels={labels}
            onFieldEdit={onFieldEdit}
            cards={[{ id: "c", columnId: "todo", title: "C", values: values() }]}
        />
    );
    const onFieldEdit = vi.fn((edit: Edit) => {
        asked.push(edit);
        return new Promise((resolve, reject) => (answer = { resolve, reject })).then((server) => {
            setValues((now) => ({ ...now, [edit.fieldId]: edit.value, ...(server as object) }));
        });
    });
    const view = render(board);
    const settle = async (how: "resolve" | "reject", reason?: unknown) => {
        answer[how](reason);
        await new Promise((r) => setTimeout(r));
        flush();
    };
    const change = (next: Record<string, unknown>) => {
        setValues((now) => ({ ...now, ...next }));
        flush();
    };
    return { asked, settle, change, unmount: view.unmount };
}

const field = (id: string) => document.querySelector<HTMLElement>(`[data-field="${id}"]`)!;
const button = (id: string) => field(id).querySelector<HTMLElement>(".kanban-board-field-button")!;
const editor = () => document.querySelector<HTMLInputElement>(".kanban-board-field-editor");
const status = () => document.querySelector("[aria-live]")!.textContent!.trim();
const enter = () => fireEvent.keyDown(editor()!, { key: "Enter" });
async function type(value: string) {
    fireEvent.click(button("points"));
    await vi.waitFor(() => expect(document.activeElement).toBe(editor()));
    fireEvent.input(editor()!, { target: { value } });
    enter();
}
const undo = () =>
    fireEvent.keyDown(document.querySelector("[data-card-id]")!, { key: "z", ctrlKey: true });

/** One part of a mouse press, as the browser sends it. */
const mouse = (target: Element, type: string) =>
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));

describe("KanbanBoard — a save that can fail (tasks.md P89-T1b)", () => {
    test("the field is busy and its editor open until the save settles", async () => {
        const { asked, settle } = mount();
        await type("8");
        expect(field("points").getAttribute("aria-busy")).toBe("true");
        expect(editor()!.readOnly).toBe(true);
        expect(editor()!.value).toBe("8");
        expect(status()).toBe("Saving Points");
        await settle("resolve");
        expect(editor()).toBeNull();
        expect(field("points").hasAttribute("aria-busy")).toBe(false);
        expect(button("points").textContent).toBe("8");
        expect(status()).toBe("Points is 8");
        expect(document.activeElement).toBe(document.querySelector("[data-card-id]"));
        expect(asked).toHaveLength(1);
    });

    test("a save that fails keeps the draft, says so, and can be tried again", async () => {
        const { asked, settle } = mount();
        await type("8");
        await settle("reject", new Error("Failed to fetch"));
        expect(editor()!.value).toBe("8");
        expect(editor()!.readOnly).toBe(false);
        expect(editor()!.getAttribute("aria-invalid")).toBe("true");
        expect(
            document.getElementById(editor()!.getAttribute("aria-describedby")!)!.textContent,
        ).toBe("Points was not saved");
        expect(status()).toBe("Points was not saved");
        enter();
        await settle("reject", "Taken by another ward");
        expect(document.querySelector(".kanban-board-field-error")!.textContent).toBe(
            "Taken by another ward",
        );
        expect(status()).toBe("Points: Taken by another ward");
        fireEvent.input(editor()!, { target: { value: "9" } });
        expect(document.querySelector(".kanban-board-field-error")).toBeNull();
        fireEvent.keyDown(editor()!, { key: "Escape" });
        expect(button("points").textContent).toBe("3");
        undo(); // a save that failed is not there to undo
        expect(asked).toHaveLength(2);
    });

    test("one save at a time: nothing else is saved, opened or cancelled meanwhile", async () => {
        const { asked, settle } = mount();
        await type("8");
        enter();
        fireEvent.blur(editor()!);
        fireEvent.keyDown(editor()!, { key: "Escape" });
        fireEvent.click(button("owner"));
        undo();
        expect(asked).toHaveLength(1);
        expect(field("points").contains(editor())).toBe(true);
        await settle("resolve");
        // A select cannot be read-only, so a choice made while it is saved is put back.
        fireEvent.click(button("owner"));
        fireEvent.change(editor()!, { target: { value: "b" } });
        expect(editor()!.getAttribute("aria-disabled")).toBe("true");
        fireEvent.change(editor()!, { target: { value: "a" } });
        expect(editor()!.value).toBe("b");
        await settle("resolve");
        expect(button("owner").textContent).toBe("Bo");
        expect(status()).toBe("Owner is Bo"); // the option's words, not its id (P89-T1d)
        expect(asked).toHaveLength(2);
    });

    test("Tab goes to the next field once the save has succeeded, and nobody who has moved on is brought back", async () => {
        const { settle } = mount();
        fireEvent.click(button("points"));
        await vi.waitFor(() => expect(document.activeElement).toBe(editor()));
        fireEvent.input(editor()!, { target: { value: "8" } });
        fireEvent.keyDown(editor()!, { key: "Tab" });
        expect(field("points").contains(editor())).toBe(true);
        await settle("resolve");
        await vi.waitFor(() => expect(field("owner").contains(editor())).toBe(true));
        fireEvent.keyDown(editor()!, { key: "Escape" });
        await type("9");
        editor()!.blur();
        flush();
        await settle("resolve");
        expect(editor()).toBeNull();
        expect(document.activeElement).toBe(document.body);
    });

    test("the next field opens with what the server has now, not with what it had before the save", async () => {
        const { asked, settle } = mount();
        fireEvent.click(button("points"));
        await vi.waitFor(() => expect(document.activeElement).toBe(editor()));
        fireEvent.input(editor()!, { target: { value: "8" } });
        fireEvent.keyDown(editor()!, { key: "Tab" });
        await settle("resolve", { owner: "b" }); // the save changed the owner too
        await vi.waitFor(() => expect(field("owner").contains(editor())).toBe(true));
        expect(editor()!.value).toBe("b");
        enter();
        expect(asked).toHaveLength(1);
    });

    test("an undo that fails leaves the value, says so by the field, and is still there to try again", async () => {
        const { asked, settle } = mount();
        await type("8");
        await settle("resolve");
        undo();
        undo(); // waits for the first
        expect(asked).toHaveLength(2);
        expect(field("points").getAttribute("aria-busy")).toBe("true");
        await settle("reject");
        expect(button("points").textContent).toBe("8");
        expect(field("points").querySelector(".kanban-board-field-error")!.textContent).toBe(
            "Points was not saved",
        );
        undo();
        expect(document.querySelector(".kanban-board-field-error")).toBeNull();
        await settle("resolve");
        expect(asked.map((e) => e.value)).toEqual([8, 3, 3]);
        expect(button("points").textContent).toBe("3");
        expect(status()).toBe("Points back to 3");
    });

    test("new data from elsewhere shows, and leaves an open editor its draft and its focus", async () => {
        const { asked, change } = mount();
        change({ owner: "b" });
        expect(button("owner").textContent).toBe("Bo");
        fireEvent.click(button("points"));
        await vi.waitFor(() => expect(document.activeElement).toBe(editor()));
        fireEvent.input(editor()!, { target: { value: "8" } });
        change({ owner: "a" });
        expect(button("owner").textContent).toBe("Ann");
        expect(editor()!.value).toBe("8");
        expect(document.activeElement).toBe(editor());
        expect(asked).toHaveLength(0);
    });

    test("an answer that comes after the component is gone is ignored", async () => {
        const { settle, unmount } = mount();
        await type("8");
        const failed = vi.spyOn(labels, "saveFailed");
        unmount();
        await settle("reject");
        expect(failed).not.toHaveBeenCalled();
        failed.mockRestore();
    });

    test("a title waits for its save too, and a failure keeps the draft", async () => {
        const answers: { resolve: (v?: unknown) => void; reject: (r?: unknown) => void }[] = [];
        const onTitleEdit = vi.fn(
            () => new Promise((resolve, reject) => answers.push({ resolve, reject })),
        );
        const settled = async () => {
            await new Promise((r) => setTimeout(r));
            flush();
        };
        const props = {
            label: "B",
            columns: [{ id: "todo", title: "To do" }],
            cards: [{ id: "c", columnId: "todo", title: "Fix it" }],
            labels: {
                savingTitle: (t: string) => `Saving ${t}`,
                saveTitleFailed: (t: string) => `${t} was not saved`,
                titleEditAnnouncement: (from: string, to: string) => `${from} is now ${to}`,
            },
            onTitleEdit,
        };
        render(() => <KanbanBoard {...props} />);
        const title = () => document.querySelector<HTMLInputElement>(".kanban-board-title-editor");
        const card = document.querySelector<HTMLElement>("[data-card-id]")!;
        fireEvent.dblClick(card.querySelector(".kanban-board-card-title")!);
        await vi.waitFor(() => expect(document.activeElement).toBe(title()));
        fireEvent.input(title()!, { target: { value: "Mend it" } });
        for (const key of ["Enter", "Enter", "Escape"]) fireEvent.keyDown(title()!, { key });
        expect(onTitleEdit).toHaveBeenCalledTimes(1);
        expect(title()!.getAttribute("aria-busy")).toBe("true");
        expect(title()!.readOnly).toBe(true);
        expect(status()).toBe("Saving Fix it");
        answers[0].reject(new Error("x"));
        await settled();
        expect(title()!.value).toBe("Mend it");
        expect(
            document.getElementById(title()!.getAttribute("aria-describedby")!)!.textContent,
        ).toBe("Fix it was not saved");
        expect(status()).toBe("Fix it was not saved");
        fireEvent.keyDown(title()!, { key: "Enter" });
        answers[1].resolve();
        await settled();
        expect(title()).toBeNull();
        expect(status()).toBe("Fix it is now Mend it");
        expect(document.activeElement).toBe(card);
        // A press on the card leaves the title, which closes once the press is over (P89-T1c).
        fireEvent.dblClick(card.querySelector(".kanban-board-card-title")!);
        await vi.waitFor(() => expect(document.activeElement).toBe(title()));
        mouse(card, "mousedown");
        title()!.blur();
        await new Promise((r) => setTimeout(r));
        expect(title()).not.toBeNull();
        mouse(card, "mouseup");
        await vi.waitFor(() => expect(title()).toBeNull());
    });

    test("a press on another field keeps this one open until its click has arrived (P89-T1c)", async () => {
        const { asked } = mount();
        fireEvent.click(button("points"));
        await vi.waitFor(() => expect(document.activeElement).toBe(editor()));
        const other = button("owner");
        mouse(other, "mousedown");
        editor()!.blur();
        await new Promise((r) => setTimeout(r));
        expect(field("points").contains(editor())).toBe(true); // nothing has moved under the pointer
        mouse(other, "mouseup");
        mouse(other, "click");
        await vi.waitFor(() => expect(field("owner").contains(editor())).toBe(true));
        expect(asked).toHaveLength(0);
    });
});
