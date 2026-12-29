// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import nunjucks from "nunjucks";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import {
    autoInit,
    eventsByDay,
    initCalendarView,
    isOutsidePeriod,
    periodDays,
    periodRange,
    weekStart,
} from "./calendar-view.client.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.join(__dirname, ".."); // every sibling subproject sits here
const env = nunjucks.configure([__dirname, repoRoot], {
    autoescape: true,
    throwOnUndefined: false,
    trimBlocks: true,
    lstripBlocks: true,
});

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

const MACRO_LABELS = {
    weekView: "Week",
    fourWeekView: "4 weeks",
    monthView: "Month",
    today: "Today",
};

const CLIENT_LABELS = {
    previous: (view: string) => `Previous ${view}`,
    next: (view: string) => `Next ${view}`,
    periodAnnouncement: (view: string, start: string, end: string) => `${view}: ${start} to ${end}`,
    weekday: (wd: number) => WEEKDAYS[wd],
    weekdayAbbr: (wd: number) => WEEKDAYS[wd].slice(0, 3),
    day: (iso: string, wd: number, outside: boolean) =>
        `${Number(iso.slice(8))}, ${WEEKDAYS[wd]}${outside ? " (outside)" : ""}`,
};

const EVENTS = [
    { id: "e1", date: "2026-01-06", title: "Single-day" },
    { id: "e2", start: "2026-01-09", end: "2026-01-11", title: "Multi-day" },
];

function render(opts: Record<string, unknown> = {}): string {
    return env.renderString(
        `{% from "./calendar-view.njk" import calendarView %}{{ calendarView(opts) }}`,
        {
            opts: { label: "Appointments", view: "week", anchorDate: "2026-01-06", ...opts },
        },
    );
}

function setup(macroOpts: Record<string, unknown> = {}, initOpts: Record<string, unknown> = {}) {
    document.body.innerHTML = render(macroOpts);
    const root = document.body.querySelector<HTMLElement>("[data-lily-calendar-view-root]")!;
    const controller = initCalendarView(root, { labels: CLIENT_LABELS, ...initOpts });
    return { root, controller };
}

const q = (sel: string) => Array.from(document.querySelectorAll<HTMLElement>(sel));
const bodyRows = () => q(".calendar-table-body .calendar-table-row");
const dayCells = () => q(".calendar-table-td");
const tabbable = () => q('.calendar-table-td[tabindex="0"]');
const cellFor = (iso: string) =>
    document.querySelector<HTMLElement>(`.calendar-table-td[data-date="${iso}"]`);
const button = (name: string) =>
    q("button").find((b) => (b.getAttribute("aria-label") ?? b.textContent)?.trim() === name)!;
const press = (el: Element, key: string, init: KeyboardEventInit = {}) =>
    el.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...init }),
    );
const click = (el: Element) =>
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));

beforeEach(() => (document.body.innerHTML = ""));
afterEach(() => (document.body.innerHTML = ""));

describe("calendar-view — pure period helpers", () => {
    test("weekStart finds the Monday on/before a Tuesday anchor", () => {
        expect(weekStart("2026-01-06", 1)).toBe("2026-01-05");
    });
    test("periodDays shapes: week 7, four-week 28, month 42", () => {
        expect(periodDays("week", "2026-01-06", 1).flat()).toHaveLength(7);
        const four = periodDays("four-week", "2026-01-06", 1);
        expect(four).toHaveLength(4);
        expect(four[3][6]).toBe("2026-02-01");
        const month = periodDays("month", "2026-01-15", 1);
        expect(month.flat()).toHaveLength(42);
        expect(month[0][0]).toBe("2025-12-29");
        expect(month[5][6]).toBe("2026-02-08");
    });
    test("isOutsidePeriod is true only for month-view padding days", () => {
        expect(isOutsidePeriod("month", "2025-12-29", "2026-01-15")).toBe(true);
        expect(isOutsidePeriod("month", "2026-01-15", "2026-01-15")).toBe(false);
        expect(isOutsidePeriod("week", "2025-12-29", "2026-01-06")).toBe(false);
    });
    test("periodRange returns the month's own first/last day for month view", () => {
        expect(periodRange("month", "2026-01-15", 1)).toEqual(["2026-01-01", "2026-01-31"]);
        expect(periodRange("week", "2026-01-06", 1)).toEqual(["2026-01-05", "2026-01-11"]);
        expect(periodRange("four-week", "2026-01-06", 1)).toEqual(["2026-01-05", "2026-02-01"]);
    });
    test("event lookup rejects impossible dates and includes the final civil day", () => {
        const events = eventsByDay([
            { id: "invalid", start: "2026-02-30", end: "2026-03-03" },
            { id: "last", start: "9999-12-30", end: "9999-12-31" },
        ]);
        expect([...events.keys()]).toEqual(["9999-12-30", "9999-12-31"]);
    });

    test("eventsByDay places a multi-day event on every date in its inclusive range", () => {
        const map = eventsByDay(EVENTS);
        expect(map.get("2026-01-06")?.map((e: { id: string }) => e.id)).toEqual(["e1"]);
        expect(map.get("2026-01-10")?.map((e: { id: string }) => e.id)).toEqual(["e2"]);
        expect(map.get("2026-01-12")).toBeUndefined();
    });
});

describe("calendar-view — macro markup (SSR)", () => {
    test("renders a root with state in data attributes, an empty grid and a status region", () => {
        const html = render({ today: "2026-01-08", labels: MACRO_LABELS });
        document.body.innerHTML = html;
        const root = document.querySelector("[data-lily-calendar-view-root]")!;
        expect(root.classList.contains("calendar-view")).toBe(true);
        expect(root.getAttribute("data-lily-calendar-view-view")).toBe("week");
        expect(root.getAttribute("data-lily-calendar-view-anchor-date")).toBe("2026-01-06");
        const grid = document.querySelector("table.calendar-table")!;
        expect(grid.getAttribute("role")).toBe("grid");
        expect(grid.getAttribute("aria-label")).toBe("Appointments");
        expect(document.querySelectorAll(".calendar-table-td")).toHaveLength(0);
        expect(
            document.querySelector("[data-lily-calendar-view-status]")!.getAttribute("aria-live"),
        ).toBe("polite");
    });
    test("the switcher renders only labelled buttons, and the active one is aria-pressed", () => {
        document.body.innerHTML = render({ labels: { weekView: "Week", monthView: "Month" } });
        expect(button("Week").getAttribute("aria-pressed")).toBe("true");
        expect(button("Month").getAttribute("aria-pressed")).toBe("false");
        expect(q("button").find((b) => b.textContent === "4 weeks")).toBeUndefined();
    });
    test("no today attribute renders a disabled Today button", () => {
        document.body.innerHTML = render({ labels: MACRO_LABELS });
        expect((button("Today") as HTMLButtonElement).disabled).toBe(true);
    });
    test("extra classes and attributes land on the root", () => {
        document.body.innerHTML = render({
            classes: "my-cal",
            attributes: { "data-testid": "cal" },
        });
        expect(document.querySelector('.calendar-view.my-cal[data-testid="cal"]')).toBeTruthy();
    });
});

