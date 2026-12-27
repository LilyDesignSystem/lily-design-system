/* A save that can fail (tasks.md P89-T1b): the data grid's contract (its spec §8.170 to §8.173) in this component. */
import { afterEach, describe, expect, test, vi } from "vitest";

import { KanbanBoard } from "./kanban-board.js";

if (!customElements.get("lily-kanban-board")) {
    customElements.define("lily-kanban-board", KanbanBoard);
}

afterEach(() => {
    document.body.replaceChildren();
    vi.restoreAllMocks();
});

function key(target: Element, key: string, init: KeyboardEventInit = {}): void {
    target.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
    );
}

/** What a person does to an input or a select: its value changes, and the event says so. */
function put(target: HTMLInputElement, value: string, event = "input"): void {
    target.value = value;
    target.dispatchEvent(new Event(event, { bubbles: true }));
}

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
function mount(atOnce?: Record<string, unknown>) {
    const asked: Edit[] = [];
    let values: Record<string, unknown> = { points: 3, owner: "a" };
    let answer!: { resolve: (value?: unknown) => void; reject: (reason?: unknown) => void };
    const draw = () => (view.cards = [{ id: "c", columnId: "todo", title: "C", values }]);
    const onFieldEdit = vi.fn((edit: Edit) => {
        asked.push(edit);
        if (atOnce) {
            values = { ...values, [edit.fieldId]: edit.value, ...atOnce };
            draw();
            return undefined;
        }
        return new Promise((resolve, reject) => (answer = { resolve, reject })).then((server) => {
            values = { ...values, [edit.fieldId]: edit.value, ...(server as object) };
            draw();
        });
    });
    const view = document.createElement("lily-kanban-board") as KanbanBoard;
    view.setAttribute("label", "B");
    view.labels = labels;
    view.columns = [{ id: "todo", title: "To do" }];
    view.fields = FIELDS;
    view.onFieldEdit = onFieldEdit;
    const heard: Edit[] = [];
    view.addEventListener("fieldedit", (e) => heard.push((e as CustomEvent<Edit>).detail));
    // Chromium sends a blur when the focused editor is removed, and jsdom does not. Also notes the words a new live region arrives
    // with, which are not read out.
    const arrived: string[] = [];
    view.replaceChildren = (...nodes) => {
        editor()?.dispatchEvent(new FocusEvent("blur"));
        HTMLElement.prototype.replaceChildren.apply(view, nodes);
        arrived.push(status());
    };
    document.body.append(view);
    draw();
    const settle = async (how: "resolve" | "reject", reason?: unknown) => {
        answer[how](reason);
        await new Promise((r) => setTimeout(r));
    };
    const change = (next: Record<string, unknown>) => {
        values = { ...values, ...next };
        draw();
    };
    return { asked, settle, change, view, heard, arrived };
}

const field = (id: string) => document.querySelector<HTMLElement>(`[data-field="${id}"]`)!;
const button = (id: string) => field(id).querySelector<HTMLElement>(".kanban-board-field-button")!;
const editor = () => document.querySelector<HTMLInputElement>(".kanban-board-field-editor");
const status = () => document.querySelector("[aria-live]")!.textContent!.trim();
const enter = () => key(editor()!, "Enter");
function type(value: string) {
    button("points").click();
    expect(document.activeElement).toBe(editor());
    put(editor()!, value);
    enter();
}
const undo = () => key(document.querySelector("[data-card-id]")!, "z", { ctrlKey: true });

/** One part of a mouse press, as the browser sends it. */
const mouse = (target: Element, type: string) =>
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));

