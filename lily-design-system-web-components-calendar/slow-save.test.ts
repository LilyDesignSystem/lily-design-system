/* A save that can fail (tasks.md P89-T1b): the data grid's contract (its spec §8.170 to §8.173) in this component. */
import { afterEach, describe, expect, test, vi } from "vitest";

import "@lilydesignsystem/web-components-date-time-picker";
import { CalendarView } from "./calendar-view.js";

if (!customElements.get("lily-calendar-view")) {
    customElements.define("lily-calendar-view", CalendarView);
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
    undoAnnouncement: (_: string, h: string, text: string) => `${h} back to ${text}`,
};

/** The component, with a server that answers when the test says so and data that changes only once a save has succeeded. */
function mount(atOnce?: Record<string, unknown>) {
    const asked: Edit[] = [];
    let values: Record<string, unknown> = { points: 3, owner: "a" };
    let answer!: { resolve: (value?: unknown) => void; reject: (reason?: unknown) => void };
    const draw = () => (view.events = [{ id: "e", date: "2026-01-06", title: "E", values }]);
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
    const view = document.createElement("lily-calendar-view") as CalendarView;
    view.setAttribute("label", "B");
    view.labels = labels;
    view.setAttribute("view", "agenda");
    view.setAttribute("anchor-date", "2026-01-15");
    view.eventFields = FIELDS;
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
const button = (id: string) => field(id).querySelector<HTMLElement>(".calendar-view-field-button")!;
const editor = () => document.querySelector<HTMLInputElement>(".calendar-view-field-editor");
const status = () => document.querySelector("[aria-live]")!.textContent!.trim();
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
        view.events = [{ id: "n", date: "2026-01-06", title: "N" }, ...view.events]; // one more above it
        expect(editor()!.value).toBe("8");
        expect(document.activeElement).toBe(editor());
        key(editor()!, "Escape");
        expect(document.activeElement!.closest("[data-event-key]")!.textContent).toContain(
            "Points 3",
        );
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