describe("calendar-view — hydrated grid", () => {
    test("§8.2 week: 7 cells, none outside-period", () => {
        setup();
        expect(bodyRows()).toHaveLength(1);
        expect(dayCells()).toHaveLength(7);
        expect(dayCells().some((c) => c.hasAttribute("data-outside-period"))).toBe(false);
    });
    test("§8.3 four-week: 28 cells in 4 rows", () => {
        setup({ view: "four-week" });
        expect(bodyRows()).toHaveLength(4);
        expect(dayCells()).toHaveLength(28);
    });
    test("§8.4 month: 42 cells; padding days carry data-outside-period", () => {
        setup({ view: "month", anchorDate: "2026-01-15" });
        expect(bodyRows()).toHaveLength(6);
        expect(dayCells()).toHaveLength(42);
        expect(cellFor("2025-12-29")!.hasAttribute("data-outside-period")).toBe(true);
        expect(cellFor("2026-01-15")!.hasAttribute("data-outside-period")).toBe(false);
    });
    test("§8.5 the day matching `today` carries aria-current=date, and no other does", () => {
        setup({ today: "2026-01-08" });
        expect(cellFor("2026-01-08")!.getAttribute("aria-current")).toBe("date");
        expect(dayCells().filter((c) => c.getAttribute("aria-current") === "date")).toHaveLength(1);
    });
    test("§8.14 a Sunday-first locale shifts the computed week start", () => {
        setup({ locale: "en-US" });
        expect(cellFor("2026-01-04")).toBeTruthy();
    });
    test("weekday headers and cell names come from the client labels", () => {
        setup();
        expect(q(".calendar-table-th abbr")[0].textContent).toBe("Mon");
        expect(cellFor("2026-01-06")!.getAttribute("aria-label")).toBe("6, Tuesday");
    });
    test("default rendering shows each cell's day-of-month number", () => {
        setup();
        expect(cellFor("2026-01-06")!.textContent!.trim()).toBe("6");
    });
});

describe("calendar-view — navigation", () => {
    test("§8.6 Next/Previous step by the view's length and call onNavigate", () => {
        const onNavigate = vi.fn();
        setup({ labels: MACRO_LABELS }, { onNavigate });
        click(button("Next week"));
        expect(onNavigate).toHaveBeenCalledWith("week", "2026-01-12", "2026-01-18");
        click(button("Previous week"));
        click(button("Previous week"));
        expect(onNavigate).toHaveBeenLastCalledWith("week", "2025-12-29", "2026-01-04");
    });
    test("§8.6 four-week steps 28 days, month steps one month", () => {
        const a = vi.fn();
        setup({ view: "four-week", labels: MACRO_LABELS }, { onNavigate: a });
        click(button("Next four-week"));
        expect(a).toHaveBeenCalledWith("four-week", "2026-02-02", "2026-03-01");
        const b = vi.fn();
        setup({ view: "month", anchorDate: "2026-01-15", labels: MACRO_LABELS }, { onNavigate: b });
        click(button("Next month"));
        expect(b).toHaveBeenCalledWith("month", "2026-02-01", "2026-02-28");
    });
    test("§8.7 Today sets the anchor to `today` without changing view", () => {
        const onNavigate = vi.fn();
        setup(
            { anchorDate: "2026-02-20", today: "2026-01-08", labels: MACRO_LABELS },
            { onNavigate },
        );
        click(button("Today"));
        expect(onNavigate).toHaveBeenCalledWith("week", "2026-01-05", "2026-01-11");
        expect(cellFor("2026-01-08")).toBeTruthy();
    });
    test("§8.13 every navigation announces the new period", () => {
        setup({ labels: MACRO_LABELS });
        click(button("Next week"));
        expect(document.querySelector("[data-lily-calendar-view-status]")!.textContent).toBe(
            "week: 2026-01-12 to 2026-01-18",
        );
    });
    test("switching view updates aria-pressed, rebuilds the grid and fires onNavigate", () => {
        const onNavigate = vi.fn();
        setup({ labels: MACRO_LABELS }, { onNavigate });
        click(button("Month"));
        expect(button("Month").getAttribute("aria-pressed")).toBe("true");
        expect(button("Week").getAttribute("aria-pressed")).toBe("false");
        expect(dayCells()).toHaveLength(42);
        expect(onNavigate).toHaveBeenCalledWith("month", "2026-01-01", "2026-01-31");
    });
});

describe("calendar-view — keyboard", () => {
    test("§8.9 one tab stop; arrows move by day/week; Home/End clamp to the row", () => {
        setup({ view: "four-week" });
        expect(tabbable()).toHaveLength(1);
        expect(tabbable()[0].dataset.date).toBe("2026-01-06");
        press(tabbable()[0], "ArrowRight");
        expect(tabbable()[0].dataset.date).toBe("2026-01-07");
        press(tabbable()[0], "ArrowDown");
        expect(tabbable()[0].dataset.date).toBe("2026-01-14");
        press(tabbable()[0], "Home");
        expect(tabbable()[0].dataset.date).toBe("2026-01-12");
        press(tabbable()[0], "End");
        expect(tabbable()[0].dataset.date).toBe("2026-01-18");
        expect(document.activeElement).toBe(cellFor("2026-01-18"));
    });
    test("§8.10 PageDown steps the cursor by the view's length and re-pages", () => {
        const onNavigate = vi.fn();
        setup({}, { onNavigate });
        press(tabbable()[0], "PageDown");
        expect(onNavigate).toHaveBeenCalledWith("week", "2026-01-12", "2026-01-18");
        expect(tabbable()[0].dataset.date).toBe("2026-01-13");
    });
    test("§8.10 in month view, moving onto a padding cell re-pages to that month", () => {
        const onNavigate = vi.fn();
        setup({ view: "month", anchorDate: "2026-01-01" }, { onNavigate });
        for (let i = 0; i < 3; i++) press(tabbable()[0], "ArrowLeft");
        expect(onNavigate).toHaveBeenCalledWith("month", "2025-12-01", "2025-12-31");
        expect(cellFor("2025-12-29")!.hasAttribute("data-outside-period")).toBe(false);
    });
    test("§8.11 Enter calls onDayClick with the focused cell's date", () => {
        const onDayClick = vi.fn();
        setup({}, { onDayClick });
        press(tabbable()[0], "ArrowRight");
        press(tabbable()[0], "Enter");
        expect(onDayClick).toHaveBeenCalledWith("2026-01-07");
    });
    test("clicking a day cell moves the cursor there and calls onDayClick", () => {
        const onDayClick = vi.fn();
        setup({}, { onDayClick });
        click(cellFor("2026-01-10")!);
        expect(onDayClick).toHaveBeenCalledWith("2026-01-10");
        expect(tabbable()[0].dataset.date).toBe("2026-01-10");
    });
});

