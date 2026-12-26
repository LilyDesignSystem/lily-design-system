/* New data leaves the focus where it is, and is shown (tasks.md P89-T1i). */
import { cleanup, render } from "./test-utils";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, test } from "vitest";

import { GanttChart, type GanttTask } from "./GanttChart";

afterEach(cleanup);

/** The same data in new objects, as an app gets it from its server. */
const again = <T,>(data: T): T => structuredClone(data);
const FIELDS = [
    { id: "points", header: "Points", type: "number" as const, editable: true },
    { id: "note", header: "Note", editable: false },
];
const all = (selector: string) => [...document.querySelectorAll<HTMLElement>(selector)];
const text = (selector: string) => all(selector).map((el) => el.textContent!.trim());

/** Every control that can hold the focus still holds it, and is the same element, after `change`. */
function expectFocusKept(change: () => void) {
    const controls = all("button, a[href], input, select, [tabindex]");
    let held = 0;
    for (const control of controls) {
        control.focus();
        if (document.activeElement !== control) continue;
        held++;
        change();
        flush();
        expect(document.activeElement).toBe(control);
    }
    expect(held).toBeGreaterThan(5);
}

describe("GanttChart — focus when new data arrives (tasks.md P89-T1i)", () => {
    const TASKS: GanttTask[] = [
        { id: "a", label: "Ann", start: "2026-10-01", end: "2026-10-02", values: { points: 3 } },
        { id: "b", label: "Bo", start: "2026-10-02", end: "2026-10-03", values: { points: 4 } },
    ];
    const RANGE = { start: "2026-10-01", end: "2026-10-04" };
    function mount() {
        const [tasks, setTasks] = createSignal(TASKS);
        const [fields, setFields] = createSignal(FIELDS);
        const [range, setRange] = createSignal(RANGE);
        render(() => (
            <GanttChart
                label="G"
                range={range()}
                tasks={tasks()}
                fields={fields()}
                unavailable={[{ start: "2026-10-04", end: "2026-10-04", label: "Closed" }]}
                onFieldEdit={() => {}}
            />
        ));
        return { setTasks, setFields, setRange };
    }

    test("the focus stays on the control that has it", () => {
        const { setTasks, setFields, setRange } = mount();
        expectFocusKept(() => setTasks(again));
        expectFocusKept(() => setFields(again));
        expectFocusKept(() => setRange(again));
        let end = 4;
        expectFocusKept(() =>
            setRange({ ...RANGE, end: `2026-10-${String(++end).padStart(2, "0")}` }),
        );
    });

    test("what is kept shows the new data", () => {
        const { setTasks, setFields, setRange } = mount();
        const button = all(".gantt-chart-field-button")[0];
        setTasks([{ ...TASKS[0], values: { points: 9 } }, TASKS[1]]);
        setFields([{ ...FIELDS[0], header: "Size" }, FIELDS[1]]);
        setRange({ start: "2026-09-30", end: "2026-10-03" });
        flush();
        expect(all(".gantt-chart-field-button")[0]).toBe(button);
        expect(button.textContent).toBe("9");
        const heads = text(".gantt-table-thead th");
        expect(heads.slice(1)).toEqual([
            "Size",
            "Note",
            "2026-09-30",
            "2026-10-01",
            "2026-10-02",
            "2026-10-03",
        ]);
        // Each day's cells say their new place and what they show there.
        const days = all('[data-row="0"][data-col]');
        expect(days.map((day) => day.dataset.col)).toEqual(["0", "1", "2", "3"]);
        expect(days.map((day) => day.hasAttribute("data-in-range"))).toEqual([
            false,
            true,
            true,
            false,
        ]);
        expect(all("[data-unavailable]")).toHaveLength(0);
    });
});
