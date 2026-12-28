/* A save that can fail (tasks.md P89-T1b): the data grid's contract (its spec §8.170 to §8.173) in this component. */
import { ApplicationRef, Component, signal } from "@angular/core";
import { TestBed, type ComponentFixture } from "@angular/core/testing";
import { fireEvent as send } from "@testing-library/dom";
import { afterEach, describe, expect, test, vi } from "vitest";

import { GanttChart } from "./gantt-chart.component";

let shown: ComponentFixture<unknown> | undefined;
afterEach(() => shown?.destroy());

/** Lets promises, change detection and the focus that follows a render run. */
/** Until Angular has drawn what changed: a time alone is a guess, and a busy machine can miss it. */
const flush = async () => {
    await new Promise((resolve) => setTimeout(resolve, 5));
    await TestBed.inject(ApplicationRef).whenStable();
};
const fireEvent = new Proxy(
    {} as Record<
        "blur" | "change" | "click" | "dblClick" | "input" | "keyDown",
        (el: Element, init?: object) => Promise<void>
    >,
    {
        get: (_, name: "click") => async (el: Element, init?: object) => {
            send[name](el, init);
            await flush();
        },
    },
);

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

/** The component in an app whose server answers when the test says so, and whose data changes only once a save has succeeded. */
@Component({
    imports: [GanttChart],
    template: `<lily-gantt-chart label="B" [range]="range" [tasks]="[{ id: 't', label: 'T', start: '2026-10-01', end: '2026-10-02', values: values() }]" [fields]="fields" [labels]="labels" [fieldEditHandler]="save" (fieldEdit)="heard.push($event)" />`,
})
class App {
    readonly fields = FIELDS;
    readonly labels = labels;
    readonly range = { start: "2026-10-01", end: "2026-10-04" };
    readonly values = signal<Record<string, unknown>>({ points: 3, owner: "a" });
    readonly asked: Edit[] = [];
    readonly heard: Edit[] = [];
    answer!: { resolve: (value?: unknown) => void; reject: (reason?: unknown) => void };
    atOnce?: Record<string, unknown>;

    readonly save = (edit: Edit): unknown => {
        this.asked.push(edit);
        const keep = (more: unknown) =>
            this.values.update((now) => ({
                ...now,
                [edit.fieldId]: edit.value,
                ...(more as object),
            }));
        if (this.atOnce) return keep(this.atOnce);
        return new Promise((resolve, reject) => (this.answer = { resolve, reject })).then(keep);
    };
}

async function mount(atOnce?: Record<string, unknown>) {
    const fixture = TestBed.createComponent(App);
    shown = fixture;
    const app = fixture.componentInstance;
    app.atOnce = atOnce;
    fixture.autoDetectChanges();
    await flush();
    return {
        asked: app.asked,
        heard: app.heard,
        settle: async (how: "resolve" | "reject", reason?: unknown) => {
            app.answer[how](reason);
            await flush();
        },
        change: async (next: Record<string, unknown>) => {
            app.values.update((now) => ({ ...now, ...next }));
            await flush();
        },
        unmount: () => fixture.destroy(),
    };
}

const field = (id: string) => document.querySelector<HTMLElement>(`td[data-field="${id}"]`)!;
const button = (id: string) => field(id).querySelector<HTMLElement>(".gantt-chart-field-button")!;
const editor = () => document.querySelector<HTMLInputElement>(".gantt-chart-field-editor");
const status = () => document.querySelector("[aria-live]")!.textContent!.trim();
const enter = () => fireEvent.keyDown(editor()!, { key: "Enter" });
async function type(value: string) {
    await fireEvent.click(button("points"));
    await vi.waitFor(() => expect(document.activeElement).toBe(editor()));
    await fireEvent.input(editor()!, { target: { value } });
    await enter();
}
const undo = () =>
    fireEvent.keyDown(document.querySelector(".gantt-table-td[data-row]")!, {
        key: "z",
        ctrlKey: true,
    });

/** One part of a mouse press, as the browser sends it. */
const mouse = (target: Element, type: string) =>
    target.dispatchEvent(new MouseEvent(type, { bubbles: true, cancelable: true }));