describe("calendar-view — events", () => {
    test("§8.12 events render as buttons inside every day they cover", () => {
        setup({}, { events: EVENTS });
        const titles = (iso: string) =>
            Array.from(cellFor(iso)!.querySelectorAll(".calendar-view-event")).map(
                (b) => b.textContent,
            );
        expect(titles("2026-01-06")).toEqual(["Single-day"]);
        expect(titles("2026-01-09")).toEqual(["Multi-day"]);
        expect(titles("2026-01-11")).toEqual(["Multi-day"]);
        expect(titles("2026-01-07")).toEqual([]);
    });
    test("setEvents re-renders with new events", () => {
        const { controller } = setup();
        controller.setEvents(EVENTS);
        expect(cellFor("2026-01-06")!.querySelector(".calendar-view-event")).toBeTruthy();
    });
    test("renderDay can be supplied, and receives selected, disabled and openEvent", () => {
        const onEventClick = vi.fn();
        setup(
            { selectedDate: "2026-01-06", minDate: "2026-01-06" },
            {
                events: EVENTS,
                onEventClick,
                renderDay: (args: {
                    selected: boolean;
                    disabled: boolean;
                    events: object[];
                    openEvent: (e: object) => void;
                }) => {
                    const b = document.createElement("button");
                    b.setAttribute("data-custom", `${args.selected}-${args.disabled}`);
                    b.addEventListener(
                        "click",
                        () => args.events[0] && args.openEvent(args.events[0]),
                    );
                    return b;
                },
            },
        );
        expect(
            cellFor("2026-01-06")!.querySelector("[data-custom]")!.getAttribute("data-custom"),
        ).toBe("true-false");
        expect(
            cellFor("2026-01-05")!.querySelector("[data-custom]")!.getAttribute("data-custom"),
        ).toBe("false-true");
        click(cellFor("2026-01-06")!.querySelector("[data-custom]")!);
        expect(onEventClick).toHaveBeenCalled();
    });
});

describe("calendar-view — interaction", () => {
    const base = { today: "2026-01-08" };

    test("§8.17 picking a day marks it data-selected, distinct from the keyboard cursor", () => {
        setup(base);
        click(cellFor("2026-01-07")!);
        press(tabbable()[0], "ArrowRight");
        expect(cellFor("2026-01-07")!.hasAttribute("data-selected")).toBe(true);
        expect(cellFor("2026-01-08")!.hasAttribute("data-selected")).toBe(false);
        expect(tabbable()[0].dataset.date).toBe("2026-01-08");
    });
    test("§8.18 minDate, maxDate and isDisabled mark days aria-disabled; focusable but not pickable", () => {
        const onDayClick = vi.fn();
        setup(
            { ...base, minDate: "2026-01-06", maxDate: "2026-01-10" },
            { isDisabled: (d: string) => d === "2026-01-07", onDayClick },
        );
        expect(cellFor("2026-01-05")!.getAttribute("aria-disabled")).toBe("true");
        expect(cellFor("2026-01-07")!.getAttribute("aria-disabled")).toBe("true");
        expect(cellFor("2026-01-11")!.getAttribute("aria-disabled")).toBe("true");
        expect(cellFor("2026-01-06")!.hasAttribute("aria-disabled")).toBe(false);
        click(cellFor("2026-01-07")!);
        expect(onDayClick).not.toHaveBeenCalled();
        expect(tabbable()[0].dataset.date).toBe("2026-01-07");
        click(cellFor("2026-01-09")!);
        expect(onDayClick).toHaveBeenCalledWith("2026-01-09");
    });
    test("§8.19 pressing t moves the cursor to today and navigates", () => {
        const onNavigate = vi.fn();
        setup({ ...base, anchorDate: "2026-03-02" }, { onNavigate });
        press(tabbable()[0], "t");
        expect(onNavigate).toHaveBeenCalledWith("week", "2026-01-05", "2026-01-11");
        expect(tabbable()[0].dataset.date).toBe("2026-01-08");
    });
    test("§8.20 t does nothing when today is not supplied", () => {
        const onNavigate = vi.fn();
        setup({}, { onNavigate });
        press(tabbable()[0], "t");
        expect(onNavigate).not.toHaveBeenCalled();
    });
    test("§8.21 an event button calls onEventClick without picking the day", () => {
        const onEventClick = vi.fn();
        const onDayClick = vi.fn();
        setup({}, { events: EVENTS, onEventClick, onDayClick });
        click(cellFor("2026-01-06")!.querySelector(".calendar-view-event")!);
        expect(onEventClick).toHaveBeenCalledWith(EVENTS[0]);
        expect(onDayClick).not.toHaveBeenCalled();
    });
    test("autoInit wires every rendered root", () => {
        document.body.innerHTML = render() + render({ name: "second" });
        const controllers = autoInit({ labels: CLIENT_LABELS });
        expect(controllers).toHaveLength(2);
        expect(dayCells()).toHaveLength(14);
    });
});

