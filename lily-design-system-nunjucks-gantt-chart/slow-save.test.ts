// @vitest-environment jsdom
/* A save that can fail (tasks.md P89-T1b): the data grid's contract (its spec §8.170 to §8.173) in this component. */
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import nunjucks from "nunjucks";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import { initGanttChart } from "./gantt-chart.client.js";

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
    editAnnouncement: "{task}: {field} is {value}",
    editRefused: "{task}: {field}: {message}",
    savingEdit: "{task}: saving {field}",
    saveFailed: "{task}: {field} was not saved",
    fieldUndoAnnouncement: "{task}: {field} back to {value}",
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
        `{% from "./gantt-chart.njk" import ganttChart %}{{ ganttChart(opts) }}`,
        {
            opts: {
                label: "B",
                range: { start: "2026-10-01", end: "2026-10-04" },
                tasks: [
                    {
                        id: "t",
                        label: "T",
                        start: "2026-10-01",
                        end: "2026-10-02",
                        values: { points: 3, owner: "a" },
                    },
                ],
                fields: FIELDS,
                editableFields: true,
                labels: LABELS,
                ...macro,
            },
        },
    );
    const root = document.querySelector<HTMLElement>("[data-lily-gantt-chart-root]")!;
    const heard: Edit[] = [];
    root.addEventListener("fieldedit", (e) => heard.push((e as CustomEvent<Edit>).detail));
    const controller = initGanttChart(root, { onFieldEdit, ...options });
    const settle = async (how: "resolve" | "reject", reason?: unknown) => {
        answer[how](reason);
        await new Promise((r) => setTimeout(r));
    };
    return { asked, settle, heard, controller };
}

const field = (id: string) => document.querySelector<HTMLElement>(`td[data-field="${id}"]`)!;
const button = (id: string) => field(id).querySelector<HTMLElement>(".gantt-chart-field-button")!;
const editor = () => document.querySelector<HTMLInputElement>(".gantt-chart-field-editor");
const status = () => document.querySelector("[data-lily-gantt-chart-status]")!.textContent!.trim();
const enter = () => key(editor()!, "Enter");
function type(value: string) {
    button("points").click();
    expect(document.activeElement).toBe(editor());
    put(editor()!, value);
    enter();
}
const undo = () => key(document.querySelector("td[data-row]")!, "z", { ctrlKey: true });

/** One part of a mouse press, as the browser sends it. */
const mouse = (target: Element, type: string) =>
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));

