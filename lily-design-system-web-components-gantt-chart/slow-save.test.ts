/* A save that can fail (tasks.md P89-T1b): the data grid's contract (its spec §8.170 to §8.173) in this component. */
import { afterEach, describe, expect, test, vi } from "vitest";

import "@lilydesignsystem/web-components-date-time-picker";
import { GanttChart } from "./gantt-chart.js";

if (!customElements.get("lily-gantt-chart")) {
    customElements.define("lily-gantt-chart", GanttChart);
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
    const draw = () =>
        (view.tasks = [{ id: "t", label: "T", start: "2026-10-01", end: "2026-10-02", values }]);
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
    const view = document.createElement("lily-gantt-chart") as GanttChart;
    view.setAttribute("label", "B");
    view.labels = labels;
    view.range = { start: "2026-10-01", end: "2026-10-04" };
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

const field = (id: string) => document.querySelector<HTMLElement>(`td[data-field="${id}"]`)!;
const button = (id: string) => field(id).querySelector<HTMLElement>(".gantt-chart-field-button")!;
const editor = () => document.querySelector<HTMLInputElement>(".gantt-chart-field-editor");
const status = () => document.querySelector("[aria-live]")!.textContent!.trim();
const enter = () => key(editor()!, "Enter");
function type(value: string) {
    button("points").click();
    expect(document.activeElement).toBe(editor());
    put(editor()!, value);
    enter();
}
const undo = () =>
    key(document.querySelector(".gantt-chart-td[data-row]")!, "z", { ctrlKey: true });

/** One part of a mouse press, as the browser sends it. */
const mouse = (target: Element, type: string) =>
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));

