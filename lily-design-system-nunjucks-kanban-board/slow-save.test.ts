// @vitest-environment jsdom
/* A save that can fail (tasks.md P89-T1b): the data grid's contract (its spec §8.170 to §8.173) in this component. */
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import nunjucks from "nunjucks";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { initKanbanBoard } from "./kanban-board.client.js";

const here = path.dirname(fileURLToPath(import.meta.url));
const env = nunjucks.configure([here, path.join(here, "..")], {
    autoescape: true,
    throwOnUndefined: false,
    trimBlocks: true,
    lstripBlocks: true,
});

beforeEach(() => {
    // Chromium sends a blur when the focused editor is removed, and jsdom does not.
    for (const name of ["remove", "replaceWith"] as const) {
        const real = Element.prototype[name] as (...nodes: Node[]) => void;
        vi.spyOn(Element.prototype, name).mockImplementation(function (
            this: Element,
            ...nodes: (Node | string)[]
        ) {
            const active = document.activeElement;
            if (active && this.contains(active)) active.dispatchEvent(new FocusEvent("blur"));
            real.apply(this, nodes as Node[]);
        });
    }
});
afterEach(() => {
    vi.restoreAllMocks();
    document.body.replaceChildren();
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
    { id: "points", header: "Points", type: "number" },
    {
        id: "owner",
        header: "Owner",
        type: "select",
        options: [
            { id: "a", label: "Ann" },
            { id: "b", label: "Bo" },
        ],
    },
];
const LABELS = {
    editAnnouncement: "{card}: {field} is {value}",
    editRefused: "{card}: {field}: {message}",
    savingEdit: "{card}: saving {field}",
    saveFailed: "{card}: {field} was not saved",
    fieldUndoAnnouncement: "{card}: {field} back to {value}",
    savingTitle: "Saving {title}",
    saveTitleFailed: "{title} was not saved",
    titleEditAnnouncement: "{previous} is now {title}",
};

/** The component, with a server that answers when the test says so. */
function mount(options: Record<string, unknown> = {}, macro: Record<string, unknown> = {}) {
    const asked: Edit[] = [];
    let answer!: { resolve: (value?: unknown) => void; reject: (reason?: unknown) => void };
    const onFieldEdit = (edit: Edit) => {
        asked.push(edit);
        return new Promise((resolve, reject) => (answer = { resolve, reject }));
    };
    document.body.innerHTML = env.renderString(
        `{% from "./kanban-board.njk" import kanbanBoard %}{{ kanbanBoard(opts) }}`,
        {
            opts: {
                label: "B",
                columns: [{ id: "todo", title: "To do" }],
                cards: [
                    { id: "t", columnId: "todo", title: "T", values: { points: 3, owner: "a" } },
                    { id: "u", columnId: "todo", title: "U" },
                ],
                fields: FIELDS,
                editableFields: true,
                editableTitles: true,
                labels: LABELS,
                ...macro,
            },
        },
    );
    const root = document.querySelector<HTMLElement>("[data-lily-kanban-board-root]")!;
    const heard: Edit[] = [];
    root.addEventListener("fieldedit", (e) => heard.push((e as CustomEvent<Edit>).detail));
    const controller = initKanbanBoard(root, { onFieldEdit, ...options });
    const settle = async (how: "resolve" | "reject", reason?: unknown) => {
        answer[how](reason);
        await new Promise((r) => setTimeout(r));
    };
    return { asked, settle, heard, controller };
}

const field = (id: string) => document.querySelector<HTMLElement>(`[data-field="${id}"]`)!;
const button = (id: string) => field(id).querySelector<HTMLElement>(".kanban-board-field-button")!;
const editor = () => document.querySelector<HTMLInputElement>(".kanban-board-field-editor");
const status = () => document.querySelector("[data-lily-kanban-board-status]")!.textContent!.trim();
const enter = () => key(editor()!, "Enter");
function type(value: string) {
    button("points").click();
    expect(document.activeElement).toBe(editor());
    put(editor()!, value);
    enter();
}
const undo = () =>
    key(document.querySelector('.kanban-table-td[data-row="0"]')!, "z", { ctrlKey: true });

/** One part of a mouse press, as the browser sends it. */
const mouse = (target: Element, type: string) =>
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));