describe("GanttChart — a save that can fail (tasks.md P89-T1b)", () => {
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
        expect(document.activeElement).toBe(document.querySelector('td[tabindex="0"]'));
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
        expect(document.querySelector(".gantt-chart-field-error")!.textContent).toBe(
            "Taken by another ward",
        );
        expect(status()).toBe("T: Points: Taken by another ward");
        put(editor()!, "9");
        expect(document.querySelector(".gantt-chart-field-error")).toBeNull();
        expect(editor()!.hasAttribute("aria-describedby")).toBe(false);
        enter();
        await settle("reject");
        key(editor()!, "Escape");
        expect(document.querySelector(".gantt-chart-field-error")).toBeNull();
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
        expect(asked).toHaveLength(2);
        expect(field("points").getAttribute("aria-busy")).toBe("true");
        await settle("reject");
        expect(button("points").textContent).toBe("8");
        expect(field("points").querySelector(".gantt-chart-field-error")!.textContent).toBe(
            "T: Points was not saved",
        );
        undo();
        expect(document.querySelector(".gantt-chart-field-error")).toBeNull();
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
        expect(document.querySelectorAll(".gantt-chart-field-editor")).toHaveLength(1);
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

describe("GanttChart — a date or progress change that can fail (tasks.md P89-T1j)", () => {
    const PICKER = Object.fromEntries(
        "previousYear previousMonth previousWeek previousDay nextDay nextWeek nextMonth nextYear confirm cancel"
            .split(" ")
            .map((name) => [name, name]),
    );

    function mountDates(extra: Record<string, unknown> = {}) {
        const asked: unknown[][] = [];
        const answers: { resolve: () => void; reject: (reason?: unknown) => void }[] = [];
        const onTaskChange = (...args: unknown[]) => {
            asked.push(args);
            return new Promise<void>((resolve, reject) => answers.push({ resolve, reject }));
        };
        const labels = {
            ...LABELS,
            startLabel: "Start",
            endLabel: "End",
            percentLabel: "Progress",
            saveLabel: "Save",
            cancelLabel: "Cancel",
            dateTimePickerLabels: PICKER,
        };
        const { controller } = mount(
            {
                onTaskChange,
                labels: {
                    dateAnnouncement: (t: string, s: string, e: string) => `${t}: ${s} to ${e}`,
                },
                ...extra,
            },
            { labels, range: { start: "2026-10-01", end: "2026-10-10" } },
        );
        const answer = async (how: "resolve" | "reject") => {
            answers.at(-1)![how]();
            await new Promise((r) => setTimeout(r));
        };
        return { asked, answer, controller };
    }

    const taskRow = () => document.querySelector<HTMLElement>("[data-lily-gantt-chart-start]")!;
    const starts = () => taskRow().getAttribute("data-lily-gantt-chart-start");
    const cell = () => document.querySelector<HTMLElement>('[data-row][data-col][tabindex="0"]')!;
    const region = () =>
        document.querySelector<HTMLElement>("[data-lily-gantt-chart-edit-row]:not([hidden])");
    const save = () => region()!.querySelector<HTMLButtonElement>(".gantt-chart-save-button")!;
    const cancel = () => region()!.querySelector<HTMLButtonElement>(".gantt-chart-cancel-button")!;
    const percent = () => region()!.querySelector<HTMLInputElement>(".gantt-chart-percent-input")!;
    const dates = () =>
        Array.from(
            region()!.querySelectorAll<HTMLInputElement>("[data-lily-date-time-picker-input]"),
        );
    const values = () =>
        Array.from(
            region()!.querySelectorAll<HTMLInputElement>(
                "[data-lily-date-time-picker-hidden-input]",
            ),
        ).map((i) => i.value);
    const errors = () => Array.from(document.querySelectorAll(".gantt-chart-field-error"));
    function type(input: HTMLInputElement, value: string) {
        put(input, value);
        input.dispatchEvent(new Event("blur", { bubbles: true }));
    }
    function openRegion(start = "2026-10-03") {
        key(cell(), "Enter");
        type(dates()[1], "2026-10-05");
        type(dates()[0], start);
    }
    const move = () => key(cell(), "ArrowRight", { altKey: true });

    test("the region stays open and busy until the save settles, with the old dates on the row", async () => {
        const { asked, answer } = mountDates();
        openRegion();
        save().click();
        expect(asked).toEqual([["t", "2026-10-03", "2026-10-05"]]);
        expect(region()).not.toBeNull();
        expect(save().getAttribute("aria-disabled")).toBe("true");
        expect(taskRow().getAttribute("aria-busy")).toBe("true");
        expect(starts()).toBe("2026-10-01");
        expect(status()).toBe("T: saving Start – End");
        cancel().click();
        key(cancel(), "Escape");
        expect(region()).not.toBeNull();
        await answer("resolve");
        expect(region()).toBeNull();
        expect(starts()).toBe("2026-10-03");
        expect(taskRow().hasAttribute("aria-busy")).toBe(false);
        expect(status()).toBe("T: 2026-10-03 to 2026-10-05");
        expect(document.activeElement).toBe(cell());
    });

    test("a failed save keeps the drafts and says so beside Save, and can be tried again", async () => {
        const { asked, answer } = mountDates();
        openRegion();
        save().click();
        await answer("reject");
        expect(values()).toEqual(["2026-10-03", "2026-10-05"]);
        expect(starts()).toBe("2026-10-01");
        expect(status()).toBe("T: Start – End was not saved");
        expect(errors()).toHaveLength(1);
        expect(save().getAttribute("aria-describedby")).toBe(errors()[0].id);
        expect(save().hasAttribute("aria-disabled")).toBe(false);
        save().click();
        expect(errors()).toHaveLength(0);
        expect(asked).toHaveLength(2);
        await answer("resolve");
        expect(starts()).toBe("2026-10-03");
    });

    test("cancelling after a failure takes the message with it", async () => {
        const { answer } = mountDates();
        openRegion();
        save().click();
        await answer("reject");
        cancel().click();
        expect(region()).toBeNull();
        expect(errors()).toHaveLength(0);
    });

    test("a move that fails puts the dates back and says so under the task's name, or beside Save once it is opened", async () => {
        const { answer } = mountDates();
        cell().focus();
        move();
        expect(starts()).toBe("2026-10-01");
        await answer("reject");
        expect(starts()).toBe("2026-10-01");
        expect(errors()).toHaveLength(1);
        expect(errors()[0].closest("th")).not.toBeNull();
        expect(document.activeElement).toBe(cell());
        key(cell(), "Enter");
        expect(errors()).toHaveLength(1);
        expect(save().getAttribute("aria-describedby")).toBe(errors()[0].id);
    });

    test("a move keeps the keyboard cursor on its cell, though the cells are drawn again", async () => {
        const sync = mountDates({ onTaskChange: () => undefined });
        cell().focus();
        move();
        expect(starts()).toBe("2026-10-02");
        expect(document.activeElement).toBe(cell());
        sync.controller.destroy();
        const { answer } = mountDates();
        cell().focus();
        move();
        expect(document.activeElement).toBe(cell());
        await answer("resolve");
        expect(document.activeElement).toBe(cell());
    });

    test("only one change is saved at a time, and the task's region does not open meanwhile", async () => {
        const { asked, answer } = mountDates();
        cell().focus();
        move();
        move();
        key(cell(), "Enter");
        expect(region()).toBeNull();
        expect(asked).toHaveLength(1);
        expect(status()).toBe("T: saving Start – End");
        await answer("resolve");
        expect(starts()).toBe("2026-10-02");
    });

    test("something typed while the save runs is not thrown away", async () => {
        const { answer } = mountDates();
        openRegion();
        save().click();
        put(percent(), "70");
        await answer("resolve");
        expect(percent().value).toBe("70");
    });

    test("focus that has moved on stays where it is", async () => {
        const { answer } = mountDates();
        const elsewhere = document.createElement("button");
        openRegion();
        document.body.append(elsewhere);
        save().click();
        elsewhere.focus();
        await answer("resolve");
        expect(region()).toBeNull();
        expect(document.activeElement).toBe(elsewhere);
    });

    test("a change of progress alone is named by the progress label", async () => {
        const { answer } = mountDates();
        key(cell(), "Enter");
        put(percent(), "70");
        save().click();
        await answer("reject");
        expect(status()).toBe("T: Progress was not saved");
    });

    test("an answer that comes after the chart is gone is ignored", async () => {
        const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
        const { answer, controller } = mountDates();
        cell().focus();
        move();
        controller.destroy();
        await answer("reject");
        expect(warn).not.toHaveBeenCalled();
        expect(errors()).toHaveLength(0);
    });

    test("opening the region again shows the dates that were saved, not the ones the page came with", () => {
        const { controller } = mountDates({ onTaskChange: () => undefined });
        openRegion();
        save().click();
        key(cell(), "Enter");
        expect(values()).toEqual(["2026-10-03", "2026-10-05"]);
        controller.destroy();
    });
});