describe("GanttChart — a save that can fail (tasks.md P89-T1b)", () => {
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
        expect(document.activeElement).toBe(
            document.querySelector('.gantt-chart-td[tabindex="0"]'),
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
        expect(
            document.getElementById(editor()!.getAttribute("aria-describedby")!)!.textContent,
        ).toBe("Points was not saved");
        expect(status()).toBe("Points was not saved");
        enter();
        await settle("reject", "Taken by another ward");
        expect(document.querySelector(".gantt-chart-field-error")!.textContent).toBe(
            "Taken by another ward",
        );
        expect(status()).toBe("Points: Taken by another ward");
        put(editor()!, "9");
        expect(document.querySelector(".gantt-chart-field-error")).toBeNull();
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
        expect(field("points").querySelector(".gantt-chart-field-error")!.textContent).toBe(
            "Points was not saved",
        );
        undo();
        expect(document.querySelector(".gantt-chart-field-error")).toBeNull();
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
        view.tasks = [
            { id: "n", label: "N", start: "2026-10-01", end: "2026-10-02" },
            ...view.tasks,
        ]; // one more above it
        expect(editor()!.value).toBe("8");
        expect(document.activeElement).toBe(editor());
        key(editor()!, "Escape");
        expect(document.activeElement!.closest("tr")).toBe(field("points").closest("tr"));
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
});

/** The dates and progress of a task, saved by a server that answers when the test says so (tasks.md P89-T1j). */
function mountDates() {
    let answer!: { resolve: (value?: unknown) => void; reject: (reason?: unknown) => void };
    const onTaskChange = vi.fn(
        () => new Promise((resolve, reject) => (answer = { resolve, reject })),
    );
    const view = document.createElement("lily-gantt-chart") as GanttChart;
    view.setAttribute("label", "B");
    view.labels = {
        startLabel: "Start",
        endLabel: "End",
        percentLabel: "Progress",
        saveLabel: "Save",
        cancelLabel: "Cancel",
        dateTimePickerLabels: {
            previousYear: "py",
            previousMonth: "pm",
            previousWeek: "pw",
            previousDay: "pd",
            nextDay: "nd",
            nextWeek: "nw",
            nextMonth: "nm",
            nextYear: "ny",
            confirm: "ok",
            cancel: "no",
        },
        dateAnnouncement: (_: string, start: string, end: string) => `${start} to ${end}`,
        savingEdit: (_: string, h: string) => `Saving ${h}`,
        saveFailed: (_: string, h: string) => `${h} was not saved`,
    };
    view.range = { start: "2026-10-01", end: "2026-10-04" };
    const tasks = [
        { id: "t", label: "T", start: "2026-10-01", end: "2026-10-02", percentComplete: 40 },
        { id: "u", label: "U", start: "2026-10-02", end: "2026-10-02" },
    ];
    view.tasks = tasks;
    view.onTaskChange = onTaskChange;
    document.body.appendChild(view);
    const settle = async (how: "resolve" | "reject", reason?: unknown) => {
        answer[how](reason);
        await new Promise((r) => setTimeout(r));
    };
    return { onTaskChange, settle, view, redraw: () => (view.tasks = [...tasks]) };
}

const said = () => document.querySelector(".gantt-chart-status")!.textContent!.trim();
const cell = () => document.querySelector<HTMLElement>('[data-row][data-col][tabindex="0"]')!;
const taskRow = (id: string) => document.querySelector<HTMLElement>(`tr[data-task-id="${id}"]`)!;
const region = () => document.querySelector<HTMLElement>(".gantt-chart-edit-row");
const save = () => document.querySelector<HTMLButtonElement>(".gantt-chart-save-button")!;
const percent = () => document.querySelector<HTMLInputElement>(".gantt-chart-percent-input")!;
function openRegion(): void {
    cell().focus();
    key(cell(), "Enter");
}
/** The keyboard move of the first task by one column. */
const moveLater = () => key(cell(), "ArrowRight", { altKey: true });

describe("GanttChart — a date or progress change that can fail (tasks.md P89-T1j)", () => {
    test("the edit region stays open and busy until the save settles", async () => {
        const { settle } = mountDates();
        openRegion();
        save().click();
        expect(region()).not.toBeNull();
        expect(taskRow("t").getAttribute("aria-busy")).toBe("true");
        expect(save().getAttribute("aria-disabled")).toBe("true");
        expect(said()).toBe("Saving Start – End");
        await settle("resolve");
        expect(region()).toBeNull();
        expect(taskRow("t").hasAttribute("aria-busy")).toBe(false);
        expect(said()).toBe("2026-10-01 to 2026-10-02");
        expect(document.activeElement).toBe(cell());
    });

    test("a save that fails keeps the drafts, says so by Save, and can be tried again", async () => {
        const { onTaskChange, settle } = mountDates();
        openRegion();
        put(percent(), "70");
        save().click();
        expect(said()).toBe("Saving Progress");
        await settle("reject", new Error("secret"));
        expect(percent().value).toBe("70");
        const message = document.getElementById(save().getAttribute("aria-describedby")!)!;
        expect(message.textContent).toBe("Progress was not saved");
        expect(said()).toBe("Progress was not saved");
        expect(save().hasAttribute("aria-disabled")).toBe(false);
        save().click();
        expect(onTaskChange).toHaveBeenCalledTimes(2);
        await settle("resolve");
        expect(region()).toBeNull();
        expect(document.querySelector(".gantt-chart-field-error")).toBeNull();
    });

    test("new data while the save runs, or after it failed, keeps the region and its drafts", async () => {
        const { settle, redraw } = mountDates();
        const endPicker = () =>
            document.querySelector(".gantt-chart-end-picker") as HTMLElement & {
                value: string;
                onChange?: (value: string) => void;
            };
        openRegion();
        put(percent(), "70");
        endPicker().value = "2026-10-03";
        endPicker().onChange?.("2026-10-03"); // as the picker reports a choice
        save().click();
        redraw();
        expect(endPicker().value).toBe("2026-10-03");
        expect(percent().value).toBe("70");
        expect(taskRow("t").getAttribute("aria-busy")).toBe("true");
        expect(save().getAttribute("aria-disabled")).toBe("true");
        await settle("reject");
        redraw();
        expect(percent().value).toBe("70");
        expect(region()!.querySelector(".gantt-chart-field-error")!.textContent).toBe(
            "Start – End was not saved",
        );
        expect(document.querySelectorAll(".gantt-chart-field-error")).toHaveLength(1);
    });

    test("data set as the save succeeds closes the region and focuses the grid", async () => {
        const { settle, view } = mountDates();
        openRegion();
        view.onTaskChange = () => {
            view.tasks = [{ id: "t", label: "T", start: "2026-10-01", end: "2026-10-03" }];
        };
        save().click();
        expect(region()).toBeNull();
        expect(document.activeElement).toBe(cell());
        void settle;
    });

    test("a move that fails is said by the task, with your own reason when you give one", async () => {
        const { settle, redraw } = mountDates();
        cell().focus();
        moveLater();
        expect(taskRow("t").getAttribute("aria-busy")).toBe("true");
        await settle("reject", "The ward is closed then");
        expect(taskRow("t").hasAttribute("aria-busy")).toBe(false);
        const said1 = () => taskRow("t").querySelector("th .gantt-chart-field-error")!.textContent;
        expect(said1()).toBe("The ward is closed then");
        expect(said()).toContain("The ward is closed then");
        redraw();
        expect(said1()).toBe("The ward is closed then");
    });

    test("one save at a time: nothing is changed, cancelled or opened meanwhile", async () => {
        const { onTaskChange, settle } = mountDates();
        openRegion();
        save().click();
        save().click();
        document.querySelector<HTMLElement>(".gantt-chart-cancel-button")!.click();
        key(percent(), "Escape");
        moveLater();
        expect(onTaskChange).toHaveBeenCalledTimes(1);
        expect(region()).not.toBeNull();
        expect(said()).toBe("Saving Start – End");
        await settle("resolve");
        expect(region()).toBeNull();
    });

    test("what is typed while the save runs is not thrown away", async () => {
        const { settle } = mountDates();
        openRegion();
        save().click();
        put(percent(), "90");
        await settle("resolve");
        expect(percent().value).toBe("90");
        expect(save().hasAttribute("aria-disabled")).toBe(false);
    });

    test("nobody who has moved on while the save ran is brought back to the grid", async () => {
        const { settle } = mountDates();
        openRegion();
        save().click();
        const elsewhere = document.body.appendChild(document.createElement("button"));
        elsewhere.focus();
        await settle("resolve");
        expect(region()).toBeNull();
        expect(document.activeElement).toBe(elsewhere);
    });

    test("an answer that comes after the component is gone is ignored", async () => {
        const { settle, view } = mountDates();
        cell().focus();
        moveLater();
        view.remove();
        await expect(settle("reject")).resolves.toBeUndefined();
    });
});