describe("KanbanBoard — a save that can fail (tasks.md P89-T1b)", () => {
    test("the field is busy and its editor open until the save settles", async () => {
        const { asked, settle, heard, arrived } = mount();
        type("8");
        expect(heard).toEqual(asked); // the event comes too
        expect(field("points").getAttribute("aria-busy")).toBe("true");
        expect(editor()!.readOnly).toBe(true);
        expect(editor()!.value).toBe("8");
        expect(status()).toBe("Saving Points");
        await settle("resolve");
        expect(editor()).toBeNull();
        expect(field("points").hasAttribute("aria-busy")).toBe(false);
        expect(button("points").textContent).toBe("8");
        expect(status()).toBe("Points is 8");
        expect(arrived).not.toContain("Points is 8");
        expect(document.activeElement).toBe(document.querySelector("[data-card-id]"));
        expect(asked).toHaveLength(1);
    });

    test("a save that fails keeps the draft, says so, and can be tried again", async () => {
        const { asked, settle } = mount();
        type("8");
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
        put(editor()!, "9");
        expect(document.querySelector(".kanban-board-field-error")).toBeNull();
        key(editor()!, "Escape");
        expect(button("points").textContent).toBe("3");
        undo(); // a save that failed is not there to undo
        expect(asked).toHaveLength(2);
    });

    test("one save at a time: nothing else is saved, opened or cancelled meanwhile", async () => {
        const { asked, settle, change } = mount();
        type("8");
        enter();
        editor()!.dispatchEvent(new FocusEvent("blur"));
        key(editor()!, "Escape");
        button("owner").click();
        undo();
        expect(asked).toHaveLength(1);
        expect(field("points").contains(editor())).toBe(true);
        change({ owner: "a" }); // new data draws the save's field again
        expect(field("points").getAttribute("aria-busy")).toBe("true");
        expect(editor()!.readOnly).toBe(true);
        expect(document.activeElement).toBe(editor());
        await settle("resolve");
        // A select cannot be read-only, so a choice made while it is saved is put back.
        button("owner").click();
        put(editor()!, "b", "change");
        expect(editor()!.getAttribute("aria-disabled")).toBe("true");
        put(editor()!, "a", "change");
        expect(editor()!.value).toBe("b");
        await settle("resolve");
        expect(button("owner").textContent).toBe("Bo");
        expect(status()).toBe("Owner is Bo"); // the option's words, not its id (P89-T1d)
        expect(asked).toHaveLength(2);
    });

    test("Tab goes to the next field once the save has succeeded, and nobody who has moved on is brought back", async () => {
        const { settle } = mount();
        button("points").click();
        expect(document.activeElement).toBe(editor());
        put(editor()!, "8");
        key(editor()!, "Tab");
        expect(field("points").contains(editor())).toBe(true);
        await settle("resolve");
        expect(field("owner").contains(editor())).toBe(true);
        key(editor()!, "Escape");
        type("9");
        editor()!.blur();
        await settle("resolve");
        expect(editor()).toBeNull();
        expect(document.activeElement).toBe(document.body);
    });

    test("the next field opens with what the server has now, not with what it had before the save", async () => {
        const { asked, settle } = mount();
        button("points").click();
        expect(document.activeElement).toBe(editor());
        put(editor()!, "8");
        key(editor()!, "Tab");
        await settle("resolve", { owner: "b" }); // the save changed the owner too
        expect(field("owner").contains(editor())).toBe(true);
        expect(editor()!.value).toBe("b");
        enter();
        expect(asked).toHaveLength(1);
    });

    test("an undo that fails leaves the value, says so by the field, and is still there to try again", async () => {
        const { asked, settle } = mount();
        type("8");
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

    test("Tab opens the next field from what an app that saves at once has just changed", async () => {
        const { asked } = mount({ owner: "b" });
        button("points").click();
        expect(document.activeElement).toBe(editor());
        put(editor()!, "8");
        key(editor()!, "Tab");
        expect(editor()?.tagName).toBe("SELECT");
        expect(editor()!.value).toBe("b");
        expect(document.activeElement).toBe(editor());
        expect(asked).toHaveLength(1);
    });

    test("new data from elsewhere shows, and leaves an open editor its draft and its focus", async () => {
        const { asked, change, view } = mount();
        change({ owner: "b" });
        expect(button("owner").textContent!.trim()).toBe("Bo");
        button("points").click();
        expect(document.activeElement).toBe(editor());
        put(editor()!, "8");
        change({ owner: "a" });
        expect(button("owner").textContent!.trim()).toBe("Ann");
        expect(editor()!.value).toBe("8");
        expect(document.activeElement).toBe(editor());
        view.cards = [{ id: "n", columnId: "todo", title: "N" }, ...view.cards]; // one more above it
        expect(editor()!.value).toBe("8");
        expect(document.activeElement).toBe(editor());
        key(editor()!, "Escape");
        expect(document.activeElement!.getAttribute("data-card-id")).toBe("c");
        expect(asked).toHaveLength(0);
    });

    test("an answer that comes while the element is out of the page is there when it is put back", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const { settle, view } = mount();
        view.labels = {};
        type("8");
        view.remove();
        await settle("reject");
        expect(warn).not.toHaveBeenCalled(); // nobody was there to be told
        document.body.append(view);
        expect(editor()!.readOnly).toBe(false);
        expect(editor()!.value).toBe("8");
    });

    test("a title waits for its save too, and a failure keeps the draft", async () => {
        const answers: { resolve: (v?: unknown) => void; reject: (r?: unknown) => void }[] = [];
        const onTitleEdit = vi.fn(
            () => new Promise((resolve, reject) => answers.push({ resolve, reject })),
        );
        const flush = () => new Promise((r) => setTimeout(r));
        const title = () => document.querySelector<HTMLInputElement>(".kanban-board-title-editor");
        const view = document.createElement("lily-kanban-board") as KanbanBoard;
        view.setAttribute("label", "B");
        view.columns = [{ id: "todo", title: "To do" }];
        view.cards = [{ id: "c", columnId: "todo", title: "Fix it" }];
        view.labels = {
            savingTitle: (t: string) => `Saving ${t}`,
            saveTitleFailed: (t: string) => `${t} was not saved`,
            titleEditAnnouncement: (from: string, to: string) => `${from} is now ${to}`,
        };
        view.onTitleEdit = onTitleEdit;
        view.replaceChildren = (...nodes) => {
            title()?.dispatchEvent(new FocusEvent("blur"));
            HTMLElement.prototype.replaceChildren.apply(view, nodes);
        };
        document.body.append(view);
        const card = () => document.querySelector<HTMLElement>("[data-card-id]")!;
        card()
            .querySelector(".kanban-board-card-title")!
            .dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
        expect(document.activeElement).toBe(title());
        put(title()!, "Mend it");
        view.cards = [...view.cards]; // new data while the title is typed
        expect(onTitleEdit).not.toHaveBeenCalled();
        expect(document.activeElement).toBe(title());
        for (const name of ["Enter", "Enter", "Escape"]) key(title()!, name);
        expect(onTitleEdit).toHaveBeenCalledTimes(1);
        expect(title()!.getAttribute("aria-busy")).toBe("true");
        expect(title()!.readOnly).toBe(true);
        expect(status()).toBe("Saving Fix it");
        view.cards = [...view.cards]; // new data draws it again, still being saved
        expect(title()!.readOnly).toBe(true);
        expect(title()!.getAttribute("aria-busy")).toBe("true");
        answers[0].reject(new Error("x"));
        await flush();
        expect(title()!.value).toBe("Mend it");
        expect(
            document.getElementById(title()!.getAttribute("aria-describedby")!)!.textContent,
        ).toBe("Fix it was not saved");
        expect(status()).toBe("Fix it was not saved");
        key(title()!, "Enter");
        answers[1].resolve();
        await flush();
        expect(title()).toBeNull();
        expect(status()).toBe("Fix it is now Mend it");
        expect(document.activeElement).toBe(card());
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        view.labels = {};
        key(card(), "F2");
        put(title()!, "Sew it");
        key(title()!, "Enter");
        view.remove();
        answers[2].reject();
        await flush();
        expect(warn).not.toHaveBeenCalled(); // nobody was there to be told
    });

    test("a press on another field keeps this one open until its click has arrived (P89-T1c)", () => {
        const { asked } = mount();
        button("points").click();
        const other = button("owner");
        mouse(other, "mousedown");
        editor()!.blur();
        expect(field("points").contains(editor())).toBe(true); // nothing has moved under the pointer
        mouse(other, "mouseup");
        mouse(other, "click");
        expect(field("owner").contains(editor())).toBe(true);
        expect(asked).toHaveLength(0);
    });

    test("the click that ends a press opens the next field with what the save left (P89-T1e)", () => {
        const { asked } = mount({ owner: "b" });
        button("points").click();
        put(editor()!, "8");
        const other = button("owner");
        mouse(other, "mousedown");
        editor()!.blur();
        expect(asked).toHaveLength(0);
        mouse(other, "mouseup");
        mouse(other, "click");
        expect(asked).toHaveLength(1);
        expect(editor()!.value).toBe("b");
    });

    test("a press on the card keeps the title open until the press is over (P89-T1c)", async () => {
        const { view } = mount();
        view.onTitleEdit = vi.fn();
        const card = document.querySelector<HTMLElement>("[data-card-id]")!;
        card.querySelector(".kanban-board-card-title")!.dispatchEvent(
            new MouseEvent("dblclick", { bubbles: true }),
        );
        const title = () => document.querySelector<HTMLInputElement>(".kanban-board-title-editor");
        expect(document.activeElement).toBe(title());
        mouse(document.querySelector("[data-card-id]")!, "mousedown");
        title()!.blur();
        expect(title()).not.toBeNull();
        mouse(document.querySelector("[data-card-id]")!, "mouseup");
        await vi.waitFor(() => expect(title()).toBeNull());
    });
});