describe("calendar-view — week numbers, marked ranges and range selection", () => {
    const base = { view: "month", anchorDate: "2026-01-15", today: "2026-01-08" };
    const rangeLabels = {
        ...CLIENT_LABELS,
        weekNumber: (n: number) => `Week ${n}`,
        rangeAnnouncement: (s: string, e: string) => `Selected ${s} to ${e}`,
    };
    const shiftKey = (el: Element, k: string) => press(el, k, { shiftKey: true });
    const shiftClick = (el: Element) =>
        el.dispatchEvent(
            new MouseEvent("click", { bubbles: true, cancelable: true, shiftKey: true }),
        );

    test("§8.22 showWeekNumbers adds a leading header and a row header per week with the ISO week number", () => {
        setup(
            { ...base, showWeekNumbers: true, labels: { weekNumberHeader: "Wk" } },
            { labels: rangeLabels },
        );
        expect(document.querySelector("[data-week-number-header]")!.textContent).toBe("Wk");
        const rowHeaders = q("[data-week-number]");
        expect(rowHeaders).toHaveLength(6);
        const week2 = rowHeaders.find((h) => h.getAttribute("data-week-number") === "2")!;
        expect(week2.textContent).toBe("2");
        expect(week2.getAttribute("aria-label")).toBe("Week 2");
        expect(week2.getAttribute("scope")).toBe("row");
    });

    test("§8.22 week numbers are off by default", () => {
        setup(base);
        expect(document.querySelector("[data-week-number]")).toBeNull();
        expect(document.querySelector("[data-week-number-header]")).toBeNull();
    });

    test("§8.23 ranges mark each day inside with data-range={kind}", () => {
        setup(base, {
            ranges: [
                { start: "2026-01-05", end: "2026-01-07", kind: "holiday" },
                { start: "2026-01-07", end: "2026-01-08" },
            ],
        });
        expect(cellFor("2026-01-05")!.getAttribute("data-range")).toBe("holiday");
        expect(cellFor("2026-01-07")!.getAttribute("data-range")).toBe("holiday range");
        expect(cellFor("2026-01-08")!.getAttribute("data-range")).toBe("range");
        expect(cellFor("2026-01-09")!.hasAttribute("data-range")).toBe(false);
    });

    test("§8.24 Shift+ArrowRight extends a range from the cursor, marking data-in-range, start and end", () => {
        setup(base, { labels: rangeLabels });
        shiftKey(tabbable()[0], "ArrowRight");
        shiftKey(tabbable()[0], "ArrowRight");
        expect(cellFor("2026-01-15")!.hasAttribute("data-range-start")).toBe(true);
        expect(cellFor("2026-01-17")!.hasAttribute("data-range-end")).toBe(true);
        expect(cellFor("2026-01-16")!.hasAttribute("data-in-range")).toBe(true);
        expect(cellFor("2026-01-18")!.hasAttribute("data-in-range")).toBe(false);
        expect(document.querySelector(".calendar-view-status")!.textContent).toBe(
            "Selected 2026-01-15 to 2026-01-17",
        );
    });

    test("§8.24 extending backwards orders the range", () => {
        setup(base);
        shiftKey(tabbable()[0], "ArrowLeft");
        expect(cellFor("2026-01-14")!.hasAttribute("data-range-start")).toBe(true);
        expect(cellFor("2026-01-15")!.hasAttribute("data-range-end")).toBe(true);
    });

    test("§8.25 Enter on an extended range calls onRangeSelect once and not onDayClick", () => {
        const onRangeSelect = vi.fn();
        const onDayClick = vi.fn();
        setup(base, { onRangeSelect, onDayClick });
        shiftKey(tabbable()[0], "ArrowRight");
        press(tabbable()[0], "Enter");
        expect(onRangeSelect).toHaveBeenCalledTimes(1);
        expect(onRangeSelect).toHaveBeenCalledWith("2026-01-15", "2026-01-16");
        expect(onDayClick).not.toHaveBeenCalled();
    });

    test("§8.26 a plain arrow after extending stops extending but keeps the range", () => {
        setup(base);
        shiftKey(tabbable()[0], "ArrowRight");
        press(tabbable()[0], "ArrowRight");
        expect(cellFor("2026-01-16")!.hasAttribute("data-range-end")).toBe(true);
        expect(cellFor("2026-01-17")!.hasAttribute("data-in-range")).toBe(false);
    });

    test("§8.27 Escape clears the range", () => {
        setup(base);
        shiftKey(tabbable()[0], "ArrowRight");
        press(tabbable()[0], "Escape");
        expect(document.querySelector("[data-in-range]")).toBeNull();
    });

    test("§8.28 Shift+click picks a range from the cursor to the clicked day and confirms it", () => {
        const onRangeSelect = vi.fn();
        setup(base, { onRangeSelect });
        shiftClick(cellFor("2026-01-20")!);
        expect(onRangeSelect).toHaveBeenCalledWith("2026-01-15", "2026-01-20");
        expect(cellFor("2026-01-18")!.hasAttribute("data-in-range")).toBe(true);
    });

    test("§8.29 a plain click after a range clears extension and picks that day", () => {
        const onDayClick = vi.fn();
        setup(base, { onDayClick });
        shiftKey(tabbable()[0], "ArrowRight");
        click(cellFor("2026-01-22")!);
        expect(onDayClick).toHaveBeenCalledWith("2026-01-22");
    });

    test("§8.30 setRanges and setSelectedRange update the grid; renderDay receives inRange and ranges", () => {
        const { controller } = setup(base, {
            renderDay: (a: { inRange: boolean; ranges: Array<{ kind?: string }> }) => {
                const i = document.createElement("i");
                i.setAttribute("data-ctx", `${a.inRange}-${a.ranges.map((r) => r.kind).join(",")}`);
                return i;
            },
        });
        controller.setRanges([{ start: "2026-01-06", end: "2026-01-06", kind: "holiday" }]);
        controller.setSelectedRange({ start: "2026-01-06", end: "2026-01-07" });
        expect(cellFor("2026-01-06")!.querySelector("[data-ctx]")!.getAttribute("data-ctx")).toBe(
            "true-holiday",
        );
        expect(cellFor("2026-01-07")!.hasAttribute("data-in-range")).toBe(true);
    });
});

