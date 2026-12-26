// @vitest-environment jsdom
/* A save that can fail (tasks.md P89-T1b): the data grid's contract (its spec §8.170 to §8.173) in this component. */
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import nunjucks from "nunjucks";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { initCalendarView } from "./calendar-view.client.js";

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
    editAnnouncement: (_: string, h: string, text: string) => `${h} is ${text}`,
    editRefused: (_: string, h: string, why: string) => `${h}: ${why}`,
    savingEdit: (_: string, h: string) => `Saving ${h}`,
    saveFailed: (_: string, h: string) => `${h} was not saved`,
    fieldUndoAnnouncement: (_: string, h: string, text: string) => `${h} back to ${text}`,
};

/** The component, with a server that answers when the test says so. */
function mount(options: Record<string, unknown> = {}, macro: Record<string, unknown> = {}) {
    const asked: Edit[] = [];
    let answer!: { resolve: (value?: unknown) => void; reject: (reason?: unknown) => void };
    let values: Record<string, unknown> = { points: 3, owner: "a" };
    const events = () => [{ id: "t", date: "2026-01-06", title: "T", values }];
    const change = (next: Record<string, unknown>) => {
        values = { ...values, ...next };
        controller.setEvents(events());
    };
    const onFieldEdit = (edit: Edit) => {
        asked.push(edit);
        return new Promise((resolve, reject) => (answer = { resolve, reject })).then((server) =>
            change({ [edit.fieldId]: edit.value, ...(server as object) }),
        );
    };
    document.body.innerHTML = env.renderString(
        `{% from "./calendar-view.njk" import calendarView %}{{ calendarView(opts) }}`,
        {
            opts: {
                label: "B",
                view: "agenda",
                anchorDate: "2026-01-15",
                ...macro,
            },
        },
    );
    const root = document.querySelector<HTMLElement>("[data-lily-calendar-view-root]")!;
    const heard: Edit[] = [];
    root.addEventListener("fieldedit", (e) => heard.push((e as CustomEvent<Edit>).detail));
    const controller = initCalendarView(root, {
        events: events(),
        eventFields: FIELDS,
        labels: LABELS,
        onFieldEdit,
        ...options,
    });
    const settle = async (how: "resolve" | "reject", reason?: unknown) => {
        answer[how](reason);
        await new Promise((r) => setTimeout(r));
    };
    return { asked, settle, heard, controller, change };
}

const field = (id: string) => document.querySelector<HTMLElement>(`[data-field="${id}"]`)!;
const button = (id: string) => field(id).querySelector<HTMLElement>(".calendar-view-field-button")!;
const editor = () => document.querySelector<HTMLInputElement>(".calendar-view-field-editor");
const status = () =>
    document.querySelector("[data-lily-calendar-view-status]")!.textContent!.trim();
const enter = () => key(editor()!, "Enter");
function type(value: string) {
    button("points").click();
    expect(document.activeElement).toBe(editor());
    put(editor()!, value);
    enter();
}
const undo = () => key(button("owner"), "z", { ctrlKey: true });

/** One part of a mouse press, as the browser sends it. */
const mouse = (target: Element, type: string) =>
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));

describe("CalendarView — a save that can fail (tasks.md P89-T1b)", () => {
    test("the field is busy and its editor open until the save settles", async () => {
        const { asked, settle, heard } = mount();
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
        expect(document.activeElement).toBe(button("points"));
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
        ).toBe("Points was not saved");
        expect(status()).toBe("Points was not saved");
        enter();
        await settle("reject", "Taken by another ward");
        expect(document.querySelector(".calendar-view-field-error")!.textContent).toBe(
            "Taken by another ward",
        );
        expect(status()).toBe("Points: Taken by another ward");
        put(editor()!, "9");
        expect(document.querySelector(".calendar-view-field-error")).toBeNull();
        expect(editor()!.hasAttribute("aria-describedby")).toBe(false);
        enter();
        await settle("reject");
        key(editor()!, "Escape");
        expect(document.querySelector(".calendar-view-field-error")).toBeNull();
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
        expect(status()).toBe("Owner is Bo"); // the option's words, not its id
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
        expect(asked).toHaveLength(2);
        expect(field("points").getAttribute("aria-busy")).toBe("true");
        await settle("reject");
        expect(button("points").textContent).toBe("8");
        expect(field("points").querySelector(".calendar-view-field-error")!.textContent).toBe(
            "Points was not saved",
        );
        undo();
        expect(document.querySelector(".calendar-view-field-error")).toBeNull();
        await settle("resolve");
        expect(asked.map((e) => e.value)).toEqual([8, 3, 3]);
        expect(button("points").textContent).toBe("3");
        expect(status()).toBe("Points back to 3");
    });

    test("the next field opens with what the server has now, not with what it had before the save", async () => {
        const { asked, settle } = mount();
        button("points").click();
        put(editor()!, "8");
        key(editor()!, "Tab");
        await settle("resolve", { owner: "b" }); // the save changed the owner too
        expect(field("owner").contains(editor())).toBe(true);
        expect(editor()!.value).toBe("b");
        enter();
        expect(asked).toHaveLength(1);
    });

    test("an undo keeps what the server made of the value", async () => {
        const { settle, asked } = mount();
        type("8");
        await settle("resolve");
        undo();
        await settle("resolve", { points: 4 }); // rounded up, say
        expect(asked[1].value).toBe(3);
        expect(button("points").textContent).toBe("4");
    });

    test("new data from elsewhere shows, and leaves an open editor its draft and its focus", async () => {
        const { asked, change, settle } = mount();
        button("points").click();
        put(editor()!, "8");
        change({ owner: "b" });
        expect(button("owner").textContent).toBe("Bo");
        expect(asked).toHaveLength(0);
        expect(editor()!.value).toBe("8");
        expect(document.activeElement).toBe(editor());
        enter();
        change({ owner: "a" }); // while it is being saved
        expect(field("points").getAttribute("aria-busy")).toBe("true");
        expect(editor()!.readOnly).toBe(true);
        await settle("reject");
        change({ owner: "b" }); // while it says why it failed
        expect(editor()!.getAttribute("aria-invalid")).toBe("true");
        expect(field("points").textContent).toContain("Points was not saved");
        expect(document.activeElement).toBe(editor());
        put(editor()!, "9");
        change({ owner: "a" }); // the message was about the old value
        expect(document.querySelector(".calendar-view-field-error")).toBeNull();
        expect(editor()!.hasAttribute("aria-invalid")).toBe(false);
    });

    test("a consumer that does not send the events again sees an undo that succeeded", async () => {
        const { settle, controller, asked } = mount();
        type("8");
        await settle("resolve");
        controller.setEvents = () => {};
        undo();
        await settle("resolve");
        expect(asked).toHaveLength(2);
        expect(button("points").textContent).toBe("3");
    });

    test("the same failure twice is announced twice, with or without words for the wait", async () => {
        const { settle } = mount({ labels: { ...LABELS, savingEdit: undefined } });
        type("8");
        await settle("reject");
        expect(status()).toBe("Points was not saved");
        enter();
        expect(status()).toBe("");
        await settle("reject");
        expect(status()).toBe("Points was not saved");
    });

    test("an answer that comes after the component is gone is ignored", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const { settle, controller } = mount({ labels: {} });
        type("8");
        controller.destroy();
        await settle("reject");
        expect(warn).not.toHaveBeenCalled();
        expect(editor()!.hasAttribute("aria-invalid")).toBe(false);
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