describe("GanttChart — a save that can fail (tasks.md P89-T1b)", () => {
    test("the field is busy and its editor open until the save settles", async () => {
        const { asked, heard, settle } = await mount();
        await type("8");
        expect(heard).toEqual(asked); // the output comes too
        expect(field("points").getAttribute("aria-busy")).toBe("true");
        expect(editor()!.readOnly).toBe(true);
        expect(editor()!.value).toBe("8");
        expect(status()).toBe("Saving Points");
        await settle("resolve");
        expect(editor()).toBeNull();
        expect(field("points").hasAttribute("aria-busy")).toBe(false);
        expect(button("points").textContent).toBe("8");
        expect(status()).toBe("Points is 8");
        expect(document.activeElement).toBe(
            document.querySelector('.gantt-table-td[tabindex="0"]'),
        );
        expect(asked).toHaveLength(1);
    });

    test("a save that fails keeps the draft, says so, and can be tried again", async () => {
        const { asked, settle } = await mount();
        await type("8");
        await settle("reject", new Error("Failed to fetch"));
        expect(editor()!.value).toBe("8");
        expect(editor()!.readOnly).toBe(false);
        expect(editor()!.getAttribute("aria-invalid")).toBe("true");
        expect(
            document.getElementById(editor()!.getAttribute("aria-describedby")!)!.textContent,
        ).toBe("Points was not saved");
        expect(status()).toBe("Points was not saved");
        await enter();
        await settle("reject", "Taken by another ward");
        expect(document.querySelector(".gantt-chart-field-error")!.textContent).toBe(
            "Taken by another ward",
        );
        expect(status()).toBe("Points: Taken by another ward");
        await fireEvent.input(editor()!, { target: { value: "9" } });
        expect(document.querySelector(".gantt-chart-field-error")).toBeNull();
        await fireEvent.keyDown(editor()!, { key: "Escape" });
        expect(button("points").textContent).toBe("3");
        await undo(); // a save that failed is not there to undo
        expect(asked).toHaveLength(2);
    });

    test("one save at a time: nothing else is saved, opened or cancelled meanwhile", async () => {
        const { asked, settle } = await mount();
        await type("8");
        await enter();
        await fireEvent.blur(editor()!);
        await fireEvent.keyDown(editor()!, { key: "Escape" });
        await fireEvent.click(button("owner"));
        await undo();
        expect(asked).toHaveLength(1);
        expect(field("points").contains(editor())).toBe(true);
        await settle("resolve");
        // A select cannot be read-only, so a choice made while it is saved is put back.
        await fireEvent.click(button("owner"));
        await fireEvent.change(editor()!, { target: { value: "b" } });
        expect(editor()!.getAttribute("aria-disabled")).toBe("true");
        await fireEvent.change(editor()!, { target: { value: "a" } });
        expect(editor()!.value).toBe("b");
        await settle("resolve");
        expect(button("owner").textContent).toBe("Bo");
        expect(status()).toBe("Owner is Bo"); // the option's words, not its id (P89-T1d)
        expect(asked).toHaveLength(2);
    });

    test("Tab goes to the next field once the save has succeeded, and nobody who has moved on is brought back", async () => {
        const { settle } = await mount();
        await fireEvent.click(button("points"));
        await vi.waitFor(() => expect(document.activeElement).toBe(editor()));
        await fireEvent.input(editor()!, { target: { value: "8" } });
        await fireEvent.keyDown(editor()!, { key: "Tab" });
        expect(field("points").contains(editor())).toBe(true);
        await settle("resolve");
        await vi.waitFor(() => expect(field("owner").contains(editor())).toBe(true));
        await fireEvent.keyDown(editor()!, { key: "Escape" });
        await type("9");
        editor()!.blur();
        await settle("resolve");
        expect(editor()).toBeNull();
        expect(document.activeElement).toBe(document.body);
    });

    test("the next field opens with what the server has now, not with what it had before the save", async () => {
        const { asked, settle } = await mount();
        await fireEvent.click(button("points"));
        await vi.waitFor(() => expect(document.activeElement).toBe(editor()));
        await fireEvent.input(editor()!, { target: { value: "8" } });
        await fireEvent.keyDown(editor()!, { key: "Tab" });
        await settle("resolve", { owner: "b" }); // the save changed the owner too
        await vi.waitFor(() => expect(field("owner").contains(editor())).toBe(true));
        expect(editor()!.value).toBe("b");
        await enter();
        expect(asked).toHaveLength(1);
    });

    test("an undo that fails leaves the value, says so by the field, and is still there to try again", async () => {
        const { asked, settle } = await mount();
        await type("8");
        await settle("resolve");
        await undo();
        await undo(); // waits for the first
        expect(asked).toHaveLength(2);
        expect(field("points").getAttribute("aria-busy")).toBe("true");
        await settle("reject");
        expect(button("points").textContent).toBe("8");
        expect(field("points").querySelector(".gantt-chart-field-error")!.textContent).toBe(
            "Points was not saved",
        );
        await undo();
        expect(document.querySelector(".gantt-chart-field-error")).toBeNull();
        await settle("resolve");
        expect(asked.map((e) => e.value)).toEqual([8, 3, 3]);
        expect(button("points").textContent).toBe("3");
        expect(status()).toBe("Points back to 3");
    });

    test("Tab opens the next field from what an app that saves at once has just changed", async () => {
        const { asked } = await mount({ owner: "b" });
        await fireEvent.click(button("points"));
        await vi.waitFor(() => expect(document.activeElement).toBe(editor()));
        await fireEvent.input(editor()!, { target: { value: "8" } });
        await fireEvent.keyDown(editor()!, { key: "Tab" });
        await vi.waitFor(() => expect(editor()?.tagName).toBe("SELECT"));
        expect(editor()!.value).toBe("b");
        await vi.waitFor(() => expect(document.activeElement).toBe(editor()));
        expect(asked).toHaveLength(1);
    });

    test("new data from elsewhere shows, and leaves an open editor its draft and its focus", async () => {
        const { asked, change } = await mount();
        await change({ owner: "b" });
        expect(button("owner").textContent!.trim()).toBe("Bo");
        await fireEvent.click(button("points"));
        await vi.waitFor(() => expect(document.activeElement).toBe(editor()));
        await fireEvent.input(editor()!, { target: { value: "8" } });
        await change({ owner: "a" });
        expect(button("owner").textContent!.trim()).toBe("Ann");
        expect(editor()!.value).toBe("8");
        expect(document.activeElement).toBe(editor());
        expect(asked).toHaveLength(0);
    });

    test("an answer that comes after the component is gone is ignored", async () => {
        const { settle, unmount } = await mount();
        await type("8");
        const failed = vi.spyOn(labels, "saveFailed");
        unmount();
        await settle("reject");
        expect(failed).not.toHaveBeenCalled();
        failed.mockRestore();
    });

    test("a press on another field keeps this one open until its click has arrived (P89-T1c)", async () => {
        const { asked } = await mount();
        await fireEvent.click(button("points"));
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

/** The dates and progress of a task, saved by a server that answers when the test says so (tasks.md P89-T1j). */
@Component({
    imports: [GanttChart],
    template: `<lily-gantt-chart label="B" [range]="range" [tasks]="tasks" [labels]="labels" [taskChangeHandler]="save" />`,
})
class Dates {
    readonly range = { start: "2026-10-01", end: "2026-10-04" };
    readonly tasks = [
        { id: "t", label: "T", start: "2026-10-01", end: "2026-10-02", percentComplete: 40 },
        { id: "u", label: "U", start: "2026-10-02", end: "2026-10-02" },
    ];
    readonly labels = {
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
    answer!: { resolve: (value?: unknown) => void; reject: (reason?: unknown) => void };
    readonly save = vi.fn(
        () => new Promise((resolve, reject) => (this.answer = { resolve, reject })),
    );
}

async function mountDates() {
    const fixture = TestBed.createComponent(Dates);
    shown = fixture;
    const app = fixture.componentInstance;
    fixture.autoDetectChanges();
    await flush();
    return {
        onTaskChange: app.save,
        settle: async (how: "resolve" | "reject", reason?: unknown) => {
            app.answer[how](reason);
            await flush();
        },
        unmount: () => fixture.destroy(),
    };
}

const said = () => document.querySelector(".gantt-chart-status")!.textContent!.trim();
const cell = () => document.querySelector<HTMLElement>('.gantt-table-td[tabindex="0"]')!;
const taskRow = (id: string) => document.querySelector<HTMLElement>(`tr[data-task-id="${id}"]`)!;
const region = () => document.querySelector<HTMLElement>(".gantt-chart-edit-row");
const save = () => document.querySelector<HTMLElement>(".gantt-chart-save-button")!;
const percent = () => document.querySelector<HTMLInputElement>(".gantt-chart-percent-input")!;
const openRegion = () => fireEvent.keyDown(cell(), { key: "Enter" });
/** The keyboard move of the first task by one column. */
const moveLater = () => fireEvent.keyDown(cell(), { key: "ArrowRight", altKey: true });

describe("GanttChart — a date or progress change that can fail (tasks.md P89-T1j)", () => {
    test("the edit region stays open and busy until the save settles", async () => {
        const { settle } = await mountDates();
        await openRegion();
        await fireEvent.click(save());
        expect(region()).not.toBeNull();
        expect(taskRow("t").getAttribute("aria-busy")).toBe("true");
        expect(save().getAttribute("aria-disabled")).toBe("true");
        expect(said()).toBe("Saving Start – End");
        await settle("resolve");
        expect(region()).toBeNull();
        expect(taskRow("t").hasAttribute("aria-busy")).toBe(false);
        expect(said()).toBe("2026-10-01 to 2026-10-02");
        await vi.waitFor(() => expect(document.activeElement).toBe(cell()));
    });

    test("a save that fails keeps the drafts, says so by Save, and can be tried again", async () => {
        const { onTaskChange, settle } = await mountDates();
        await openRegion();
        await fireEvent.input(percent(), { target: { value: "70" } });
        await fireEvent.click(save());
        expect(said()).toBe("Saving Progress");
        await settle("reject", new Error("secret"));
        expect(percent().value).toBe("70");
        const message = document.getElementById(save().getAttribute("aria-describedby")!)!;
        expect(message.textContent!.trim()).toBe("Progress was not saved");
        expect(said()).toBe("Progress was not saved");
        expect(save().hasAttribute("aria-disabled")).toBe(false);
        await fireEvent.click(save());
        expect(onTaskChange).toHaveBeenCalledTimes(2);
        await settle("resolve");
        expect(region()).toBeNull();
        expect(document.querySelector(".gantt-chart-field-error")).toBeNull();
    });

    test("a move that fails is said by the task, with your own reason when you give one", async () => {
        const { settle } = await mountDates();
        await moveLater();
        expect(taskRow("t").getAttribute("aria-busy")).toBe("true");
        await settle("reject", "The ward is closed then");
        expect(taskRow("t").hasAttribute("aria-busy")).toBe(false);
        expect(taskRow("t").querySelector("th .gantt-chart-field-error")!.textContent!.trim()).toBe(
            "The ward is closed then",
        );
        expect(said()).toContain("The ward is closed then");
    });

    test("one save at a time: nothing is changed, cancelled or opened meanwhile", async () => {
        const { onTaskChange, settle } = await mountDates();
        await openRegion();
        await fireEvent.click(save());
        await fireEvent.click(save());
        await fireEvent.click(document.querySelector(".gantt-chart-cancel-button")!);
        await fireEvent.keyDown(percent(), { key: "Escape" });
        await moveLater();
        expect(onTaskChange).toHaveBeenCalledTimes(1);
        expect(region()).not.toBeNull();
        expect(said()).toBe("Saving Start – End");
        await settle("resolve");
        expect(region()).toBeNull();
    });

    test("what is typed while the save runs is not thrown away", async () => {
        const { settle } = await mountDates();
        await openRegion();
        await fireEvent.click(save());
        await fireEvent.input(percent(), { target: { value: "90" } });
        await settle("resolve");
        expect(percent().value).toBe("90");
    });

    test("nobody who has moved on while the save ran is brought back to the grid", async () => {
        const { settle } = await mountDates();
        await openRegion();
        await fireEvent.click(save());
        const elsewhere = document.body.appendChild(document.createElement("button"));
        elsewhere.focus();
        await settle("resolve");
        expect(region()).toBeNull();
        expect(document.activeElement).toBe(elsewhere);
        elsewhere.remove();
    });

    test("an answer that comes after the component is gone is ignored", async () => {
        const { settle, unmount } = await mountDates();
        await moveLater();
        unmount();
        await expect(settle("reject")).resolves.toBeUndefined();
    });
});