describe("calendar-view — day view, maxEvents, drag-and-drop, title, weekends, multiple selection", () => {
    const dayBase = {
        view: "day",
        anchorDate: "2026-01-06",
        today: "2026-01-08",
        labels: { dayView: "Day" },
    };
    const evs = [
        { id: "a", date: "2026-01-06", title: "A" },
        { id: "b", date: "2026-01-06", title: "B" },
        { id: "c", date: "2026-01-06", title: "C" },
    ];
    const dragEvent = (type: string, d: unknown) => {
        const e = new Event(type, { bubbles: true, cancelable: true });
        Object.defineProperty(e, "dataTransfer", { value: d });
        return e;
    };
    const cells = () => q(".calendar-table-td");

    test("§8.33 the day view shows exactly one day under one weekday header", () => {
        setup(dayBase);
        expect(cells()).toHaveLength(1);
        expect(cells()[0].getAttribute("data-date")).toBe("2026-01-06");
        expect(q(".calendar-table-head .calendar-table-th")).toHaveLength(1);
    });

    test("§8.34 labels.dayView adds a pressed switcher button", () => {
        setup({ ...dayBase, view: "week" });
        const b = button("Day");
        expect(b.getAttribute("aria-pressed")).toBe("false");
        click(b);
        expect(button("Day").getAttribute("aria-pressed")).toBe("true");
        expect(cells()).toHaveLength(1);
    });

    test("§8.35 next steps one day and reports the one-day period", () => {
        const onNavigate = vi.fn();
        setup(dayBase, { labels: CLIENT_LABELS, onNavigate });
        click(button("Next day"));
        expect(cells()[0].getAttribute("data-date")).toBe("2026-01-07");
        expect(onNavigate).toHaveBeenLastCalledWith("day", "2026-01-07", "2026-01-07");
    });

    test("§8.36 arrows and Page keys move by a day", () => {
        setup(dayBase);
        press(tabbable()[0], "ArrowRight");
        expect(cells()[0].getAttribute("data-date")).toBe("2026-01-07");
        press(tabbable()[0], "ArrowDown");
        expect(cells()[0].getAttribute("data-date")).toBe("2026-01-08");
        press(tabbable()[0], "PageUp");
        expect(cells()[0].getAttribute("data-date")).toBe("2026-01-07");
    });

    test("§8.31 maxEvents caps the events shown and a +N more button fires moreclick; §8.32 without it nothing is hidden", () => {
        const { root } = setup(
            { maxEvents: 2 },
            { events: evs, labels: { ...CLIENT_LABELS, moreEvents: (n: number) => `+${n} more` } },
        );
        const more: string[] = [];
        root.addEventListener("moreclick", (e) => more.push((e as CustomEvent<string>).detail));
        expect(q(".calendar-view-event")).toHaveLength(2);
        const btn = q(".calendar-view-more-button");
        expect(btn).toHaveLength(1);
        expect(btn[0].textContent).toBe("+1 more");
        click(btn[0]);
        expect(more).toEqual(["2026-01-06"]);
        document.body.innerHTML = "";
        setup(
            {},
            { events: evs, labels: { ...CLIENT_LABELS, moreEvents: (n: number) => `+${n} more` } },
        );
        expect(q(".calendar-view-event")).toHaveLength(3);
        expect(q(".calendar-view-more-button")).toHaveLength(0);
    });

    test("§8.38 event buttons are draggable only when moving is on; a drop on a day calls onEventMove and fires eventmove", () => {
        setup({}, { events: evs });
        expect(q(".calendar-view-event")[0].hasAttribute("draggable")).toBe(false);
        document.body.innerHTML = "";
        const onEventMove = vi.fn();
        const { root } = setup({}, { events: evs, onEventMove });
        const fired: unknown[] = [];
        root.addEventListener("eventmove", (e) => fired.push((e as CustomEvent).detail));
        const btn = q(".calendar-view-event")[0];
        expect(btn.getAttribute("draggable")).toBe("true");
        const dt = { setData: () => {}, getData: () => "" };
        btn.dispatchEvent(dragEvent("dragstart", dt));
        cellFor("2026-01-09")!.dispatchEvent(dragEvent("dragover", dt));
        cellFor("2026-01-09")!.dispatchEvent(dragEvent("drop", dt));
        expect(onEventMove).toHaveBeenCalledWith(evs[0], "2026-01-09");
        expect(fired).toEqual([{ event: evs[0], toDate: "2026-01-09" }]);
    });

    test("§8.40 Alt+Arrow on a focused event moves it a day / a week; a disabled day refuses", () => {
        const onEventMove = vi.fn();
        setup({}, { events: evs, onEventMove });
        press(q(".calendar-view-event")[0], "ArrowRight", { altKey: true });
        expect(onEventMove).toHaveBeenLastCalledWith(evs[0], "2026-01-07");
        press(q(".calendar-view-event")[0], "ArrowDown", { altKey: true });
        expect(onEventMove).toHaveBeenLastCalledWith(evs[0], "2026-01-13");
        document.body.innerHTML = "";
        const refused = vi.fn();
        setup({ minDate: "2026-01-07" }, { events: evs, onEventMove: refused });
        press(q(".calendar-view-event")[0], "ArrowLeft", { altKey: true });
        expect(refused).not.toHaveBeenCalled();
    });

    test("§8.42 showPeriodTitle with labels.periodTitle renders the shown period's title and updates on navigation", () => {
        setup(
            {
                view: "month",
                anchorDate: "2026-01-15",
                showPeriodTitle: true,
                labels: MACRO_LABELS,
            },
            {
                labels: {
                    ...CLIENT_LABELS,
                    periodTitle: (v: string, s: string, e: string, a: string) =>
                        `${v}:${s}..${e}@${a.slice(0, 7)}`,
                },
            },
        );
        expect(q(".calendar-view-title")[0].textContent).toBe(
            "month:2026-01-01..2026-01-31@2026-01",
        );
        click(button("Next month"));
        expect(q(".calendar-view-title")[0].textContent).toBe(
            "month:2026-02-01..2026-02-28@2026-02",
        );
    });

    test("§8.44 hideOutsideDays leaves outside cells empty but in the grid", () => {
        setup({ view: "month", anchorDate: "2026-01-15", hideOutsideDays: true });
        expect(q(".calendar-table-td[data-outside-period]")[0].textContent).toBe("");
        expect(cellFor("2026-01-15")!.textContent).toBe("15");
        expect(cells()).toHaveLength(42);
    });

    test("§8.46 weekendDays marks those weekdays with data-weekend", () => {
        setup({ weekendDays: [0, 6] });
        expect(cellFor("2026-01-10")!.hasAttribute("data-weekend")).toBe(true);
        expect(cellFor("2026-01-11")!.hasAttribute("data-weekend")).toBe(true);
        expect(cellFor("2026-01-07")!.hasAttribute("data-weekend")).toBe(false);
    });

    test("§8.48 multiple selection toggles days and Enter toggles the cursor day", () => {
        const onDayClick = vi.fn();
        const { controller } = setup({ selectionMode: "multiple" }, { onDayClick });
        click(cellFor("2026-01-06")!);
        click(cellFor("2026-01-08")!);
        expect(cellFor("2026-01-06")!.hasAttribute("data-selected")).toBe(true);
        expect(cellFor("2026-01-08")!.hasAttribute("data-selected")).toBe(true);
        click(cellFor("2026-01-06")!);
        expect(cellFor("2026-01-06")!.hasAttribute("data-selected")).toBe(false);
        press(tabbable()[0], "Enter");
        expect(onDayClick).toHaveBeenLastCalledWith("2026-01-06");
        expect(controller.getSelectedDates()).toEqual(["2026-01-06", "2026-01-08"]);
    });
});

describe("calendar-view — agenda view", () => {
    const agenda = (
        macroOpts: Record<string, unknown> = {},
        initOpts: Record<string, unknown> = {},
    ) =>
        setup(
            { view: "agenda", anchorDate: "2026-01-15", today: "2026-01-09", ...macroOpts },
            { events: EVENTS, ...initOpts },
        );

    test("lists only the days with events, as an ordered list of <time> headings", () => {
        agenda();
        const items = q(".calendar-view-agenda-day");
        expect(items.map((li) => li.getAttribute("data-date"))).toEqual([
            "2026-01-06",
            "2026-01-09",
            "2026-01-10",
            "2026-01-11",
        ]);
        expect(document.querySelector("ol.calendar-view-agenda")!.getAttribute("aria-label")).toBe(
            "Appointments",
        );
        expect(items[0].querySelector("time")!.getAttribute("datetime")).toBe("2026-01-06");
        expect((document.querySelector(".calendar-view-table") as HTMLElement).hidden).toBe(true);
    });

    test("agendaEmptyDays lists every day of the month", () => {
        agenda({ agendaEmptyDays: true });
        expect(q(".calendar-view-agenda-day")).toHaveLength(31);
    });

    test("each event is a button that fires onEventClick; today carries aria-current", () => {
        const onEventClick = vi.fn();
        agenda({}, { onEventClick });
        click(q(".calendar-view-event").find((b) => b.textContent === "Single-day")!);
        expect(onEventClick).toHaveBeenCalledWith(EVENTS[0]);
        expect(
            document.querySelector('[data-date="2026-01-09"]')!.getAttribute("aria-current"),
        ).toBe("date");
    });

    test("agendaEmpty shows for an empty month; the switcher selects the view; next steps a month; leaving restores the grid", () => {
        const onNavigate = vi.fn();
        agenda(
            { labels: { ...MACRO_LABELS, agendaView: "Agenda" } },
            {
                events: [],
                onNavigate,
                labels: { ...CLIENT_LABELS, agendaEmpty: "Nothing this month" },
            },
        );
        expect(document.querySelector(".calendar-view-agenda-empty")!.textContent).toBe(
            "Nothing this month",
        );
        expect(button("Agenda").getAttribute("aria-pressed")).toBe("true");
        click(document.querySelector("[data-lily-calendar-view-next]")!);
        expect(onNavigate).toHaveBeenLastCalledWith("agenda", "2026-02-01", "2026-02-28");
        click(button("Month"));
        expect(document.querySelector(".calendar-view-agenda")).toBeNull();
        expect((document.querySelector(".calendar-view-table") as HTMLElement).hidden).toBe(false);
    });

    test("periodRange treats agenda as the month; periodDays is empty", () => {
        expect(periodRange("agenda", "2026-01-15", 0)).toEqual(["2026-01-01", "2026-01-31"]);
        expect(periodDays("agenda", "2026-01-15", 0)).toEqual([]);
    });
});