describe("KanbanBoard — a save that can fail (tasks.md P89-T1b)", () => {
    test("the field is busy and its editor open until the save settles", async () => {
        const { asked, settle, heard } = mount();
        type("8");
        expect(heard).toEqual(asked); // the event comes too
        expect(field("points").getAttribute("aria-busy")).toBe("true");
        expect(editor()!.readOnly).toBe(true);
        expect(editor()!.value).toBe("8");
        expect(status()).toBe("T: saving Points");
        await settle("resolve");
        expect(editor()).toBeNull();
        expect(field("points").hasAttribute("aria-busy")).toBe(false);
        expect(button("points").textContent).toBe("8");
        expect(status()).toBe("T: Points is 8");
        expect(document.activeElement).toBe(
            document.querySelector('.kanban-table-td[tabindex="0"]'),
        );
        expect(asked).toHaveLength(1);
    });

    test("a save that fails keeps the draft, says so, and can be tried again", async () => {
        const { asked, settle } = mount();
        type("8");
        await settle("reject", new Error("Failed to fetch"));
        expect(editor()!.value).toBe("8");
        expect(editor()!.readOnly).toBe(false);
        expect(editor()!.getAttribute("aria-invalid")).toBe("true");
        expect(document.activeElement).toBe(editor());
        expect(
            document.getElementById(editor()!.getAttribute("aria-describedby")!)!.textContent,
        ).toBe("T: Points was not saved");
        expect(status()).toBe("T: Points was not saved");
        enter();
        await settle("reject", "Taken by another ward");
        expect(document.querySelector(".kanban-board-field-error")!.textContent).toBe(
            "Taken by another ward",
        );
        expect(status()).toBe("T: Points: Taken by another ward");
        put(editor()!, "9");
        expect(document.querySelector(".kanban-board-field-error")).toBeNull();
        expect(editor()!.hasAttribute("aria-describedby")).toBe(false);
        enter();
        await settle("reject");
        key(editor()!, "Escape");
        expect(document.querySelector(".kanban-board-field-error")).toBeNull();
        expect(button("points").textContent).toBe("3");
        undo(); // a save that failed is not there to undo
        expect(asked).toHaveLength(3);
    });

    test("one save at a time: nothing else is saved, opened or cancelled meanwhile", async () => {
        const { asked, settle } = mount();
        type("8");
        enter();
        editor()!.dispatchEvent(new FocusEvent("blur"));
        key(editor()!, "Escape");
        button("owner").click();
        undo();
        expect(asked).toHaveLength(1);
        expect(field("points").contains(editor())).toBe(true);
        await settle("resolve");
        // A select cannot be read-only, so a choice made while it is saved is put back.
        button("owner").click();
        put(editor()!, "b", "change");
        expect(editor()!.getAttribute("aria-disabled")).toBe("true");
        editor()!.value = "a";
        editor()!.dispatchEvent(new Event("input", { bubbles: true })); // a browser sends both
        editor()!.dispatchEvent(new Event("change", { bubbles: true }));
        expect(editor()!.value).toBe("b");
        await settle("resolve");
        expect(button("owner").textContent).toBe("Bo");
        expect(status()).toBe("T: Owner is Bo"); // the option's words, not its id
        expect(asked).toHaveLength(2);
    });

    test("Tab goes to the next field once the save has succeeded, and nobody who has moved on is brought back", async () => {
        const { settle } = mount();
        button("points").click();
        put(editor()!, "8");
        key(editor()!, "Tab");
        expect(field("points").contains(editor())).toBe(true);
        await settle("resolve");
        expect(field("owner").contains(editor())).toBe(true);
        expect(document.activeElement).toBe(editor());
        key(editor()!, "Escape");
        type("9");
        editor()!.blur();
        await settle("resolve");
        expect(editor()).toBeNull();
        expect(document.activeElement).toBe(document.body);
    });

    test("an undo that fails leaves the value, says so by the field, and is still there to try again", async () => {
        const { asked, settle } = mount();
        type("8");
        await settle("resolve");
        undo();
        undo(); // waits for the first
        button("owner").click(); // so does an editor
        expect(editor()).toBeNull();
        document
            .querySelector(
                '[data-lily-kanban-board-card-handle][data-lily-kanban-board-card-id="t"]',
            )!
            .dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
        expect(document.querySelector(".kanban-board-title-editor")).toBeNull();
        expect(asked).toHaveLength(2);
        expect(field("points").getAttribute("aria-busy")).toBe("true");
        await settle("reject");
        expect(button("points").textContent).toBe("8");
        expect(field("points").querySelector(".kanban-board-field-error")!.textContent).toBe(
            "T: Points was not saved",
        );
        undo();
        expect(document.querySelector(".kanban-board-field-error")).toBeNull();
        await settle("resolve");
        expect(asked.map((e) => e.value)).toEqual([8, 3, 3]);
        expect(button("points").textContent).toBe("3");
        expect(status()).toBe("T: Points back to 3");
    });

    test("a value that is refused keeps its editor, and there is only one", async () => {
        const { asked } = mount({ fieldHooks: { points: { validate: () => "Too many" } } });
        button("points").click();
        put(editor()!, "8");
        button("owner").click();
        expect(document.querySelectorAll(".kanban-board-field-editor")).toHaveLength(1);
        expect(field("points").contains(editor())).toBe(true);
        expect(document.activeElement).toBe(editor());
        expect(status()).toBe("T: Points: Too many");
        expect(asked).toHaveLength(0);
    });

    test("the same failure twice is announced twice, with or without words for the wait", async () => {
        const { settle } = mount({}, { labels: { ...LABELS, savingEdit: undefined } });
        type("8");
        await settle("reject");
        expect(status()).toBe("T: Points was not saved");
        enter();
        expect(status()).toBe("");
        await settle("reject");
        expect(status()).toBe("T: Points was not saved");
    });

    test("an answer that comes after the component is gone is ignored", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const { settle, controller } = mount({}, { labels: {} });
        type("8");
        controller.destroy();
        await settle("reject");
        expect(warn).not.toHaveBeenCalled();
        expect(editor()!.hasAttribute("aria-invalid")).toBe(false);
    });

    test("a title waits for its save too, and a failure keeps the draft", async () => {
        const answers: { resolve: (v?: unknown) => void; reject: (r?: unknown) => void }[] = [];
        const onTitleEdit = vi.fn(
            () => new Promise((resolve, reject) => answers.push({ resolve, reject })),
        );
        const flush = () => new Promise((r) => setTimeout(r));
        mount({ onTitleEdit });
        const title = () => document.querySelector<HTMLInputElement>(".kanban-board-title-editor");
        const handle = (id: string) =>
            document.querySelector<HTMLElement>(
                `[data-lily-kanban-board-card-handle][data-lily-kanban-board-card-id="${id}"]`,
            )!;
        const double = (target: Element) =>
            target.dispatchEvent(new MouseEvent("dblclick", { bubbles: true }));
        double(handle("t"));
        expect(document.activeElement).toBe(title());
        put(title()!, "Mend it");
        double(title()!); // chooses a word in the open editor
        expect(title()!.value).toBe("Mend it");
        expect(onTitleEdit).not.toHaveBeenCalled();
        for (const name of ["Enter", "Enter", "Escape"]) key(title()!, name);
        double(handle("u"));
        expect(onTitleEdit).toHaveBeenCalledTimes(1);
        expect(document.querySelectorAll(".kanban-board-title-editor")).toHaveLength(1);
        expect(title()!.getAttribute("aria-busy")).toBe("true");
        expect(title()!.readOnly).toBe(true);
        expect(status()).toBe("Saving T");
        answers[0].reject(new Error("x"));
        await flush();
        expect(title()!.value).toBe("Mend it");
        expect(title()!.hasAttribute("aria-busy")).toBe(false);
        expect(
            document.getElementById(title()!.getAttribute("aria-describedby")!)!.textContent,
        ).toBe("T was not saved");
        expect(status()).toBe("T was not saved");
        key(title()!, "Enter");
        expect(status()).toBe("Saving T");
        answers[1].resolve();
        await flush();
        expect(title()).toBeNull();
        expect(status()).toBe("T is now Mend it");
        expect(handle("t").textContent).toBe("Mend it");
        expect(document.activeElement).toBe(handle("t").closest("td"));
        // A press on the card leaves the title, which closes once the press is over (P89-T1c).
        double(handle("t"));
        await vi.waitFor(() => expect(document.activeElement).toBe(title()));
        mouse(handle("t"), "mousedown");
        title()!.blur();
        await new Promise((r) => setTimeout(r));
        expect(title()).not.toBeNull();
        mouse(handle("t"), "mouseup");
        await vi.waitFor(() => expect(title()).toBeNull());
    });

    test("a press on another field keeps this one open until its click has arrived (P89-T1c)", async () => {
        const { asked } = mount();
        button("points").click();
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
