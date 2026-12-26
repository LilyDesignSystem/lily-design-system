/* New data leaves the focus where it is, and is shown (tasks.md P89-T1i). */
import { cleanup, render } from "./test-utils";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, test } from "vitest";

import { CalendarView, type CalendarEvent } from "./CalendarView";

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

describe("CalendarView — focus when new data arrives (tasks.md P89-T1i)", () => {
    const EVENTS = [
        { id: "a", date: "2026-01-06", title: "Ann", values: { points: 3 } as object },
        { id: "b", date: "2026-01-06", title: "Bo", values: { points: 4 } as object },
        { id: "c", date: "2026-01-08", title: "Cy", values: { points: 5 } as object },
    ];
    function mount(view: "agenda" | "month") {
        const [events, setEvents] = createSignal(EVENTS);
        const [fields, setFields] = createSignal(FIELDS);
        render(() => (
            <CalendarView
                label="C"
                view={view}
                anchorDate="2026-01-07"
                events={events() as CalendarEvent[]}
                eventFields={fields()}
                onFieldEdit={() => {}}
            />
        ));
        return { setEvents, setFields };
    }

    test.each(["agenda", "month"] as const)("the focus stays on its control: %s", (view) => {
        const { setEvents, setFields } = mount(view);
        expectFocusKept(() => setEvents(again));
        expectFocusKept(() => setFields(again));
        // An event before the others does not move the focus either.
        let n = 0;
        expectFocusKept(() =>
            setEvents((now) => [{ ...EVENTS[0], id: `new${++n}`, date: "2026-01-05" }, ...now]),
        );
    });

    test("what is kept shows the new data", () => {
        const { setEvents, setFields } = mount("agenda");
        const button = all(".calendar-view-field-button")[0];
        setEvents([
            { ...EVENTS[0], title: "Anna", values: { points: 9, note: "Call" } },
            EVENTS[1],
            EVENTS[2],
        ]);
        flush();
        expect(all(".calendar-view-field-button")[0]).toBe(button);
        expect(button.textContent).toBe("9");
        expect(text(".calendar-view-event")).toEqual(["Anna", "Bo", "Cy"]);
        expect(text('[data-field="note"]')).toEqual(["Note Call"]);
        setEvents([EVENTS[1], EVENTS[0]]);
        setFields([{ ...FIELDS[0], header: "Size" }]);
        flush();
        expect(all('[data-field="note"]')).toHaveLength(0);
        expect(text(".calendar-view-event")).toEqual(["Bo", "Ann"]);
        expect(all(".calendar-view-agenda-day")).toHaveLength(1);
        expect(text(".calendar-view-event-field-name")).toEqual(["Size", "Size"]);
    });
});