// ---- A small harness for the ported typed-fields suite: the macro renders, the client runs, real DOM events ----
function renderFx(props: Record<string, unknown>): void {
    const {
        events,
        eventFields,
        onFieldEdit,
        onExport,
        exportScope,
        exportFilename,
        renderDay,
        labels,
        ...macro
    } = props as Record<string, unknown> & { labels?: Record<string, unknown> };
    // Plain strings and objects are macro labels; functions are client labels.
    const macroLabels = Object.fromEntries(
        Object.entries(labels ?? {}).filter(([, v]) => typeof v !== "function"),
    );
    document.body.innerHTML = render({ ...macro, labels: macroLabels });
    const root = document.body.querySelector<HTMLElement>("[data-lily-calendar-view-root]")!;
    initCalendarView(root, {
        events,
        eventFields,
        onFieldEdit,
        onExport,
        exportScope,
        exportFilename,
        renderDay,
        labels,
    } as never);
}

const fireEvent = {
    async click(el: Element) {
        (el as HTMLElement).click();
        await Promise.resolve();
    },
    async input(el: Element, init: { target: { value: string } }) {
        (el as HTMLInputElement).value = init.target.value;
        el.dispatchEvent(new Event("input", { bubbles: true }));
        await Promise.resolve();
    },
    async change(el: Element, init: { target: { value: string } }) {
        (el as HTMLInputElement).value = init.target.value;
        el.dispatchEvent(new Event("change", { bubbles: true }));
        await Promise.resolve();
    },
    async keyDown(el: Element, init: KeyboardEventInit & { keyCode?: number }) {
        el.dispatchEvent(
            new KeyboardEvent("keydown", { bubbles: true, cancelable: true, ...init }),
        );
        await Promise.resolve();
    },
};

describe("CalendarView — typed event fields, editing, export (§8.69–§8.82)", () => {
    const FIELDS = [
        {
            id: "room",
            header: "Room",
            type: "select" as const,
            options: [
                { id: "a", label: "Aspen" },
                { id: "b", label: "Birch" },
            ],
        },
        { id: "cost", header: "Cost", type: "number" as const },
    ];
    const FEVENTS: any[] = [
        { id: "e1", date: "2026-01-06", title: "Standup", values: { room: "a", cost: 3 } },
        {
            id: "e2",
            start: "2026-01-09",
            end: "2026-01-11",
            title: "Offsite =x",
            values: { cost: 5 },
        },
        { id: "e3", date: "2026-03-01", title: "Later" },
    ];
    const XL: Record<string, unknown> = {
        ...CLIENT_LABELS,
        agendaView: "Agenda",
        export: "Export",
        exportCsv: "CSV",
        exportTsv: "TSV",
        exportExcel: "Excel",
        exportHeaders: { title: "Title", start: "From", end: "To" },
        exportAnnouncement: (f: string, n: number, name: string) => `${n} events as ${f}: ${name}`,
        editAnnouncement: (t: string, h: string, text: string) => `${t} ${h} is ${text}`,
        editInvalid: (t: string, h: string) => `${t}: bad ${h}`,
    };
    const base = {
        label: "Cal",
        view: "agenda" as const,
        anchorDate: "2026-01-15",
        events: FEVENTS,
        eventFields: FIELDS,
    };
    const eventLi = (id: string) =>
        document.querySelector<HTMLElement>(`[data-event-key="${id}"]`)!;

    test("§8.69 the agenda shows each event's typed fields after its title, named by their header", () => {
        renderFx(base);
        const fields = eventLi("e1").querySelectorAll(".calendar-view-event-field");
        expect(Array.from(fields).map((f) => f.textContent?.replace(/\s+/g, " ").trim())).toEqual([
            "Room Aspen",
            "Cost 3",
        ]);
        expect(eventLi("e2").querySelectorAll(".calendar-view-event-field")).toHaveLength(1);
    });

    test("§8.70 fields are plain text without onFieldEdit", () => {
        renderFx(base);
        expect(document.querySelector(".calendar-view-field-button")).toBeNull();
    });

    test("§8.71 a renderDay option reads a field's formatted text through fieldText", () => {
        renderFx({
            label: "Cal",
            view: "month",
            anchorDate: "2026-01-15",
            events: FEVENTS,
            eventFields: FIELDS,
            renderDay: (args: {
                events: { id: string }[];
                fieldText: (e: { id: string }, id: string) => string;
            }) => {
                const fragment = document.createDocumentFragment();
                for (const ev of args.events) {
                    const span = document.createElement("span");
                    span.setAttribute("data-testid", `field-${ev.id}-room`);
                    span.textContent = args.fieldText(ev, "room");
                    fragment.appendChild(span);
                }
                return fragment;
            },
        });
        expect(document.querySelector('[data-testid="field-e1-room"]')!.textContent).toBe("Aspen");
        // A multi-day event appears on each day it covers, and has no room.
        expect(
            Array.from(document.querySelectorAll('[data-testid="field-e2-room"]')).map(
                (e) => e.textContent,
            ),
        ).toEqual(["", "", ""]);
    });

    test("§8.72 clicking a value opens a typed editor; Enter commits the parsed value and announces", async () => {
        const onFieldEdit = vi.fn();
        renderFx({ ...base, onFieldEdit, labels: XL });
        await fireEvent.click(
            eventLi("e1").querySelectorAll<HTMLElement>(".calendar-view-field-button")[1],
        );
        const input = document.querySelector<HTMLInputElement>(".calendar-view-field-editor")!;
        expect(input.type).toBe("number");
        expect(input.getAttribute("aria-label")).toBe("Cost");
        await fireEvent.input(input, { target: { value: "8" } });
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onFieldEdit).toHaveBeenCalledWith({
            eventId: "e1",
            fieldId: "cost",
            value: 8,
            previous: 3,
        });
        expect(document.querySelector(".calendar-view-status")!.textContent).toBe(
            "Standup Cost is 8",
        );
        expect(document.querySelector(".calendar-view-field-editor")).toBeNull();
    });

    test("§8.73 a select field edits through its options", async () => {
        const onFieldEdit = vi.fn();
        renderFx({ ...base, onFieldEdit });
        await fireEvent.click(
            eventLi("e2").querySelectorAll<HTMLElement>(".calendar-view-field-button")[0],
        );
        await fireEvent.change(document.querySelector("select.calendar-view-field-editor")!, {
            target: { value: "b" },
        });
        expect(onFieldEdit).toHaveBeenCalledWith({
            eventId: "e2",
            fieldId: "room",
            value: "b",
            previous: undefined,
        });
    });

    test("§8.74 Escape cancels; an unchanged value reports nothing", async () => {
        const onFieldEdit = vi.fn();
        renderFx({ ...base, onFieldEdit });
        const open = () =>
            fireEvent.click(
                eventLi("e1").querySelectorAll<HTMLElement>(".calendar-view-field-button")[1],
            );
        await open();
        await fireEvent.input(document.querySelector(".calendar-view-field-editor")!, {
            target: { value: "9" },
        });
        await fireEvent.keyDown(document.querySelector(".calendar-view-field-editor")!, {
            key: "Escape",
        });
        await open();
        await fireEvent.keyDown(document.querySelector(".calendar-view-field-editor")!, {
            key: "Enter",
        });
        expect(onFieldEdit).not.toHaveBeenCalled();
    });

    test("§8.75 a value that does not fit the type is refused: the editor stays open and the refusal is announced", async () => {
        const onFieldEdit = vi.fn();
        renderFx({
            ...base,
            eventFields: [{ id: "c", header: "C", type: "number", parse: () => Number.NaN }],
            events: [{ id: "e1", date: "2026-01-06", title: "Standup", values: { c: 1 } }],
            onFieldEdit,
            labels: XL,
        });
        await fireEvent.click(document.querySelector(".calendar-view-field-button")!);
        await fireEvent.keyDown(document.querySelector(".calendar-view-field-editor")!, {
            key: "Enter",
        });
        expect(onFieldEdit).not.toHaveBeenCalled();
        expect(document.querySelector(".calendar-view-field-editor")).not.toBeNull();
        expect(document.querySelector(".calendar-view-status")!.textContent).toBe("Standup: bad C");
    });

    test("§8.76 Tab commits and moves to the event's next editable field; Shift+Tab to the previous", async () => {
        renderFx({ ...base, onFieldEdit: vi.fn() });
        await fireEvent.click(
            eventLi("e1").querySelectorAll<HTMLElement>(".calendar-view-field-button")[0],
        );
        await fireEvent.keyDown(document.querySelector(".calendar-view-field-editor")!, {
            key: "Tab",
        });
        expect(
            document.querySelector<HTMLInputElement>("input.calendar-view-field-editor")!.type,
        ).toBe("number");
        await fireEvent.keyDown(document.querySelector(".calendar-view-field-editor")!, {
            key: "Tab",
            shiftKey: true,
        });
        expect(document.querySelector("select.calendar-view-field-editor")).not.toBeNull();
    });

    test("§8.77 IME: Enter while composing does not commit", async () => {
        const onFieldEdit = vi.fn();
        renderFx({
            ...base,
            eventFields: [{ id: "n", header: "N" }],
            events: [{ id: "e1", date: "2026-01-06", title: "Standup", values: { n: "a" } }],
            onFieldEdit,
        });
        await fireEvent.click(document.querySelector(".calendar-view-field-button")!);
        const input = document.querySelector<HTMLInputElement>(".calendar-view-field-editor")!;
        await fireEvent.input(input, { target: { value: "かな" } });
        await fireEvent.keyDown(input, { key: "Enter", isComposing: true });
        await fireEvent.keyDown(input, { key: "Enter", keyCode: 229 });
        expect(onFieldEdit).not.toHaveBeenCalled();
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onFieldEdit).toHaveBeenCalledWith({
            eventId: "e1",
            fieldId: "n",
            value: "かな",
            previous: "a",
        });
    });

    async function exported(
        props: Record<string, unknown> = {},
        format: "csv" | "tsv" | "xlsx" = "csv",
    ) {
        const onExport = vi.fn(
            (_file: { format: string; filename: string; eventCount: number; blob: Blob }) =>
                false as const,
        );
        renderFx({ ...base, labels: XL, onExport, ...props });
        await fireEvent.click(document.querySelector(`[data-calendar-export-format="${format}"]`)!);
        const file = onExport.mock.calls[0][0];
        const text = new TextDecoder("utf-8", { ignoreBOM: true }).decode(
            await file.blob.arrayBuffer(),
        );
        return { file, text };
    }

    test("§8.78 export buttons need a label and exportHeaders; each label gates its button", () => {
        renderFx(base);
        expect(document.querySelector(".calendar-view-export")).toBeNull();
        document.body.innerHTML = "";
        renderFx({ ...base, labels: { exportCsv: "CSV" } });
        expect(document.querySelector(".calendar-view-export")).toBeNull();
        document.body.innerHTML = "";
        renderFx({
            ...base,
            labels: { export: "Export", exportExcel: "Excel", exportHeaders: XL.exportHeaders },
        });
        expect(document.querySelector("[role=group][aria-label=Export]")).toBeTruthy();
        expect(document.querySelectorAll(".calendar-view-export-button")).toHaveLength(1);
    });

    test("§8.79 CSV holds the shown period's events by start date: title, from, to and the fields; formula text defused", async () => {
        const { file, text } = await exported();
        expect(file.filename).toBe("calendar.csv");
        expect(file.eventCount).toBe(2); // March's event is outside the shown January
        expect(text).toBe(
            "﻿Title,From,To,Room,Cost\r\nStandup,2026-01-06,2026-01-06,Aspen,3\r\n'=x,2026-01-09,2026-01-11,,5\r\n".replace(
                "'=x",
                "Offsite =x",
            ),
        );
    });

    test("§8.80 exportScope all exports every dated event; exportable false drops a field", async () => {
        const all = await exported({
            exportScope: "all",
            eventFields: [{ ...FIELDS[0], exportable: false }, FIELDS[1]],
        });
        expect(all.file.eventCount).toBe(3);
        expect(all.text.split("\r\n")[0]).toBe("﻿Title,From,To,Cost");
    });

    test("§8.81 events with neither a date nor a range are left out", async () => {
        const { file } = await exported({ events: [{ id: "x", title: "Undated" }, FEVENTS[0]] });
        expect(file.eventCount).toBe(1);
    });

    test("§8.82 saving announces unless onExport returns false; no events disables the buttons", async () => {
        const created: Blob[] = [];
        const original = { create: URL.createObjectURL, revoke: URL.revokeObjectURL };
        URL.createObjectURL = (b: Blob | MediaSource) => (created.push(b as Blob), "blob:test");
        URL.revokeObjectURL = () => {};
        try {
            renderFx({ ...base, labels: XL });
            await fireEvent.click(document.querySelector('[data-calendar-export-format="tsv"]')!);
            expect(created).toHaveLength(1);
            expect(document.querySelector(".calendar-view-status")!.textContent).toBe(
                "2 events as tsv: calendar.tsv",
            );
            document.body.innerHTML = "";
            renderFx({ ...base, events: [], labels: XL });
            expect(
                (document.querySelector('[data-calendar-export-format="csv"]') as HTMLButtonElement)
                    .disabled,
            ).toBe(true);
        } finally {
            URL.createObjectURL = original.create;
            URL.revokeObjectURL = original.revoke;
        }
    });
});

// aria-selected says what is chosen, and a range takes two presses (tasks.md P97-T3, T4, T8; the numbers are the Svelte calendar's).
describe("calendar-view — what is selected, and a range in two presses", () => {
    const month = { view: "month" };
    const grid = () => document.querySelector("table.calendar-table")!;
    const dates = (sel: string) => q(sel).map((c) => c.dataset.date);
    const selected = () => dates('td[aria-selected="true"]');
    const inRange = () => dates("[data-in-range]");
    const status = () => document.querySelector(".calendar-view-status")?.textContent;
    const ranged = (props: Record<string, unknown> = {}) => {
        const onRangeSelect = vi.fn();
        setup(
            { ...month, selectionMode: "range" },
            {
                onRangeSelect,
                labels: {
                    ...CLIENT_LABELS,
                    rangeStartAnnouncement: (date: string) => `from ${date}, choose the last day`,
                    rangeAnnouncement: (start: string, end: string) => `${start} to ${end}`,
                    rangeRefused: (start: string, end: string) => `not ${start} to ${end}`,
                },
                ...props,
            },
        );
        return onRangeSelect;
    };

    test("§8.153 single: only the picked day is selected, wherever the cursor goes; none before a pick", () => {
        setup(month);
        expect(selected()).toEqual([]);
        expect(tabbable()).toHaveLength(1);
        expect(grid().hasAttribute("aria-multiselectable")).toBe(false);
        click(cellFor("2026-01-07")!);
        press(tabbable()[0], "ArrowRight");
        expect(dates('td[tabindex="0"]')).toEqual(["2026-01-08"]);
        expect(selected()).toEqual(["2026-01-07"]);
        expect(cellFor("2026-01-08")!.hasAttribute("aria-selected")).toBe(false);
    });

    test("§8.154 multiple: every picked day is selected, the rest say they are not, and the grid is multiselectable", () => {
        setup({ ...month, selectionMode: "multiple" });
        expect(grid().getAttribute("aria-multiselectable")).toBe("true");
        for (const date of ["2026-01-08", "2026-01-06", "2026-01-10", "2026-01-10"])
            click(cellFor(date)!);
        expect(selected()).toEqual(["2026-01-06", "2026-01-08"]);
        expect(dates('td[tabindex="0"]')).toEqual(["2026-01-10"]);
        expect(cellFor("2026-01-10")!.getAttribute("aria-selected")).toBe("false");
    });

    test("§8.155 a range made with Shift in single mode is selected too", () => {
        setup(month);
        press(tabbable()[0], "ArrowRight", { shiftKey: true });
        press(tabbable()[0], "ArrowRight", { shiftKey: true });
        expect(selected()).toEqual(["2026-01-06", "2026-01-07", "2026-01-08"]);
        expect(grid().getAttribute("aria-multiselectable")).toBe("true");
    });

    test("§8.149 two clicks without Shift choose a range, in either order, previewed between", () => {
        const onRangeSelect = ranged();
        click(cellFor("2026-01-15")!);
        expect(onRangeSelect).not.toHaveBeenCalled();
        expect(status()).toBe("from 2026-01-15, choose the last day");
        const hovered = cellFor("2026-01-13")!;
        hovered.dispatchEvent(new MouseEvent("mouseenter"));
        expect(inRange()).toEqual(["2026-01-13", "2026-01-14", "2026-01-15"]);
        expect(cellFor("2026-01-14")!.hasAttribute("data-range-preview")).toBe(true);
        // The preview changes the cells where they are: a cell replaced under the pointer would lose its click.
        expect(cellFor("2026-01-13")).toBe(hovered);
        click(cellFor("2026-01-12")!);
        expect(onRangeSelect).toHaveBeenCalledExactlyOnceWith("2026-01-12", "2026-01-15");
        expect(status()).toBe("2026-01-12 to 2026-01-15");
        expect(selected()).toHaveLength(4);
        expect(cellFor("2026-01-16")!.getAttribute("aria-selected")).toBe("false");
        expect(q("[data-range-preview]")).toEqual([]);
        expect(tabbable()).toHaveLength(1);
    });

    test("§8.150 the keyboard does the same: Enter, move, Enter; Escape drops the first end and keeps the earlier range", () => {
        const onRangeSelect = ranged({
            selectedRange: { start: "2026-01-20", end: "2026-01-21" },
        });
        const key = (k: string) => press(tabbable()[0], k);
        key("Enter");
        key("ArrowRight");
        key("ArrowRight");
        expect(inRange()).toEqual(["2026-01-06", "2026-01-07", "2026-01-08"]);
        key("Escape");
        expect(inRange()).toEqual(["2026-01-20", "2026-01-21"]);
        expect(onRangeSelect).not.toHaveBeenCalled();
        key("Enter");
        key("ArrowDown");
        key(" ");
        expect(onRangeSelect).toHaveBeenCalledExactlyOnceWith("2026-01-08", "2026-01-15");
    });

    test("§8.151 a refused range is announced and the first end stays chosen; a disabled day is never an end", () => {
        const onRangeSelect = ranged({
            isDisabled: (d: string) => d === "2026-01-14",
            isRangeAllowed: (start: string, end: string) =>
                !(start < "2026-01-14" && end > "2026-01-14"),
        });
        click(cellFor("2026-01-14")!);
        expect(inRange()).toEqual([]);
        click(cellFor("2026-01-12")!);
        click(cellFor("2026-01-16")!);
        expect(status()).toBe("not 2026-01-12 to 2026-01-16");
        expect(onRangeSelect).not.toHaveBeenCalled();
        click(cellFor("2026-01-13")!);
        expect(onRangeSelect).toHaveBeenCalledExactlyOnceWith("2026-01-12", "2026-01-13");
    });

    test("§8.152 weekendDays takes 7 for Sunday, as Intl's week information does", () => {
        ranged({ weekendDays: [6, 7] });
        const weekend = (d: string) => cellFor(d)!.hasAttribute("data-weekend");
        expect(["2026-01-10", "2026-01-11", "2026-01-12"].map(weekend)).toEqual([
            true,
            true,
            false,
        ]);
    });

    test("§8.157 a redraw keeps focus on the day: after a press, and when the data changes", () => {
        const { controller } = setup(month);
        cellFor("2026-01-07")!.focus();
        click(cellFor("2026-01-07")!);
        expect(document.activeElement).toBe(cellFor("2026-01-07"));
        controller.setEvents(EVENTS);
        expect(document.activeElement).toBe(cellFor("2026-01-07"));
    });
});
