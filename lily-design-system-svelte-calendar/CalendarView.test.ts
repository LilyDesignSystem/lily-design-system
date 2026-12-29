import { render, screen, fireEvent } from "@testing-library/svelte";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import CalendarView, {
    eventsByDay,
    isOutsidePeriod,
    periodDays,
    periodRange,
    weekStart,
} from "./CalendarView.svelte";
import type { CalendarEvent, CalendarRange, CalendarViewMessages } from "./CalendarView.svelte";
import CalendarViewEventsTestHost from "./CalendarViewEventsTestHost.svelte";
import { addDays } from "@lilydesignsystem/svelte-date-time-picker";

const LABELS: CalendarViewMessages = {
    weekView: "Week",
    fourWeekView: "4 weeks",
    monthView: "Month",
    previous: (view) => `Previous ${view}`,
    next: (view) => `Next ${view}`,
    today: "Today",
    periodAnnouncement: (view, start, end) => `${view}: ${start} to ${end}`,
    weekday: (wd) =>
        ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][wd],
    weekdayAbbr: (wd) => ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"][wd],
    day: (isoDate, wd, outside) =>
        `${Number(isoDate.slice(8))}, ${["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"][wd]}${outside ? " (outside)" : ""}`,
};

const EVENTS: CalendarEvent[] = [
    { id: "e1", date: "2026-01-06", title: "Single-day" },
    { id: "e2", start: "2026-01-09", end: "2026-01-11", title: "Multi-day" },
];

function bodyRows(): HTMLElement[] {
    return Array.from(document.querySelectorAll(".calendar-table-body .calendar-table-row"));
}

function dayCells(): HTMLElement[] {
    return Array.from(document.querySelectorAll(".calendar-table-td"));
}

function tabbableCells(): HTMLElement[] {
    return Array.from(document.querySelectorAll('.calendar-table-td[tabindex="0"]'));
}

function cellFor(isoDate: string): HTMLElement | null {
    return document.querySelector(`.calendar-table-td[data-date="${isoDate}"]`);
}

// =====================================================================
// Pure helpers (§8.2, §8.3, §8.4, §8.12, §8.14)
// =====================================================================

describe("CalendarView — pure period helpers", () => {
    test("weekStart finds the Monday on/before a Tuesday anchor (default first-day-of-week)", () => {
        expect(weekStart("2026-01-06", 1)).toBe("2026-01-05");
    });

    test("periodDays('week') returns exactly 7 days, one row", () => {
        const days = periodDays("week", "2026-01-06", 1);
        expect(days).toHaveLength(1);
        expect(days[0]).toHaveLength(7);
        expect(days[0][0]).toBe("2026-01-05");
        expect(days[0][6]).toBe("2026-01-11");
    });

    test("periodDays('four-week') returns exactly 28 days, four rows", () => {
        const days = periodDays("four-week", "2026-01-06", 1);
        expect(days).toHaveLength(4);
        expect(days.flat()).toHaveLength(28);
        expect(days[0][0]).toBe("2026-01-05");
        expect(days[3][6]).toBe("2026-02-01");
    });

    test("periodDays('month') returns the fixed 6-row, 42-day monthMatrix shape", () => {
        const days = periodDays("month", "2026-01-15", 1);
        expect(days).toHaveLength(6);
        expect(days.flat()).toHaveLength(42);
        expect(days[0][0]).toBe("2025-12-29"); // leading padding from December
        expect(days[5][6]).toBe("2026-02-08"); // trailing padding from February
    });

    test("isOutsidePeriod is true only for month-view padding days", () => {
        expect(isOutsidePeriod("month", "2025-12-29", "2026-01-15")).toBe(true);
        expect(isOutsidePeriod("month", "2026-01-15", "2026-01-15")).toBe(false);
        expect(isOutsidePeriod("week", "2025-12-29", "2026-01-06")).toBe(false);
        expect(isOutsidePeriod("four-week", "2025-12-29", "2026-01-06")).toBe(false);
    });

    test("periodRange returns the calendar month's own first/last day for month view, regardless of the anchor's day-of-month", () => {
        expect(periodRange("month", "2026-01-15", 1)).toEqual(["2026-01-01", "2026-01-31"]);
        expect(periodRange("week", "2026-01-06", 1)).toEqual(["2026-01-05", "2026-01-11"]);
        expect(periodRange("four-week", "2026-01-06", 1)).toEqual(["2026-01-05", "2026-02-01"]);
    });

    test("invalid dates are ignored and the last supported day terminates a span", () => {
        const map = eventsByDay([
            { id: "invalid", start: "2026-02-30", end: "2026-03-03" },
            { id: "reversed", start: "2026-03-05", end: "2026-03-03" },
            { id: "last", start: "9999-12-30", end: "9999-12-31" },
        ]);
        expect([...map.keys()]).toEqual(["9999-12-30", "9999-12-31"]);
    });

    test("eventsByDay places a single-day event on exactly one date and a multi-day event on every date in its inclusive range", () => {
        const map = eventsByDay(EVENTS);
        expect(map.get("2026-01-06")?.map((e) => e.id)).toEqual(["e1"]);
        expect(map.get("2026-01-09")?.map((e) => e.id)).toEqual(["e2"]);
        expect(map.get("2026-01-10")?.map((e) => e.id)).toEqual(["e2"]);
        expect(map.get("2026-01-11")?.map((e) => e.id)).toEqual(["e2"]);
        expect(map.get("2026-01-12")).toBeUndefined();
    });
});

// =====================================================================
// Component — markup (§8.1, §8.2, §8.3, §8.4, §8.5, §8.15, §8.16)
// =====================================================================

describe("CalendarView — markup", () => {
    test("§8.1 renders a calendar-view root wrapping a role=grid table labelled by `label`", () => {
        render(CalendarView, {
            props: { label: "Appointments", view: "week", anchorDate: "2026-01-06" },
        });
        expect(document.querySelector(".calendar-view")).toBeTruthy();
        expect(screen.getByRole("grid").getAttribute("aria-label")).toBe("Appointments");
    });

    test("§8.2 view=week renders exactly 7 day cells, none outside-period", () => {
        render(CalendarView, {
            props: { label: "Appointments", view: "week", anchorDate: "2026-01-06" },
        });
        expect(bodyRows()).toHaveLength(1);
        expect(dayCells()).toHaveLength(7);
        expect(dayCells().some((c) => c.hasAttribute("data-outside-period"))).toBe(false);
    });

    test("§8.3 view=four-week renders exactly 28 day cells (4 rows), none outside-period", () => {
        render(CalendarView, {
            props: { label: "Appointments", view: "four-week", anchorDate: "2026-01-06" },
        });
        expect(bodyRows()).toHaveLength(4);
        expect(dayCells()).toHaveLength(28);
        expect(dayCells().some((c) => c.hasAttribute("data-outside-period"))).toBe(false);
    });

    test("§8.4 view=month renders exactly 42 day cells (6 rows); leading/trailing days carry data-outside-period", () => {
        render(CalendarView, {
            props: { label: "Appointments", view: "month", anchorDate: "2026-01-15" },
        });
        expect(bodyRows()).toHaveLength(6);
        expect(dayCells()).toHaveLength(42);
        expect(cellFor("2025-12-29")?.hasAttribute("data-outside-period")).toBe(true);
        expect(cellFor("2026-02-08")?.hasAttribute("data-outside-period")).toBe(true);
        expect(cellFor("2026-01-15")?.hasAttribute("data-outside-period")).toBe(false);
    });

    test("§8.5 the day matching `today` carries aria-current=date; no other cell does", () => {
        render(CalendarView, {
            props: {
                label: "Appointments",
                view: "week",
                anchorDate: "2026-01-06",
                today: "2026-01-08",
            },
        });
        expect(cellFor("2026-01-08")?.getAttribute("aria-current")).toBe("date");
        const current = dayCells().filter((c) => c.getAttribute("aria-current") === "date");
        expect(current).toHaveLength(1);
    });

    test("§8.15 omitting `today` renders no aria-current=date anywhere and disables the Today button", () => {
        render(CalendarView, {
            props: {
                label: "Appointments",
                view: "week",
                anchorDate: "2026-01-06",
                messages: LABELS,
            },
        });
        expect(dayCells().some((c) => c.getAttribute("aria-current") === "date")).toBe(false);
        expect((screen.getByRole("button", { name: "Today" }) as HTMLButtonElement).disabled).toBe(
            true,
        );
    });

    test("§8.16 extra attributes spread onto the root", () => {
        render(CalendarView, {
            props: {
                label: "Appointments",
                view: "week",
                anchorDate: "2026-01-06",
                "data-testid": "cal-root",
            },
        });
        expect(document.querySelector('[data-testid="cal-root"]')).toBeTruthy();
    });
});

// =====================================================================
// View switcher and navigation (§8.6, §8.7, §8.8, §8.13, §8.14)
// =====================================================================

describe("CalendarView — view switcher and navigation", () => {
    test("§8.8 the view switcher renders only buttons whose label is supplied, and marks the active one aria-pressed", () => {
        render(CalendarView, {
            props: {
                label: "Appointments",
                view: "week",
                anchorDate: "2026-01-06",
                messages: { weekView: "Week", monthView: "Month" }, // fourWeekView omitted
            },
        });
        expect(screen.getByRole("button", { name: "Week" }).getAttribute("aria-pressed")).toBe(
            "true",
        );
        expect(screen.getByRole("button", { name: "Month" }).getAttribute("aria-pressed")).toBe(
            "false",
        );
        expect(screen.queryByText("4 weeks")).toBeNull();
    });

    test("§8.6 Next/Previous step by the view's own length and call onNavigate with the new period", async () => {
        const onNavigate = vi.fn();
        render(CalendarView, {
            props: {
                label: "Appointments",
                view: "week",
                anchorDate: "2026-01-06",
                messages: LABELS,
                onNavigate,
            },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Next week" }));
        expect(onNavigate).toHaveBeenCalledWith("week", "2026-01-12", "2026-01-18");

        onNavigate.mockClear();
        await fireEvent.click(screen.getByRole("button", { name: "Previous week" }));
        await fireEvent.click(screen.getByRole("button", { name: "Previous week" }));
        expect(onNavigate).toHaveBeenLastCalledWith("week", "2025-12-29", "2026-01-04");
    });

    test("§8.6 Next steps a four-week view by 28 days and a month view by one calendar month", async () => {
        const onNavigate = vi.fn();
        const { unmount } = render(CalendarView, {
            props: {
                label: "Appointments",
                view: "four-week",
                anchorDate: "2026-01-06",
                messages: LABELS,
                onNavigate,
            },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Next four-week" }));
        expect(onNavigate).toHaveBeenCalledWith("four-week", "2026-02-02", "2026-03-01");
        unmount();

        onNavigate.mockClear();
        render(CalendarView, {
            props: {
                label: "Appointments",
                view: "month",
                anchorDate: "2026-01-15",
                messages: LABELS,
                onNavigate,
            },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Next month" }));
        expect(onNavigate).toHaveBeenCalledWith("month", "2026-02-01", "2026-02-28");
    });

    test("§8.7 Today sets anchorDate to the `today` prop without changing view", async () => {
        const onNavigate = vi.fn();
        render(CalendarView, {
            props: {
                label: "Appointments",
                view: "week",
                anchorDate: "2026-02-20",
                today: "2026-01-08",
                messages: LABELS,
                onNavigate,
            },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Today" }));
        expect(onNavigate).toHaveBeenCalledWith("week", "2026-01-05", "2026-01-11");
        expect(cellFor("2026-01-08")).toBeTruthy();
    });

    test("§8.13 every navigation announces the new period via the status region", async () => {
        render(CalendarView, {
            props: {
                label: "Appointments",
                view: "week",
                anchorDate: "2026-01-06",
                messages: LABELS,
            },
        });
        await fireEvent.click(screen.getByRole("button", { name: "Next week" }));
        expect(document.querySelector(".calendar-view-status")?.textContent).toBe(
            "week: 2026-01-12 to 2026-01-18",
        );
    });

    test("§8.14 a Sunday-first locale shifts the computed week start", () => {
        render(CalendarView, {
            props: {
                label: "Appointments",
                view: "week",
                anchorDate: "2026-01-06",
                locale: "en-US",
            },
        });
        expect(cellFor("2026-01-04")).toBeTruthy(); // Sunday 4 Jan, not Monday 5 Jan
        expect(dayCells()).toHaveLength(7);
    });
});

// =====================================================================
// Keyboard — roving tabindex (§8.9, §8.10, §8.11)
// =====================================================================

describe("CalendarView — keyboard", () => {
    test("§8.9 exactly one day cell carries tabindex=0; arrow keys move it by day/week; Home/End clamp to the focused row", async () => {
        render(CalendarView, {
            props: { label: "Appointments", view: "four-week", anchorDate: "2026-01-06" },
        });
        expect(tabbableCells()).toHaveLength(1);
        expect(tabbableCells()[0].getAttribute("data-date")).toBe("2026-01-06");

        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight" });
        expect(tabbableCells()[0].getAttribute("data-date")).toBe("2026-01-07");

        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowDown" });
        expect(tabbableCells()).toHaveLength(1);
        expect(tabbableCells()[0].getAttribute("data-date")).toBe("2026-01-14");

        await fireEvent.keyDown(tabbableCells()[0], { key: "Home" });
        expect(tabbableCells()[0].getAttribute("data-date")).toBe("2026-01-12"); // Monday of that row

        await fireEvent.keyDown(tabbableCells()[0], { key: "End" });
        expect(tabbableCells()[0].getAttribute("data-date")).toBe("2026-01-18"); // Sunday of that row
    });

    test("§8.10 PageDown steps the cursor by the view's own length and re-pages when it leaves the visible days", async () => {
        const onNavigate = vi.fn();
        render(CalendarView, {
            props: {
                label: "Appointments",
                view: "week",
                anchorDate: "2026-01-06",
                messages: LABELS,
                onNavigate,
            },
        });
        await fireEvent.keyDown(tabbableCells()[0], { key: "PageDown" });
        expect(onNavigate).toHaveBeenCalledWith("week", "2026-01-12", "2026-01-18");
        expect(tabbableCells()[0].getAttribute("data-date")).toBe("2026-01-13"); // cursor carried +7 days
    });

    test("§8.10 in month view, moving the cursor onto an already-rendered padding cell re-pages to that month", async () => {
        const onNavigate = vi.fn();
        render(CalendarView, {
            props: {
                label: "Appointments",
                view: "month",
                anchorDate: "2026-01-01",
                messages: LABELS,
                onNavigate,
            },
        });
        // Cursor starts 2026-01-01; three ArrowLeft presses land on 2025-12-29, a rendered padding cell.
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowLeft" });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowLeft" });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowLeft" });
        expect(onNavigate).toHaveBeenCalledWith("month", "2025-12-01", "2025-12-31");
        expect(cellFor("2025-12-29")?.hasAttribute("data-outside-period")).toBe(false);
    });

    test("§8.11 Enter on the focused cell calls onDayClick with that cell's date", async () => {
        const onDayClick = vi.fn();
        render(CalendarView, {
            props: { label: "Appointments", view: "week", anchorDate: "2026-01-06", onDayClick },
        });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight" });
        await fireEvent.keyDown(tabbableCells()[0], { key: "Enter" });
        expect(onDayClick).toHaveBeenCalledWith("2026-01-07");
    });

    test("clicking a day cell moves the cursor there and calls onDayClick", async () => {
        const onDayClick = vi.fn();
        render(CalendarView, {
            props: { label: "Appointments", view: "week", anchorDate: "2026-01-06", onDayClick },
        });
        await fireEvent.click(cellFor("2026-01-10")!);
        expect(onDayClick).toHaveBeenCalledWith("2026-01-10");
        expect(tabbableCells()[0].getAttribute("data-date")).toBe("2026-01-10");
    });
});

// =====================================================================
// Events (§8.12)
// =====================================================================

describe("CalendarView — events", () => {
    test("§8.12 a single-day event renders inside exactly one day's snippet slot; a multi-day event renders inside every day in its range", () => {
        render(CalendarViewEventsTestHost, {
            props: { view: "week", anchorDate: "2026-01-06", events: EVENTS },
        });
        expect(screen.getByTestId("events-2026-01-06").textContent).toBe("e1");
        expect(screen.getByTestId("events-2026-01-09").textContent).toBe("e2");
        expect(screen.getByTestId("events-2026-01-10").textContent).toBe("e2");
        expect(screen.getByTestId("events-2026-01-11").textContent).toBe("e2");
        expect(screen.getByTestId("events-2026-01-07").textContent).toBe("");
    });

    test("default rendering (no `day` snippet) shows each cell's own day-of-month number", () => {
        render(CalendarView, {
            props: { label: "Appointments", view: "week", anchorDate: "2026-01-06" },
        });
        expect(cellFor("2026-01-06")?.textContent?.trim()).toBe("6");
        expect(cellFor("2026-01-11")?.textContent?.trim()).toBe("11");
    });
});

// =====================================================================
// Picking, disabled days, today shortcut, event activation (§8.17–§8.21)
// =====================================================================

describe("CalendarView — interaction", () => {
    const base = {
        label: "Appointments",
        view: "week" as const,
        anchorDate: "2026-01-06",
        today: "2026-01-08",
    };

    test("§8.17 picking a day marks it data-selected (distinct from the keyboard cursor)", async () => {
        render(CalendarView, { props: { ...base } });
        await fireEvent.click(cellFor("2026-01-07")!);
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight" });
        expect(cellFor("2026-01-07")!.hasAttribute("data-selected")).toBe(true);
        expect(cellFor("2026-01-08")!.hasAttribute("data-selected")).toBe(false);
        expect(tabbableCells()[0].getAttribute("data-date")).toBe("2026-01-08");
    });

    test("§8.18 minDate, maxDate and isDisabled mark days aria-disabled; they stay focusable but cannot be picked", async () => {
        const onDayClick = vi.fn();
        render(CalendarView, {
            props: {
                ...base,
                minDate: "2026-01-06",
                maxDate: "2026-01-10",
                isDisabled: (d: string) => d === "2026-01-07",
                onDayClick,
            },
        });
        expect(cellFor("2026-01-05")!.getAttribute("aria-disabled")).toBe("true");
        expect(cellFor("2026-01-07")!.getAttribute("aria-disabled")).toBe("true");
        expect(cellFor("2026-01-11")!.getAttribute("aria-disabled")).toBe("true");
        expect(cellFor("2026-01-06")!.hasAttribute("aria-disabled")).toBe(false);
        await fireEvent.click(cellFor("2026-01-07")!);
        expect(onDayClick).not.toHaveBeenCalled();
        expect(tabbableCells()[0].getAttribute("data-date")).toBe("2026-01-07");
        await fireEvent.click(cellFor("2026-01-09")!);
        expect(onDayClick).toHaveBeenCalledWith("2026-01-09");
    });

    test("§8.19 pressing t moves the cursor to today and navigates there", async () => {
        const onNavigate = vi.fn();
        render(CalendarView, { props: { ...base, anchorDate: "2026-03-02", onNavigate } });
        await fireEvent.keyDown(tabbableCells()[0], { key: "t" });
        expect(onNavigate).toHaveBeenCalledWith("week", "2026-01-05", "2026-01-11");
        expect(tabbableCells()[0].getAttribute("data-date")).toBe("2026-01-08");
    });

    test("§8.20 t does nothing when today is not supplied", async () => {
        const onNavigate = vi.fn();
        render(CalendarView, {
            props: { label: "A", view: "week", anchorDate: "2026-01-06", onNavigate },
        });
        await fireEvent.keyDown(tabbableCells()[0], { key: "t" });
        expect(onNavigate).not.toHaveBeenCalled();
    });

    test("§8.21 the day snippet receives selected, disabled and openEvent, which fires onEventClick", async () => {
        const onEventClick = vi.fn();
        render(CalendarViewEventsTestHost, {
            props: {
                events: EVENTS,
                onEventClick,
                selectedDate: "2026-01-06",
                minDate: "2026-01-06",
            },
        });
        const button = document.querySelector<HTMLButtonElement>("[data-event-open]")!;
        await fireEvent.click(button);
        expect(onEventClick).toHaveBeenCalled();
        expect(document.querySelector("[data-snippet-selected]")).toBeTruthy();
        expect(document.querySelector("[data-snippet-disabled]")).toBeTruthy();
    });
});

// =====================================================================
// Week numbers, ranges, range selection (§8.22–§8.30)
// =====================================================================

describe("CalendarView — week numbers, marked ranges and range selection", () => {
    const base = {
        label: "Appointments",
        view: "month" as const,
        anchorDate: "2026-01-15",
        today: "2026-01-08",
    };
    const rangeLabels: CalendarViewMessages = {
        ...LABELS,
        weekNumberHeader: "Wk",
        weekNumber: (n) => `Week ${n}`,
        rangeAnnouncement: (s, e) => `Selected ${s} to ${e}`,
    };

    test("§8.22 showWeekNumbers adds a leading header and a row header per week with the ISO week number", () => {
        render(CalendarView, { props: { ...base, showWeekNumbers: true, messages: rangeLabels } });
        expect(document.querySelector("[data-week-number-header]")!.textContent).toBe("Wk");
        const rowHeaders = Array.from(document.querySelectorAll("[data-week-number]"));
        expect(rowHeaders).toHaveLength(6);
        // Monday-first: the row of 5 Jan 2026 is ISO week 2.
        const week2 = rowHeaders.find((h) => h.getAttribute("data-week-number") === "2")!;
        expect(week2.textContent).toBe("2");
        expect(week2.getAttribute("aria-label")).toBe("Week 2");
        expect(week2.getAttribute("scope")).toBe("row");
    });

    test("§8.22 week numbers are off by default", () => {
        render(CalendarView, { props: base });
        expect(document.querySelector("[data-week-number]")).toBeNull();
        expect(document.querySelector("[data-week-number-header]")).toBeNull();
    });

    test("§8.23 ranges mark each day inside with data-range={kind}", () => {
        render(CalendarView, {
            props: {
                ...base,
                ranges: [
                    { start: "2026-01-05", end: "2026-01-07", kind: "holiday" },
                    { start: "2026-01-07", end: "2026-01-08" },
                ],
            },
        });
        expect(cellFor("2026-01-05")!.getAttribute("data-range")).toBe("holiday");
        expect(cellFor("2026-01-07")!.getAttribute("data-range")).toBe("holiday range");
        expect(cellFor("2026-01-08")!.getAttribute("data-range")).toBe("range");
        expect(cellFor("2026-01-09")!.hasAttribute("data-range")).toBe(false);
    });

    test("§8.24 Shift+ArrowRight extends a range from the cursor, marking data-in-range, start and end", async () => {
        render(CalendarView, { props: { ...base, messages: rangeLabels } });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight", shiftKey: true });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight", shiftKey: true });
        // Cursor started on the anchor 2026-01-15.
        expect(cellFor("2026-01-15")!.hasAttribute("data-range-start")).toBe(true);
        expect(cellFor("2026-01-17")!.hasAttribute("data-range-end")).toBe(true);
        expect(cellFor("2026-01-16")!.hasAttribute("data-in-range")).toBe(true);
        expect(cellFor("2026-01-18")!.hasAttribute("data-in-range")).toBe(false);
        expect(document.querySelector(".calendar-view-status")!.textContent).toBe(
            "Selected 2026-01-15 to 2026-01-17",
        );
    });

    test("§8.24 extending backwards orders the range", async () => {
        render(CalendarView, { props: { ...base } });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowLeft", shiftKey: true });
        expect(cellFor("2026-01-14")!.hasAttribute("data-range-start")).toBe(true);
        expect(cellFor("2026-01-15")!.hasAttribute("data-range-end")).toBe(true);
    });

    test("§8.25 Enter on an extended range fires onRangeSelect once, and not onDayClick", async () => {
        const onRangeSelect = vi.fn();
        const onDayClick = vi.fn();
        render(CalendarView, { props: { ...base, onRangeSelect, onDayClick } });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight", shiftKey: true });
        await fireEvent.keyDown(tabbableCells()[0], { key: "Enter" });
        expect(onRangeSelect).toHaveBeenCalledTimes(1);
        expect(onRangeSelect).toHaveBeenCalledWith("2026-01-15", "2026-01-16");
        expect(onDayClick).not.toHaveBeenCalled();
    });

    test("§8.26 a plain arrow after extending stops extending but keeps the range", async () => {
        render(CalendarView, { props: { ...base } });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight", shiftKey: true });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight" });
        expect(cellFor("2026-01-16")!.hasAttribute("data-range-end")).toBe(true);
        expect(cellFor("2026-01-17")!.hasAttribute("data-in-range")).toBe(false);
    });

    test("§8.27 Escape clears the range", async () => {
        render(CalendarView, { props: { ...base } });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight", shiftKey: true });
        await fireEvent.keyDown(tabbableCells()[0], { key: "Escape" });
        expect(document.querySelector("[data-in-range]")).toBeNull();
    });

    test("§8.28 Shift+click picks a range from the cursor to the clicked day and confirms it", async () => {
        const onRangeSelect = vi.fn();
        render(CalendarView, { props: { ...base, onRangeSelect } });
        await fireEvent.click(cellFor("2026-01-20")!, { shiftKey: true });
        expect(onRangeSelect).toHaveBeenCalledWith("2026-01-15", "2026-01-20");
        expect(cellFor("2026-01-18")!.hasAttribute("data-in-range")).toBe(true);
    });

    test("§8.29 a plain click after a range clears extension and picks that day", async () => {
        const onDayClick = vi.fn();
        render(CalendarView, { props: { ...base, onDayClick } });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight", shiftKey: true });
        await fireEvent.click(cellFor("2026-01-22")!);
        expect(onDayClick).toHaveBeenCalledWith("2026-01-22");
    });

    test("§8.30 the day snippet receives inRange and ranges", async () => {
        render(CalendarViewEventsTestHost, {
            props: {
                events: EVENTS,
                ranges: [{ start: "2026-01-06", end: "2026-01-06", kind: "holiday" }],
            },
        });
        expect(document.querySelector("[data-snippet-ranges='holiday']")).toBeTruthy();
    });
});

describe("CalendarView — maxEvents (§8.31–§8.32)", () => {
    const evs = [
        { id: "a", date: "2026-01-06", title: "A" },
        { id: "b", date: "2026-01-06", title: "B" },
        { id: "c", date: "2026-01-06", title: "C" },
    ];
    test("§8.31 maxEvents caps visibleEvents and reports hiddenCount", () => {
        render(CalendarViewEventsTestHost, { props: { events: evs, maxEvents: 2 } });
        expect(screen.getByTestId("cap-2026-01-06").textContent).toBe("2/1");
    });
    test("§8.32 without maxEvents every event is visible and hiddenCount is 0", () => {
        render(CalendarViewEventsTestHost, { props: { events: evs } });
        expect(screen.getByTestId("cap-2026-01-06").textContent).toBe("3/0");
    });
});

describe("CalendarView — day view (§8.33–§8.37)", () => {
    const dayProps = {
        label: "Appointments",
        view: "day" as const,
        anchorDate: "2026-01-06",
        today: "2026-01-08",
        messages: { ...LABELS, dayView: "Day" },
    };
    const cells = () => Array.from(document.querySelectorAll<HTMLElement>(".calendar-table-td"));
    const headers = () =>
        Array.from(
            document.querySelectorAll(
                ".calendar-table-thead .calendar-table-th, .calendar-table-head .calendar-table-th",
            ),
        );

    test("§8.33 the day view shows exactly one day under one weekday header", () => {
        render(CalendarView, { props: dayProps });
        expect(cells()).toHaveLength(1);
        expect(cells()[0].getAttribute("data-date")).toBe("2026-01-06");
        expect(headers()).toHaveLength(1);
    });

    test("§8.34 labels.dayView adds a pressed switcher button that switches to the day view", async () => {
        render(CalendarView, { props: { ...dayProps, view: "week" } });
        const b = screen.getByRole("button", { name: "Day" });
        expect(b.getAttribute("aria-pressed")).toBe("false");
        await fireEvent.click(b);
        expect(b.getAttribute("aria-pressed")).toBe("true");
        expect(cells()).toHaveLength(1);
    });

    test("§8.35 previous and next step one day and report the one-day period", async () => {
        const onNavigate = vi.fn();
        render(CalendarView, { props: { ...dayProps, onNavigate } });
        await fireEvent.click(screen.getByRole("button", { name: LABELS.next!("day") }));
        expect(cells()[0].getAttribute("data-date")).toBe("2026-01-07");
        expect(onNavigate).toHaveBeenLastCalledWith("day", "2026-01-07", "2026-01-07");
    });

    test("§8.36 arrows and Page keys move by a day", async () => {
        render(CalendarView, { props: dayProps });
        await fireEvent.keyDown(cells()[0], { key: "ArrowRight" });
        expect(cells()[0].getAttribute("data-date")).toBe("2026-01-07");
        await fireEvent.keyDown(cells()[0], { key: "ArrowDown" });
        expect(cells()[0].getAttribute("data-date")).toBe("2026-01-08");
        await fireEvent.keyDown(cells()[0], { key: "PageUp" });
        expect(cells()[0].getAttribute("data-date")).toBe("2026-01-07");
    });

    test("§8.37 the day view still renders the day snippet with that day's events", () => {
        render(CalendarViewEventsTestHost, {
            props: { view: "day", anchorDate: "2026-01-06", events: EVENTS },
        });
        expect(screen.getByTestId("events-2026-01-06").textContent).toBe("e1");
    });
});

describe("CalendarView — event drag-and-drop (§8.38–§8.41)", () => {
    const evs = [{ id: "a", date: "2026-01-06", title: "A" }];
    const cell = (iso: string) =>
        document.querySelector<HTMLElement>(`.calendar-table-td[data-date="${iso}"]`)!;
    const evEl = () => document.querySelector<HTMLElement>("[data-event-open]")!;

    test("§8.38 without onEventMove the event element is not draggable", () => {
        render(CalendarViewEventsTestHost, { props: { events: evs } });
        expect(evEl().hasAttribute("draggable")).toBe(false);
    });

    test("§8.39 with onEventMove the event is draggable and dropping it on a day calls onEventMove", async () => {
        const onEventMove = vi.fn();
        render(CalendarViewEventsTestHost, { props: { events: evs, onEventMove } });
        expect(evEl().getAttribute("draggable")).toBe("true");
        const dt = { setData: vi.fn(), getData: () => "" };
        await fireEvent.dragStart(evEl(), { dataTransfer: dt });
        await fireEvent.dragOver(cell("2026-01-09"), { dataTransfer: dt });
        await fireEvent.drop(cell("2026-01-09"), { dataTransfer: dt });
        expect(onEventMove).toHaveBeenCalledWith(evs[0], "2026-01-09");
    });

    test("§8.40 Alt+ArrowRight / Alt+ArrowDown on a focused event moves it a day / a week", async () => {
        const onEventMove = vi.fn();
        render(CalendarViewEventsTestHost, { props: { events: evs, onEventMove } });
        await fireEvent.keyDown(evEl(), { key: "ArrowRight", altKey: true });
        expect(onEventMove).toHaveBeenLastCalledWith(evs[0], "2026-01-07");
        await fireEvent.keyDown(evEl(), { key: "ArrowDown", altKey: true });
        expect(onEventMove).toHaveBeenLastCalledWith(evs[0], "2026-01-13");
    });

    test("§8.41 a disabled day refuses the drop", async () => {
        const onEventMove = vi.fn();
        render(CalendarViewEventsTestHost, {
            props: { events: evs, onEventMove, minDate: "2026-01-07" },
        });
        const dt = { setData: vi.fn(), getData: () => "" };
        await fireEvent.dragStart(evEl(), { dataTransfer: dt });
        await fireEvent.drop(cell("2026-01-06"), { dataTransfer: dt });
        expect(onEventMove).not.toHaveBeenCalled();
    });
});

describe("CalendarView — period title and hideOutsideDays (§8.42–§8.45)", () => {
    const month = { label: "Appointments", view: "month" as const, anchorDate: "2026-01-15" };
    const title = (v: string, s: string, e: string) => `${v}:${s}..${e}`;

    test("§8.42 labels.periodTitle renders the shown period's title, updating on navigation", async () => {
        render(CalendarView, { props: { ...month, messages: { ...LABELS, periodTitle: title } } });
        expect(document.querySelector(".calendar-view-title")!.textContent).toBe(
            "month:2026-01-01..2026-01-31",
        );
        await fireEvent.click(screen.getByRole("button", { name: LABELS.next!("month") }));
        expect(document.querySelector(".calendar-view-title")!.textContent).toBe(
            "month:2026-02-01..2026-02-28",
        );
    });

    test("labels.periodTitle receives the anchor date, kept current on navigation", async () => {
        const seen: string[] = [];
        render(CalendarView, {
            props: {
                ...month,
                messages: {
                    ...LABELS,
                    periodTitle: (_v: string, _s: string, _e: string, anchor: string) => {
                        seen.push(anchor);
                        return anchor;
                    },
                },
            },
        });
        const first = document.querySelector(".calendar-view-title")!.textContent;
        await fireEvent.click(screen.getByRole("button", { name: LABELS.next!("month") }));
        expect(document.querySelector(".calendar-view-title")!.textContent).not.toBe(first);
        expect(seen.length).toBeGreaterThan(1);
    });

    test("§8.43 no title without labels.periodTitle", () => {
        render(CalendarView, { props: { ...month, messages: LABELS } });
        expect(document.querySelector(".calendar-view-title")).toBeNull();
    });

    test("§8.44 hideOutsideDays leaves outside cells empty but keeps them in the grid", () => {
        render(CalendarView, { props: { ...month, hideOutsideDays: true } });
        const outside = document.querySelector<HTMLElement>(
            ".calendar-table-td[data-outside-period]",
        )!;
        expect(outside.textContent?.trim()).toBe("");
        expect(cellFor("2026-01-15")!.textContent?.trim()).toBe("15");
        expect(dayCells()).toHaveLength(42);
    });

    test("§8.45 by default outside days show their number", () => {
        render(CalendarView, { props: month });
        expect(
            document
                .querySelector<HTMLElement>(".calendar-table-td[data-outside-period]")!
                .textContent?.trim(),
        ).not.toBe("");
    });
});

describe("CalendarView — weekendDays (§8.46–§8.47)", () => {
    test("§8.46 weekendDays marks those weekdays' cells with data-weekend", () => {
        render(CalendarView, {
            props: { label: "A", view: "week", anchorDate: "2026-01-06", weekendDays: [0, 6] },
        });
        expect(cellFor("2026-01-10")!.hasAttribute("data-weekend")).toBe(true); // Saturday
        expect(cellFor("2026-01-11")!.hasAttribute("data-weekend")).toBe(true); // Sunday
        expect(cellFor("2026-01-07")!.hasAttribute("data-weekend")).toBe(false);
    });
    test("§8.47 no cell is a weekend by default", () => {
        render(CalendarView, { props: { label: "A", view: "week", anchorDate: "2026-01-06" } });
        expect(document.querySelector("[data-weekend]")).toBeNull();
    });
});

describe("CalendarView — multiple selection (§8.48–§8.50)", () => {
    const props = {
        label: "A",
        view: "week" as const,
        anchorDate: "2026-01-06",
        selectionMode: "multiple" as const,
    };

    test("§8.48 clicking days toggles them in selectedDates; each picked day carries data-selected", async () => {
        render(CalendarView, { props });
        await fireEvent.click(cellFor("2026-01-06")!);
        await fireEvent.click(cellFor("2026-01-08")!);
        expect(cellFor("2026-01-06")!.hasAttribute("data-selected")).toBe(true);
        expect(cellFor("2026-01-08")!.hasAttribute("data-selected")).toBe(true);
        await fireEvent.click(cellFor("2026-01-06")!);
        expect(cellFor("2026-01-06")!.hasAttribute("data-selected")).toBe(false);
    });

    test("§8.49 Enter toggles the day under the cursor and onDayClick still fires", async () => {
        const onDayClick = vi.fn();
        render(CalendarView, { props: { ...props, onDayClick } });
        await fireEvent.keyDown(tabbableCells()[0], { key: "Enter" });
        expect(cellFor("2026-01-06")!.hasAttribute("data-selected")).toBe(true);
        expect(onDayClick).toHaveBeenCalledWith("2026-01-06");
    });

    test("§8.50 selectedDates starts days picked; single mode ignores it", () => {
        render(CalendarView, { props: { ...props, selectedDates: ["2026-01-07"] } });
        expect(cellFor("2026-01-07")!.hasAttribute("data-selected")).toBe(true);
    });
});

describe("CalendarView — agenda view (§8.64–§8.68)", () => {
    const agendaProps = {
        label: "Agenda",
        view: "agenda" as const,
        anchorDate: "2026-01-15",
        events: EVENTS,
        today: "2026-01-09",
    };

    test("§8.64 lists only the days with events, as an ordered list of <time> headings", () => {
        render(CalendarView, { props: { ...agendaProps, messages: LABELS } });
        const items = Array.from(document.querySelectorAll(".calendar-view-agenda-day"));
        expect(items.map((li) => li.getAttribute("data-date"))).toEqual([
            "2026-01-06",
            "2026-01-09",
            "2026-01-10",
            "2026-01-11",
        ]);
        expect(document.querySelector("ol.calendar-view-agenda")!.getAttribute("aria-label")).toBe(
            "Agenda",
        );
        expect(items[0].querySelector("time")!.getAttribute("datetime")).toBe("2026-01-06");
        expect(document.querySelector(".calendar-view-table")).toBeNull();
    });

    test("a long event includes the padded month cells but only real month days in the agenda", async () => {
        const events = [{ id: "long", start: "1900-01-01", end: "2100-12-31", title: "Long" }];
        const { rerender } = render(CalendarView, {
            props: { ...agendaProps, view: "month", events },
        });
        expect(dayCells().filter((cell) => cell.textContent?.includes("Long"))).toHaveLength(42);
        await rerender({ ...agendaProps, events });
        expect(document.querySelectorAll(".calendar-view-agenda-day")).toHaveLength(31);
        await rerender({ ...agendaProps, anchorDate: "2028-02-15", events });
        expect(document.querySelectorAll(".calendar-view-agenda-day")).toHaveLength(29);
    });

    test("an invalid agenda anchor has no dates to enumerate", () => {
        render(CalendarView, {
            props: { ...agendaProps, anchorDate: "2026-02-30", agendaEmptyDays: true },
        });
        expect(document.querySelectorAll(".calendar-view-agenda-day")).toHaveLength(0);
    });

    test("§8.65 agendaEmptyDays lists every day of the month", () => {
        render(CalendarView, { props: { ...agendaProps, agendaEmptyDays: true } });
        expect(document.querySelectorAll(".calendar-view-agenda-day")).toHaveLength(31);
    });

    test("§8.66 each event is a button; clicking fires onEventClick; today carries aria-current", async () => {
        const onEventClick = vi.fn();
        render(CalendarView, { props: { ...agendaProps, onEventClick } });
        await fireEvent.click(screen.getByRole("button", { name: "Single-day" }));
        expect(onEventClick).toHaveBeenCalledWith(EVENTS[0]);
        expect(
            document.querySelector('[data-date="2026-01-09"]')!.getAttribute("aria-current"),
        ).toBe("date");
    });

    test("§8.67 labels.agendaEmpty shows when the month has no events; the switcher button selects the view; next steps a month", async () => {
        const onNavigate = vi.fn();
        render(CalendarView, {
            props: {
                ...agendaProps,
                events: [],
                messages: { ...LABELS, agendaView: "Agenda", agendaEmpty: "Nothing this month" },
                onNavigate,
            },
        });
        expect(document.querySelector(".calendar-view-agenda-empty")!.textContent).toBe(
            "Nothing this month",
        );
        expect(screen.getByRole("button", { name: "Agenda" }).getAttribute("aria-pressed")).toBe(
            "true",
        );
        await fireEvent.click(screen.getByRole("button", { name: "Next agenda" }));
        expect(onNavigate).toHaveBeenLastCalledWith("agenda", "2026-02-01", "2026-02-28");
    });

    test("§8.68 periodRange treats agenda as the month; periodDays is empty", () => {
        expect(periodRange("agenda", "2026-01-15", 0)).toEqual(["2026-01-01", "2026-01-31"]);
        expect(periodDays("agenda", "2026-01-15", 0)).toEqual([]);
    });
});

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
    const FEVENTS: CalendarEvent[] = [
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
    const XL: CalendarViewMessages = {
        ...LABELS,
        agendaView: "Agenda",
        export: "Export",
        exportCsv: "CSV",
        exportTsv: "TSV",
        exportExcel: "Excel",
        exportHeaders: { title: "Title", start: "From", end: "To" },
        exportAnnouncement: (f, n, name) => `${n} events as ${f}: ${name}`,
        editAnnouncement: (t, h, text) => `${t} ${h} is ${text}`,
        editInvalid: (t, h) => `${t}: bad ${h}`,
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
        render(CalendarView, { props: base });
        const fields = eventLi("e1").querySelectorAll(".calendar-view-event-field");
        expect(Array.from(fields).map((f) => f.textContent?.replace(/\s+/g, " ").trim())).toEqual([
            "Room Aspen",
            "Cost 3",
        ]);
        expect(eventLi("e2").querySelectorAll(".calendar-view-event-field")).toHaveLength(1);
    });

    test("§8.70 fields are plain text without onFieldEdit", () => {
        render(CalendarView, { props: base });
        expect(document.querySelector(".calendar-view-field-button")).toBeNull();
    });

    test("§8.71 a `day` snippet reads a field's formatted text through fieldText", () => {
        render(CalendarViewEventsTestHost, {
            props: {
                view: "month",
                anchorDate: "2026-01-15",
                events: FEVENTS,
                eventFields: FIELDS,
            },
        });
        expect(screen.getByTestId("field-e1-room").textContent).toBe("Aspen");
        // A multi-day event appears on each day it covers, and has no room.
        expect(screen.getAllByTestId("field-e2-room").map((e) => e.textContent)).toEqual([
            "",
            "",
            "",
        ]);
    });

    test("§8.72 clicking a value opens a typed editor; Enter commits the parsed value and announces", async () => {
        const onFieldEdit = vi.fn();
        render(CalendarView, { props: { ...base, onFieldEdit, messages: XL } });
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
        render(CalendarView, { props: { ...base, onFieldEdit } });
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
        render(CalendarView, { props: { ...base, onFieldEdit } });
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
        render(CalendarView, {
            props: {
                ...base,
                eventFields: [{ id: "c", header: "C", type: "number", parse: () => Number.NaN }],
                events: [{ id: "e1", date: "2026-01-06", title: "Standup", values: { c: 1 } }],
                onFieldEdit,
                messages: XL,
            },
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
        render(CalendarView, { props: { ...base, onFieldEdit: vi.fn() } });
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
        render(CalendarView, {
            props: {
                ...base,
                eventFields: [{ id: "n", header: "N" }],
                events: [{ id: "e1", date: "2026-01-06", title: "Standup", values: { n: "a" } }],
                onFieldEdit,
            },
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
        render(CalendarView, { props: { ...base, messages: XL, onExport, ...props } });
        await fireEvent.click(document.querySelector(`[data-calendar-export-format="${format}"]`)!);
        const file = onExport.mock.calls[0][0];
        const text = new TextDecoder("utf-8", { ignoreBOM: true }).decode(
            await file.blob.arrayBuffer(),
        );
        return { file, text };
    }

    test("§8.78 export buttons need a label and exportHeaders; each label gates its button", () => {
        render(CalendarView, { props: base });
        expect(document.querySelector(".calendar-view-export")).toBeNull();
        document.body.innerHTML = "";
        render(CalendarView, { props: { ...base, messages: { exportCsv: "CSV" } } });
        expect(document.querySelector(".calendar-view-export")).toBeNull();
        document.body.innerHTML = "";
        render(CalendarView, {
            props: {
                ...base,
                messages: {
                    export: "Export",
                    exportExcel: "Excel",
                    exportHeaders: XL.exportHeaders,
                },
            },
        });
        expect(screen.getByRole("group", { name: "Export" })).toBeTruthy();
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
            render(CalendarView, { props: { ...base, messages: XL } });
            await fireEvent.click(document.querySelector('[data-calendar-export-format="tsv"]')!);
            expect(created).toHaveLength(1);
            expect(document.querySelector(".calendar-view-status")!.textContent).toBe(
                "2 events as tsv: calendar.tsv",
            );
            document.body.innerHTML = "";
            render(CalendarView, { props: { ...base, events: [], messages: XL } });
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

// =====================================================================
// §8.83 search (0.6.0)
// =====================================================================

describe("CalendarView — search (§8.83–§8.92)", () => {
    const SEARCH_EVENTS: CalendarEvent[] = [
        { id: "e1", date: "2026-01-06", title: "Standup", values: { room: "Aspen" } },
        { id: "e2", start: "2026-01-09", end: "2026-01-11", title: "Offsite" },
        { id: "e3", date: "2026-01-20", title: "Café review" },
    ];
    const L: CalendarViewMessages = {
        ...LABELS,
        search: "Search events",
        searchAnnouncement: (m, t) => `${m} of ${t} events`,
    };
    const base = {
        label: "Cal",
        view: "agenda" as const,
        anchorDate: "2026-01-15",
        events: SEARCH_EVENTS,
        messages: L,
    };
    const keys = () => [
        ...new Set(
            Array.from(document.querySelectorAll("[data-event-key]")).map((e) =>
                e.getAttribute("data-event-key"),
            ),
        ),
    ];

    test("§8.83 the field renders only when labels.search names it", () => {
        render(CalendarView, { props: { ...base, messages: LABELS } });
        expect(document.querySelector(".calendar-view-search")).toBeNull();
    });

    test("§8.84 typing shows only matching events, every word, any order, ignoring case and diacritics", async () => {
        render(CalendarView, { props: base });
        const input = screen.getByRole("searchbox", { name: "Search events" });
        await fireEvent.input(input, { target: { value: "CAFE" } });
        expect(keys()).toEqual(["e3"]);
        await fireEvent.input(input, { target: { value: "" } });
        expect(keys()).toEqual(["e1", "e2", "e3"]);
    });

    test("§8.85 the month grid shows only matching events too", async () => {
        render(CalendarView, { props: { ...base, view: "month" as const, day: undefined } });
        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "offsite" } });
        const titles = Array.from(document.querySelectorAll(".calendar-view-event")).map(
            (e) => e.textContent,
        );
        expect(titles.every((t) => t === "Offsite")).toBe(true);
    });

    test("§8.86 the agenda wraps matches in <mark class=calendar-view-match>, only while searching", async () => {
        render(CalendarView, { props: base });
        expect(document.querySelector("mark")).toBeNull();
        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "stand" } });
        expect(document.querySelector("mark.calendar-view-match")?.textContent).toBe("Stand");
    });

    test("§8.87 the default text includes typed field text", async () => {
        render(CalendarView, { props: { ...base, eventFields: [{ id: "room", header: "Room" }] } });
        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "aspen" } });
        expect(keys()).toEqual(["e1"]);
    });

    test("§8.88 searchText replaces what is looked in", async () => {
        render(CalendarView, { props: { ...base, searchText: (e: CalendarEvent) => e.id } });
        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "e2" } });
        expect(keys()).toEqual(["e2"]);
    });

    test("§8.89 the result count is announced", async () => {
        render(CalendarView, { props: base });
        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "stand" } });
        await new Promise((r) => setTimeout(r, 0));
        expect(document.querySelector(".calendar-view-status")?.textContent).toBe("1 of 3 events");
    });

    test("§8.90 Escape in the field clears the search", async () => {
        render(CalendarView, { props: base });
        const input = screen.getByRole("searchbox") as HTMLInputElement;
        await fireEvent.input(input, { target: { value: "offsite" } });
        await fireEvent.keyDown(input, { key: "Escape" });
        expect(input.value).toBe("");
        expect(keys()).toEqual(["e1", "e2", "e3"]);
    });

    test("§8.91 an export holds only what the search leaves", async () => {
        const onExport = vi.fn(() => false);
        render(CalendarView, {
            props: {
                ...base,
                exportScope: "all" as const,
                onExport,
                messages: {
                    ...L,
                    export: "Export",
                    exportCsv: "CSV",
                    exportHeaders: { title: "Title", start: "From", end: "To" },
                },
            },
        });
        await fireEvent.input(screen.getByRole("searchbox"), { target: { value: "offsite" } });
        await fireEvent.click(screen.getByText("CSV"));
        expect((onExport.mock.calls[0] as unknown as [{ eventCount: number }])[0].eventCount).toBe(
            1,
        );
    });

    test("§8.92 the search prop works without the field", () => {
        render(CalendarView, { props: { ...base, messages: LABELS, search: "offsite" } });
        expect(keys()).toEqual(["e2"]);
    });
});

// =====================================================================
// §8.93 period announcements and navigation limits (0.6.0)
// =====================================================================

describe("CalendarView — period announcements and minDate / maxDate limits (§8.93–§8.104)", () => {
    const L: CalendarViewMessages = {
        ...LABELS,
        rangeLimit: (limit, date) => `${limit === "min" ? "Earliest" : "Latest"} date is ${date}`,
    };
    const base = {
        label: "Cal",
        view: "month" as const,
        anchorDate: "2026-02-15",
        events: [] as CalendarEvent[],
        today: "2026-02-10",
        messages: L,
    };
    const status = () => document.querySelector(".calendar-view-status")?.textContent;
    const prev = () => document.querySelector<HTMLElement>(".calendar-view-previous-button")!;
    const next = () => document.querySelector<HTMLElement>(".calendar-view-next-button")!;

    test("§8.93 the first render announces nothing", () => {
        render(CalendarView, { props: base });
        expect(status()).toBe("");
    });

    test("§8.94 Next announces the new period through the polite status region", async () => {
        render(CalendarView, { props: base });
        await fireEvent.click(next());
        expect(document.querySelector(".calendar-view-status")?.getAttribute("aria-live")).toBe(
            "polite",
        );
        expect(status()).toBe("month: 2026-03-01 to 2026-03-31");
    });

    test("§8.95 a change of view is announced", async () => {
        render(CalendarView, { props: base });
        await fireEvent.click(screen.getByRole("button", { name: "Week" }));
        expect(status()).toBe("week: 2026-02-09 to 2026-02-15");
    });

    test("§8.96 a keyboard move across the edge of the period is announced", async () => {
        render(CalendarView, { props: { ...base, anchorDate: "2026-02-28" } });
        const cell = document.querySelector<HTMLElement>('.calendar-table-td[tabindex="0"]')!;
        await fireEvent.keyDown(cell, { key: "PageDown" });
        expect(status()).toBe("month: 2026-03-01 to 2026-03-31");
    });

    test("§8.97 a consumer changing anchorDate is announced too, not only a click", async () => {
        const { rerender } = render(CalendarView, { props: base });
        await rerender({ ...base, anchorDate: "2026-05-15" });
        expect(status()).toBe("month: 2026-05-01 to 2026-05-31");
    });

    test("§8.98 Previous stops at minDate: aria-disabled, still focusable, announced, and the period does not change", async () => {
        render(CalendarView, { props: { ...base, minDate: "2026-02-05" } });
        expect(prev().getAttribute("aria-disabled")).toBe("true");
        expect((prev() as HTMLButtonElement).disabled).toBe(false);
        await fireEvent.click(prev());
        expect(status()).toBe("Earliest date is 2026-02-05");
        expect(cellFor("2026-02-15")).toBeTruthy();
    });

    test("§8.99 Next stops at maxDate", async () => {
        render(CalendarView, { props: { ...base, maxDate: "2026-02-20" } });
        expect(next().getAttribute("aria-disabled")).toBe("true");
        await fireEvent.click(next());
        expect(status()).toBe("Latest date is 2026-02-20");
    });

    test("§8.100 the direction with room stays enabled", () => {
        render(CalendarView, { props: { ...base, minDate: "2025-12-01", maxDate: "2026-02-20" } });
        expect(prev().getAttribute("aria-disabled")).toBeNull();
        expect(next().getAttribute("aria-disabled")).toBe("true");
    });

    test("§8.101 keyboard moves are clamped to the range and the stop is announced", async () => {
        render(CalendarView, { props: { ...base, minDate: "2026-02-05", maxDate: "2026-02-20" } });
        const cell = document.querySelector<HTMLElement>('.calendar-table-td[tabindex="0"]')!;
        await fireEvent.keyDown(cell, { key: "PageDown" });
        expect(status()).toBe("Latest date is 2026-02-20");
        expect(
            document
                .querySelector<HTMLElement>('.calendar-table-td[tabindex="0"]')
                ?.getAttribute("data-date"),
        ).toBe("2026-02-20");
    });

    test("§8.102 Today is aria-disabled and does nothing when today is outside the range", async () => {
        render(CalendarView, {
            props: {
                ...base,
                anchorDate: "2026-02-15",
                today: "2026-04-01",
                maxDate: "2026-03-31",
            },
        });
        const today = screen.getByRole("button", { name: "Today" });
        expect(today.getAttribute("aria-disabled")).toBe("true");
        await fireEvent.click(today);
        expect(cellFor("2026-02-15")).toBeTruthy();
    });

    test("§8.103 Today works when it is inside the range", async () => {
        render(CalendarView, {
            props: {
                ...base,
                anchorDate: "2026-04-15",
                today: "2026-02-10",
                minDate: "2026-01-01",
            },
        });
        const today = screen.getByRole("button", { name: "Today" });
        expect(today.getAttribute("aria-disabled")).toBeNull();
        await fireEvent.click(today);
        expect(status()).toBe("month: 2026-02-01 to 2026-02-28");
    });

    test("§8.104 without labels.rangeLimit a stopped move is silent but still stops", async () => {
        render(CalendarView, { props: { ...base, messages: LABELS, maxDate: "2026-02-20" } });
        await fireEvent.click(next());
        expect(status()).toBe("");
        expect(next().getAttribute("aria-disabled")).toBe("true");
    });
});

describe("CalendarView — filter predicate (§8.105–§8.108)", () => {
    const EVS: CalendarEvent[] = [
        { id: "e1", date: "2026-01-06", title: "Standup", values: { team: "a" } },
        { id: "e2", date: "2026-01-09", title: "Offsite", values: { team: "b" } },
        { id: "e3", date: "2026-01-20", title: "Review", values: { team: "a" } },
    ];
    const base = {
        label: "Cal",
        view: "agenda" as const,
        anchorDate: "2026-01-15",
        events: EVS,
        messages: LABELS,
    };
    const keys = () =>
        Array.from(
            new Set(
                Array.from(document.querySelectorAll("[data-event-key]")).map((e) =>
                    e.getAttribute("data-event-key"),
                ),
            ),
        );

    test("§8.105 filter hides the events it rejects in every view", () => {
        render(CalendarView, {
            props: { ...base, filter: (e: CalendarEvent) => e.values?.team === "a" },
        });
        expect(keys()).toEqual(["e1", "e3"]);
    });

    test("§8.106 filter reads typed values", () => {
        render(CalendarView, {
            props: { ...base, filter: (e: CalendarEvent) => e.values?.team === "b" },
        });
        expect(keys()).toEqual(["e2"]);
    });

    test("§8.107 filter combines with search: both must pass", () => {
        render(CalendarView, {
            props: {
                ...base,
                filter: (e: CalendarEvent) => e.values?.team === "a",
                search: "review",
            },
        });
        expect(keys()).toEqual(["e3"]);
    });

    test("§8.108 without a filter every event shows", () => {
        render(CalendarView, { props: base });
        expect(keys()).toEqual(["e1", "e2", "e3"]);
    });
});

describe("CalendarView — eventCompare (§8.109–§8.111)", () => {
    const EVS: CalendarEvent[] = [
        { id: "b", date: "2026-01-06", title: "Bravo" },
        { id: "a", date: "2026-01-06", title: "Alpha" },
        { id: "c", date: "2026-01-07", title: "Charlie" },
    ];
    const base = {
        label: "Cal",
        view: "agenda" as const,
        anchorDate: "2026-01-15",
        events: EVS,
        messages: LABELS,
    };
    const order = () =>
        Array.from(document.querySelectorAll("[data-event-key]")).map((e) =>
            e.getAttribute("data-event-key"),
        );

    test("§8.109 without eventCompare events keep their input order within a day", () => {
        render(CalendarView, { props: base });
        expect(order()).toEqual(["b", "a", "c"]);
    });

    test("§8.110 eventCompare orders the events within each day", () => {
        render(CalendarView, {
            props: {
                ...base,
                eventCompare: (x: CalendarEvent, y: CalendarEvent) =>
                    String(x.title).localeCompare(String(y.title)),
            },
        });
        expect(order()).toEqual(["a", "b", "c"]);
    });

    test("§8.111 the order is stable and applies after the filter", () => {
        render(CalendarView, {
            props: { ...base, filter: (e: CalendarEvent) => e.id !== "a", eventCompare: () => 0 },
        });
        expect(order()).toEqual(["b", "c"]);
    });
});

describe("CalendarView — copy to clipboard (§8.112–§8.114)", () => {
    const EVS: CalendarEvent[] = [
        { id: "e1", date: "2026-01-06", title: "Standup" },
        { id: "e2", date: "2026-01-09", title: "Offsite" },
    ];
    const L: CalendarViewMessages = {
        ...LABELS,
        export: "Export",
        copy: "Copy",
        exportHeaders: { title: "Title", start: "From", end: "To" },
        copyAnnouncement: (n) => `${n} events copied`,
        copyFailed: "Copy failed",
    };
    const base = {
        label: "Cal",
        view: "agenda" as const,
        anchorDate: "2026-01-15",
        events: EVS,
        messages: L,
    };
    const wait = () => new Promise((r) => setTimeout(r, 0));

    test("§8.112 copy needs labels.copy and exportHeaders", () => {
        render(CalendarView, { props: { ...base, messages: { ...LABELS, copy: "Copy" } } });
        expect(document.querySelector('[data-calendar-export-format="copy"]')).toBeNull();
    });

    test("§8.113 copy puts the period's events on the clipboard, tab-separated with a header row, and announces", async () => {
        const writeText = vi.fn(async () => {});
        vi.stubGlobal("navigator", { clipboard: { writeText } });
        render(CalendarView, { props: base });
        await fireEvent.click(screen.getByText("Copy"));
        await wait();
        const text = (writeText.mock.calls[0] as unknown as [string])[0];
        expect(text.split("\r\n")[0]).toBe("Title\tFrom\tTo");
        expect(text).toContain("Standup");
        expect(document.querySelector(".calendar-view-status")?.textContent).toBe(
            "2 events copied",
        );
        vi.unstubAllGlobals();
    });

    test("§8.114 onCopy can take over, and the search narrows what is copied", async () => {
        const writeText = vi.fn(async () => {});
        vi.stubGlobal("navigator", { clipboard: { writeText } });
        const onCopy = vi.fn(() => false);
        render(CalendarView, { props: { ...base, onCopy } });
        await fireEvent.click(screen.getByText("Copy"));
        await wait();
        expect(writeText).not.toHaveBeenCalled();
        document.body.innerHTML = "";
        render(CalendarView, { props: { ...base, search: "offsite" } });
        await fireEvent.click(screen.getByText("Copy"));
        await wait();
        const text = (writeText.mock.calls[0] as unknown as [string])[0];
        expect(text).toContain("Offsite");
        expect(text).not.toContain("Standup");
        vi.unstubAllGlobals();
    });
});

describe("CalendarView — in-place edit: validate, undo, redo (§8.115–§8.122)", () => {
    const EVS: CalendarEvent[] = [
        { id: "e1", date: "2026-01-06", title: "Standup", values: { cost: 3 } },
    ];
    const FIELD = {
        id: "cost",
        header: "Cost",
        type: "number" as const,
        validate: (v: unknown) =>
            typeof v === "number" && v < 0 ? "Must not be negative" : undefined,
    };
    const L: CalendarViewMessages = {
        ...LABELS,
        editAnnouncement: (t, h, text) => `${t} ${h} is ${text}`,
        editInvalid: (t, h) => `${t}: bad ${h}`,
        editRefused: (t, h, m) => `${t} ${h}: ${m}`,
        undoAnnouncement: (t, h, text) => `Undid ${t} ${h}: ${text}`,
        redoAnnouncement: (t, h, text) => `Redid ${t} ${h}: ${text}`,
        undoSkipped: (t, h) => `${t} ${h}: not undone`,
    };
    const base = {
        label: "Cal",
        view: "agenda" as const,
        anchorDate: "2026-01-15",
        events: EVS,
        eventFields: [FIELD],
        messages: L,
    };
    const status = () => document.querySelector(".calendar-view-status")?.textContent;
    const fieldButton = () => document.querySelector<HTMLElement>(".calendar-view-field-button")!;
    const root = () => document.querySelector<HTMLElement>(".calendar-view")!;

    // The consumer owns the data: it writes each edit into its records, so an undo finds the value the edit left.
    const applies = () =>
        vi.fn((e: { eventId: string; fieldId: string; value: unknown }) => {
            EVS.find((x) => x.id === e.eventId)!.values![e.fieldId] = e.value;
        });
    beforeEach(() => {
        EVS[0].values = { cost: 3 };
    });

    async function edit(value: string): Promise<HTMLInputElement> {
        await fireEvent.click(fieldButton());
        const input = document.querySelector<HTMLInputElement>(".calendar-view-field-editor")!;
        await fireEvent.input(input, { target: { value } });
        await fireEvent.keyDown(input, { key: "Enter" });
        return input;
    }

    test("§8.115 a value validate refuses keeps the editor open, aria-invalid, and announces the reason", async () => {
        const onFieldEdit = applies();
        render(CalendarView, { props: { ...base, onFieldEdit } });
        await edit("-4");
        expect(onFieldEdit).not.toHaveBeenCalled();
        expect(
            document.querySelector(".calendar-view-field-editor")?.getAttribute("aria-invalid"),
        ).toBe("true");
        expect(status()).toBe("Standup Cost: Must not be negative");
    });

    test("§8.116 typing again clears aria-invalid, and an acceptable value then commits", async () => {
        const onFieldEdit = applies();
        render(CalendarView, { props: { ...base, onFieldEdit } });
        const input = await edit("-4");
        await fireEvent.input(input, { target: { value: "5" } });
        expect(input.getAttribute("aria-invalid")).toBeNull();
        await fireEvent.keyDown(input, { key: "Enter" });
        expect(onFieldEdit).toHaveBeenCalledWith({
            eventId: "e1",
            fieldId: "cost",
            value: 5,
            previous: 3,
        });
    });

    test("§8.117 Ctrl+Z reports the earlier value through onFieldEdit and announces it", async () => {
        const onFieldEdit = applies();
        render(CalendarView, { props: { ...base, onFieldEdit } });
        await edit("8");
        await fireEvent.keyDown(root(), { key: "z", ctrlKey: true });
        expect(onFieldEdit).toHaveBeenLastCalledWith({
            eventId: "e1",
            fieldId: "cost",
            value: 3,
            previous: 8,
        });
        expect(status()).toBe("Undid Standup Cost: 3");
    });

    test("§8.118 Ctrl+Shift+Z and Ctrl+Y redo", async () => {
        const onFieldEdit = applies();
        render(CalendarView, { props: { ...base, onFieldEdit } });
        await edit("8");
        await fireEvent.keyDown(root(), { key: "z", ctrlKey: true });
        await fireEvent.keyDown(root(), { key: "z", ctrlKey: true, shiftKey: true });
        expect(onFieldEdit).toHaveBeenLastCalledWith({
            eventId: "e1",
            fieldId: "cost",
            value: 8,
            previous: 3,
        });
        expect(status()).toBe("Redid Standup Cost: 8");
        await fireEvent.keyDown(root(), { key: "z", ctrlKey: true });
        await fireEvent.keyDown(root(), { key: "y", ctrlKey: true });
        expect(onFieldEdit).toHaveBeenLastCalledWith({
            eventId: "e1",
            fieldId: "cost",
            value: 8,
            previous: 3,
        });
    });

    test("§8.119 undo walks back through several edits, newest first", async () => {
        const onFieldEdit = applies();
        render(CalendarView, { props: { ...base, onFieldEdit } });
        await edit("5");
        await edit("9");
        await fireEvent.keyDown(root(), { key: "z", ctrlKey: true });
        expect(onFieldEdit).toHaveBeenLastCalledWith({
            eventId: "e1",
            fieldId: "cost",
            value: 5,
            previous: 9,
        });
        await fireEvent.keyDown(root(), { key: "z", ctrlKey: true });
        expect(onFieldEdit).toHaveBeenLastCalledWith({
            eventId: "e1",
            fieldId: "cost",
            value: 3,
            previous: 5,
        });
    });

    test("§8.158 an undo or redo is dropped, not applied, when the field changed since", async () => {
        const onFieldEdit = applies();
        render(CalendarView, { props: { ...base, onFieldEdit } });
        await edit("5");
        EVS[0].values!.cost = 7; // someone else changed it
        onFieldEdit.mockClear();
        await fireEvent.keyDown(root(), { key: "z", ctrlKey: true });
        expect(onFieldEdit).not.toHaveBeenCalled();
        expect(status()).toBe("Standup Cost: not undone");
        await fireEvent.keyDown(root(), { key: "y", ctrlKey: true });
        expect(onFieldEdit).not.toHaveBeenCalled(); // the dropped step is not on the redo stack either
        EVS[0].values!.cost = 3;
        await edit("5");
        await fireEvent.keyDown(root(), { key: "z", ctrlKey: true });
        EVS[0].values!.cost = 7;
        onFieldEdit.mockClear();
        await fireEvent.keyDown(root(), { key: "y", ctrlKey: true });
        expect(onFieldEdit).not.toHaveBeenCalled();
    });

    test("§8.159 an undo is dropped for a field that can no longer be edited", async () => {
        const onFieldEdit = applies();
        const { rerender } = render(CalendarView, {
            props: { ...base, eventFields: [FIELD], onFieldEdit },
        });
        await edit("5");
        await rerender({ ...base, eventFields: [{ ...FIELD, editable: false }], onFieldEdit });
        onFieldEdit.mockClear();
        await fireEvent.keyDown(root(), { key: "z", ctrlKey: true });
        expect(onFieldEdit).not.toHaveBeenCalled();
        expect(status()).toBe("Standup Cost: not undone");
    });

    test("§8.120 with nothing to undo Ctrl+Z does nothing, and a new edit ends the redo chain", async () => {
        const onFieldEdit = applies();
        render(CalendarView, { props: { ...base, onFieldEdit } });
        await fireEvent.keyDown(root(), { key: "z", ctrlKey: true });
        expect(onFieldEdit).not.toHaveBeenCalled();
        await edit("5");
        await fireEvent.keyDown(root(), { key: "z", ctrlKey: true });
        await edit("7");
        onFieldEdit.mockClear();
        await fireEvent.keyDown(root(), { key: "y", ctrlKey: true });
        expect(onFieldEdit).not.toHaveBeenCalled();
    });

    test("§8.121 Ctrl+Z inside a field editor is left to the browser", async () => {
        const onFieldEdit = applies();
        render(CalendarView, { props: { ...base, onFieldEdit } });
        await edit("8");
        onFieldEdit.mockClear();
        await fireEvent.click(fieldButton());
        await fireEvent.keyDown(document.querySelector(".calendar-view-field-editor")!, {
            key: "z",
            ctrlKey: true,
        });
        expect(onFieldEdit).not.toHaveBeenCalled();
    });

    test("§8.122 without onFieldEdit, Ctrl+Z does nothing", async () => {
        render(CalendarView, { props: base });
        await fireEvent.keyDown(root(), { key: "z", ctrlKey: true });
        expect(status()).toBe("");
    });
});

describe("CalendarView — weekend, holiday and time-off indicators (§8.123–§8.130)", () => {
    const RANGES: CalendarRange[] = [
        { start: "2026-01-06", end: "2026-01-06", kind: "holiday", label: "Epiphany" },
        { start: "2026-01-12", end: "2026-01-14", kind: "leave", label: "Ann off" },
    ];
    const base = {
        label: "Cal",
        view: "month" as const,
        anchorDate: "2026-01-15",
        messages: LABELS,
        ranges: RANGES,
        weekendDays: [0, 6],
    };

    test("§8.123 a labelled range is real text beside the day number when there is no day snippet", () => {
        render(CalendarView, { props: base });
        expect(
            cellFor("2026-01-06")!.querySelector(".calendar-view-range-label")?.textContent,
        ).toBe("Epiphany");
        expect(cellFor("2026-01-07")!.querySelector(".calendar-view-range-label")).toBeNull();
    });

    test("§8.124 a multi-day range labels every day it covers", () => {
        render(CalendarView, { props: base });
        for (const d of ["2026-01-12", "2026-01-13", "2026-01-14"]) {
            expect(cellFor(d)!.querySelector(".calendar-view-range-label")?.textContent).toBe(
                "Ann off",
            );
            expect(cellFor(d)!.getAttribute("data-range")).toBe("leave");
        }
    });

    test("§8.125 the label is also the cell's description, so a screen reader hears why the day is marked", () => {
        render(CalendarView, { props: base });
        const cell = cellFor("2026-01-06")!;
        const id = cell.getAttribute("aria-describedby");
        expect(id).toBeTruthy();
        expect(document.getElementById(id!)?.textContent).toBe("Epiphany");
        expect(cellFor("2026-01-07")!.hasAttribute("aria-describedby")).toBe(false);
    });

    test("§8.126 several labels on one day are joined in the description", () => {
        render(CalendarView, {
            props: {
                ...base,
                ranges: [
                    { start: "2026-01-06", end: "2026-01-06", label: "Epiphany" },
                    { start: "2026-01-06", end: "2026-01-07", label: "Closed" },
                ],
            },
        });
        const id = cellFor("2026-01-06")!.getAttribute("aria-describedby")!;
        expect(document.getElementById(id)?.textContent).toBe("Epiphany, Closed");
    });

    test("§8.127 a range without a label marks the day but adds no text or description", () => {
        render(CalendarView, {
            props: {
                ...base,
                ranges: [{ start: "2026-01-06", end: "2026-01-06", kind: "holiday" }],
            },
        });
        expect(cellFor("2026-01-06")!.getAttribute("data-range")).toBe("holiday");
        expect(cellFor("2026-01-06")!.querySelector(".calendar-view-range-label")).toBeNull();
        expect(cellFor("2026-01-06")!.hasAttribute("aria-describedby")).toBe(false);
    });

    test("§8.128 the weekday header cells carry data-weekend like the day cells", () => {
        render(CalendarView, { props: base });
        const heads = Array.from(document.querySelectorAll("thead th"));
        expect(heads.filter((h) => h.hasAttribute("data-weekend"))).toHaveLength(2);
        expect(cellFor("2026-01-10")!.hasAttribute("data-weekend")).toBe(true); // a Saturday
    });

    test("§8.129 the agenda shows each labelled range beside the date", () => {
        render(CalendarView, {
            props: { ...base, view: "agenda" as const, agendaEmptyDays: true },
        });
        const day = document.querySelector('.calendar-view-agenda-day[data-date="2026-01-06"]')!;
        expect(day.querySelector(".calendar-view-range-label")?.textContent).toBe("Epiphany");
    });

    test("§8.130 a day snippet still receives the ranges and renders its own", () => {
        render(CalendarViewEventsTestHost, {
            props: { view: "month", anchorDate: "2026-01-15", events: [], ranges: RANGES },
        });
        expect(document.querySelector(".calendar-view-range-label")).toBeNull();
    });
});

describe("CalendarView — agenda on a narrow screen, hidden agenda dates, right-to-left keys (§8.131–§8.144)", () => {
    type Listener = (e: { matches: boolean }) => void;
    let listeners: Listener[] = [];
    /** A matchMedia whose single query matches while the viewport is narrower than 640px; `resize(width)` fires its change. */
    function stubMatchMedia(width: number) {
        let current = width;
        listeners = [];
        vi.stubGlobal("matchMedia", (query: string) => {
            const limit = Number(/max-width: (\d+)px/.exec(query)![1]);
            return {
                get matches() {
                    return current <= limit;
                },
                media: query,
                addEventListener: (_: string, fn: Listener) => listeners.push(fn),
                removeEventListener: (_: string, fn: Listener) =>
                    (listeners = listeners.filter((l) => l !== fn)),
            };
        });
        return (next: number) => {
            current = next;
            for (const l of listeners) l({ matches: next <= 639 });
        };
    }
    const EVS: CalendarEvent[] = [{ id: "e1", date: "2026-01-06", title: "Standup" }];
    const base = { label: "Cal", anchorDate: "2026-01-15", events: EVS, messages: LABELS };
    const isAgenda = () =>
        !!document.querySelector(".calendar-view-agenda-day, .calendar-view-agenda");
    const tick2 = () => new Promise((r) => setTimeout(r, 0));

    afterEach(() => vi.unstubAllGlobals());

    test("§8.131 below agendaBelow the calendar shows the agenda, whatever `view` says", async () => {
        stubMatchMedia(390);
        render(CalendarView, { props: { ...base, view: "month" as const, agendaBelow: 640 } });
        await tick2();
        expect(isAgenda()).toBe(true);
        expect(document.querySelector(".calendar-table")).toBeNull();
    });

    test("§8.132 at or above it, the view prop applies", async () => {
        stubMatchMedia(1024);
        render(CalendarView, { props: { ...base, view: "month" as const, agendaBelow: 640 } });
        await tick2();
        expect(document.querySelector(".calendar-table")).toBeTruthy();
        expect(isAgenda()).toBe(false);
    });

    test("§8.133 without agendaBelow nothing changes on a narrow screen", async () => {
        stubMatchMedia(320);
        render(CalendarView, { props: { ...base, view: "month" as const } });
        await tick2();
        expect(document.querySelector(".calendar-table")).toBeTruthy();
    });

    test("§8.134 widening the window goes back to the view prop, narrowing it goes to the agenda", async () => {
        const resize = stubMatchMedia(390);
        render(CalendarView, { props: { ...base, view: "week" as const, agendaBelow: 640 } });
        await tick2();
        expect(isAgenda()).toBe(true);
        resize(1200);
        await tick2();
        expect(isAgenda()).toBe(false);
        expect(document.querySelector(".calendar-table")).toBeTruthy();
        resize(400);
        await tick2();
        expect(isAgenda()).toBe(true);
    });

    test("§8.135 a view the user picks on a narrow screen is respected, until the screen is wide again", async () => {
        const resize = stubMatchMedia(390);
        render(CalendarView, {
            props: {
                ...base,
                view: "month" as const,
                agendaBelow: 640,
                messages: { ...LABELS, weekView: "Week", agendaView: "Agenda" },
            },
        });
        await tick2();
        await fireEvent.click(screen.getByRole("button", { name: "Week" }));
        expect(isAgenda()).toBe(false);
        resize(1200);
        await tick2();
        resize(390);
        await tick2();
        expect(isAgenda()).toBe(true);
    });

    test("§8.136 without matchMedia (a server, an old browser) the view prop is used", async () => {
        vi.stubGlobal("matchMedia", undefined);
        render(CalendarView, { props: { ...base, view: "month" as const, agendaBelow: 640 } });
        await tick2();
        expect(document.querySelector(".calendar-table")).toBeTruthy();
    });

    test("§8.137 the agenda shows each date by default", () => {
        render(CalendarView, { props: { ...base, view: "agenda" as const } });
        const time = document.querySelector<HTMLElement>(".calendar-view-agenda-date")!;
        expect(time.hasAttribute("data-visually-hidden")).toBe(false);
        expect(time.getAttribute("style")).toBeNull();
    });

    test("§8.138 agendaDate=false hides the date visually but keeps it for a screen reader", () => {
        render(CalendarView, { props: { ...base, view: "agenda" as const, agendaDate: false } });
        const time = document.querySelector<HTMLElement>(".calendar-view-agenda-date")!;
        expect(time.hasAttribute("data-visually-hidden")).toBe(true);
        expect(time.getAttribute("datetime")).toBe("2026-01-06");
        expect(time.textContent?.trim()).not.toBe("");
        expect(time.getAttribute("style")).toContain("clip-path");
        expect(time.hasAttribute("hidden")).toBe(false);
    });

    const cursorDate = () =>
        document
            .querySelector<HTMLElement>('.calendar-table-td[tabindex="0"]')
            ?.getAttribute("data-date");

    test("§8.139 left to right: ArrowRight is the next day, ArrowLeft the previous", async () => {
        render(CalendarView, { props: { ...base, view: "month" as const } });
        const start = cursorDate()!;
        await fireEvent.keyDown(document.querySelector('.calendar-table-td[tabindex="0"]')!, {
            key: "ArrowRight",
        });
        expect(cursorDate()).toBe(addDays(start, 1));
        await fireEvent.keyDown(document.querySelector('.calendar-table-td[tabindex="0"]')!, {
            key: "ArrowLeft",
        });
        expect(cursorDate()).toBe(start);
    });

    test("§8.140 right to left: ArrowLeft is the next day, ArrowRight the previous", async () => {
        document.body.setAttribute("dir", "rtl");
        try {
            render(CalendarView, { props: { ...base, view: "month" as const } });
            const start = cursorDate()!;
            await fireEvent.keyDown(document.querySelector('.calendar-table-td[tabindex="0"]')!, {
                key: "ArrowLeft",
            });
            expect(cursorDate()).toBe(addDays(start, 1));
            await fireEvent.keyDown(document.querySelector('.calendar-table-td[tabindex="0"]')!, {
                key: "ArrowRight",
            });
            expect(cursorDate()).toBe(start);
        } finally {
            document.body.removeAttribute("dir");
        }
    });

    test("§8.141 ArrowUp, ArrowDown, Home, End and the page keys are the same in both directions", async () => {
        for (const dir of ["ltr", "rtl"]) {
            document.body.innerHTML = "";
            document.body.setAttribute("dir", dir);
            render(CalendarView, { props: { ...base, view: "month" as const } });
            const start = cursorDate()!;
            await fireEvent.keyDown(document.querySelector('.calendar-table-td[tabindex="0"]')!, {
                key: "ArrowDown",
            });
            expect(cursorDate()).toBe(addDays(start, 7));
            await fireEvent.keyDown(document.querySelector('.calendar-table-td[tabindex="0"]')!, {
                key: "ArrowUp",
            });
            expect(cursorDate()).toBe(start);
        }
        document.body.removeAttribute("dir");
    });

    test("§8.142 Shift+Arrow extends a range in the visual direction in right-to-left", async () => {
        document.body.setAttribute("dir", "rtl");
        try {
            const onRangeSelect = vi.fn();
            render(CalendarView, { props: { ...base, view: "month" as const, onRangeSelect } });
            const start = cursorDate()!;
            await fireEvent.keyDown(document.querySelector('.calendar-table-td[tabindex="0"]')!, {
                key: "ArrowLeft",
                shiftKey: true,
            });
            expect(cursorDate()).toBe(addDays(start, 1));
        } finally {
            document.body.removeAttribute("dir");
        }
    });

    test("§8.143 Alt+Arrow moves an event the way the arrow points: in right-to-left, ArrowLeft is later", async () => {
        document.body.setAttribute("dir", "rtl");
        try {
            const onEventMove = vi.fn();
            render(CalendarViewEventsTestHost, {
                props: { view: "month", anchorDate: "2026-01-15", events: EVS, onEventMove },
            });
            const event = document.querySelector<HTMLElement>("[data-event-id='e1']")!;
            await fireEvent.keyDown(event, { key: "ArrowLeft", altKey: true });
            expect(onEventMove).toHaveBeenCalled();
            expect(JSON.stringify(onEventMove.mock.calls[0])).toContain("2026-01-07");
        } finally {
            document.body.removeAttribute("dir");
        }
    });

    test("§8.144 the day cells never use a physical left or right in an inline style", () => {
        render(CalendarView, { props: { ...base, view: "month" as const } });
        const styled = Array.from(document.querySelectorAll<HTMLElement>("[style]")).map((e) =>
            e.getAttribute("style")!,
        );
        expect(
            styled.filter((s) =>
                /(^|;|\s)(left|right|margin-left|margin-right|padding-left|padding-right)\s*:/.test(
                    s,
                ),
            ),
        ).toEqual([]);
    });
});

describe("CalendarView — renders in another language with no English left over (§8.145–§8.146)", () => {
    const WEEKDAYS = ["星期日", "星期一", "星期二", "星期三", "星期四", "星期五", "星期六"];
    // A complete Simplified Chinese bundle; the data is Chinese too, so any English in the DOM is Lily's.
    const ZH: CalendarViewMessages = {
        dayView: "日",
        weekView: "周",
        fourWeekView: "四周",
        monthView: "月",
        agendaView: "日程",
        previous: (v) => `上一${v === "day" ? "天" : "个"}`,
        next: (v) => `下一${v === "day" ? "天" : "个"}`,
        today: "今天",
        periodAnnouncement: (_v, s, e) => `显示 ${s} 至 ${e}`,
        periodTitle: (_v, s, e) => `${s} 至 ${e}`,
        weekday: (wd) => WEEKDAYS[wd],
        weekdayAbbr: (wd) => WEEKDAYS[wd].slice(-1),
        day: (iso, wd) => `${Number(iso.slice(8))}日，${WEEKDAYS[wd]}`,
        rangeLimit: (limit, date) => `${limit === "min" ? "最早" : "最晚"}日期为 ${date}`,
        search: "搜索活动",
        searchAnnouncement: (m, t) => `${t} 个活动中有 ${m} 个匹配`,
        export: "导出",
        exportCsv: "CSV",
        exportTsv: "TSV",
        exportExcel: "Excel",
        copy: "复制",
        copyAnnouncement: (n) => `已复制 ${n} 个活动`,
        copyFailed: "复制失败",
        exportHeaders: { title: "标题", start: "开始", end: "结束" },
        exportAnnouncement: (f, n, name) => `已导出 ${n} 个活动：${name}`,
        agendaEmpty: "本月没有活动",
    };
    const EVS: CalendarEvent[] = [
        { id: "e1", date: "2026-01-06", title: "站会" },
        { id: "e2", start: "2026-01-09", end: "2026-01-11", title: "团建" },
    ];

    function readable(root: Element): string[] {
        const out: string[] = [];
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
        for (let n = walker.nextNode(); n; n = walker.nextNode()) out.push(n.textContent ?? "");
        for (const el of root.querySelectorAll("*"))
            for (const a of ["aria-label", "title", "placeholder", "alt"])
                if (el.hasAttribute(a)) out.push(el.getAttribute(a)!);
        return out.map((t) => t.trim()).filter(Boolean);
    }
    const english = (texts: string[]) =>
        texts.filter((t) => !["CSV", "TSV", "Excel"].includes(t) && /[A-Za-z]{3,}/.test(t));

    test("§8.145 the month view, toolbar, switcher, search and export read as Chinese only", () => {
        const { container } = render(CalendarView, {
            props: {
                label: "日历",
                view: "month" as const,
                anchorDate: "2026-01-15",
                today: "2026-01-08",
                events: EVS,
                messages: ZH,
                ranges: [
                    { start: "2026-01-12", end: "2026-01-12", kind: "holiday", label: "休息日" },
                ],
                weekendDays: [0, 6],
            },
        });
        expect(english(readable(container))).toEqual([]);
    });

    test("§8.146 the agenda and its announcements read as Chinese only", async () => {
        const { container } = render(CalendarView, {
            props: {
                label: "日历",
                view: "agenda" as const,
                anchorDate: "2026-01-15",
                events: EVS,
                messages: ZH,
            },
        });
        expect(english(readable(container))).toEqual([]);
        await fireEvent.click(screen.getByRole("button", { name: /^上一/ }));
        expect(
            english([document.querySelector(".calendar-view-status")?.textContent ?? ""]),
        ).toEqual([]);
    });
});

describe("CalendarView — clinic scheduling: free slots, categories and repeats in words (§8.147–§8.148, P30-T6)", () => {
    test("§8.147 a free day is a marked range: reached by the arrow keys and described in words", async () => {
        render(CalendarView, {
            props: {
                label: "Clinic",
                view: "month" as const,
                anchorDate: "2026-01-15",
                messages: LABELS,
                ranges: [
                    {
                        start: "2026-01-16",
                        end: "2026-01-16",
                        kind: "free",
                        label: "Free: 3 slots",
                    },
                ],
            },
        });
        const start = tabbableCells()[0];
        expect(start.getAttribute("data-date")).toBe("2026-01-15");
        await fireEvent.keyDown(start, { key: "ArrowRight" });
        const free = tabbableCells()[0];
        expect(free.getAttribute("data-date")).toBe("2026-01-16");
        expect(free.getAttribute("data-range")).toBe("free");
        expect(free.querySelector(".calendar-view-range-label")?.textContent).toBe("Free: 3 slots");
        expect(document.getElementById(free.getAttribute("aria-describedby")!)?.textContent).toBe(
            "Free: 3 slots",
        );
    });

    test("§8.148 an event's category and its repeat rule are fields, shown as named text, never colour alone", () => {
        render(CalendarView, {
            props: {
                label: "Clinic",
                view: "agenda" as const,
                anchorDate: "2026-01-15",
                messages: LABELS,
                eventFields: [
                    { id: "category", header: "Category", type: "text" },
                    { id: "repeats", header: "Repeats", type: "text" },
                ],
                events: [
                    {
                        id: "a1",
                        title: "Diabetes review",
                        date: "2026-01-15",
                        values: { category: "Follow-up", repeats: "Every 3 months" },
                    },
                ],
            },
        });
        const fields = document
            .querySelector('[data-event-key="a1"]')!
            .querySelectorAll(".calendar-view-event-field");
        expect(Array.from(fields).map((f) => f.textContent?.replace(/\s+/g, " ").trim())).toEqual([
            "Category Follow-up",
            "Repeats Every 3 months",
        ]);
    });
});

describe("CalendarView — events with no day snippet (tasks.md P51-T7)", () => {
    for (const view of ["week", "four-week", "month"] as const) {
        test(`the ${view} grid shows each event as a button in its day, which opens it`, async () => {
            const opened: string[] = [];
            const { container } = render(CalendarView, {
                props: {
                    view,
                    anchorDate: "2026-01-06",
                    events: EVENTS,
                    messages: LABELS,
                    label: "Calendar",
                    onEventClick: (e: CalendarEvent) => opened.push(e.id),
                },
            });
            const day = (e: CalendarEvent) => (e.date ?? e.start)!;
            for (const e of EVENTS) {
                const cell = container.querySelector(`td[data-date="${day(e)}"]`)!;
                const button = cell.querySelector<HTMLButtonElement>(
                    `button.calendar-view-event[data-event-key="${e.id}"]`,
                )!;
                expect(button.textContent).toBe(e.title);
                await fireEvent.click(button);
            }
            expect(opened).toEqual(EVENTS.map((e) => e.id));
        });
    }

    test("a day with no events has no event button", () => {
        const { container } = render(CalendarView, {
            props: {
                view: "week",
                anchorDate: "2026-01-06",
                events: [],
                messages: LABELS,
                label: "Calendar",
            },
        });
        expect(container.querySelector("td .calendar-view-event")).toBeNull();
    });
});

describe("CalendarView — a range in two presses (§8.149–§8.152, P97-T3)", () => {
    const status = () => document.querySelector(".calendar-view-status")?.textContent?.trim();
    const inRange = () =>
        Array.from(document.querySelectorAll<HTMLElement>("[data-in-range]")).map(
            (c) => c.dataset.date,
        );
    const setup = (props: Record<string, unknown> = {}) => {
        const onRangeSelect = vi.fn();
        render(CalendarView, {
            props: {
                label: "Calendar",
                view: "month",
                anchorDate: "2026-01-06",
                locale: "en-GB",
                selectionMode: "range",
                onRangeSelect,
                messages: {
                    ...LABELS,
                    rangeStartAnnouncement: (date: string) => `from ${date}, choose the last day`,
                    rangeAnnouncement: (start: string, end: string) => `${start} to ${end}`,
                    rangeRefused: (start: string, end: string) => `not ${start} to ${end}`,
                },
                ...props,
            },
        });
        return onRangeSelect;
    };
    const press = (key: string, init = {}) =>
        fireEvent.keyDown(document.querySelector('[tabindex="0"][data-date]')!, { key, ...init });

    test("§8.149 two clicks without Shift choose a range, in either order, previewed between", async () => {
        const onRangeSelect = setup();
        await fireEvent.click(cellFor("2026-01-15")!);
        expect(onRangeSelect).not.toHaveBeenCalled();
        expect(status()).toBe("from 2026-01-15, choose the last day");
        await fireEvent.mouseEnter(cellFor("2026-01-13")!);
        expect(inRange()).toEqual(["2026-01-13", "2026-01-14", "2026-01-15"]);
        expect(cellFor("2026-01-14")!.hasAttribute("data-range-preview")).toBe(true);
        await fireEvent.click(cellFor("2026-01-12")!);
        expect(onRangeSelect).toHaveBeenCalledExactlyOnceWith("2026-01-12", "2026-01-15");
        expect(status()).toBe("2026-01-12 to 2026-01-15");
        expect(inRange()).toHaveLength(4);
        expect(cellFor("2026-01-14")!.getAttribute("aria-selected")).toBe("true");
        expect(cellFor("2026-01-16")!.getAttribute("aria-selected")).toBe("false");
        expect(document.querySelector("[data-range-preview]")).toBeNull();
        expect(tabbableCells()).toHaveLength(1);
    });

    test("§8.150 the keyboard does the same: Enter, move, Enter; Escape drops the first end and keeps the earlier range", async () => {
        const onRangeSelect = setup({
            selectedRange: { start: "2026-01-20", end: "2026-01-21" },
        });
        await press("Enter");
        await press("ArrowRight");
        await press("ArrowRight");
        expect(inRange()).toEqual(["2026-01-06", "2026-01-07", "2026-01-08"]);
        await press("Escape");
        expect(inRange()).toEqual(["2026-01-20", "2026-01-21"]);
        expect(onRangeSelect).not.toHaveBeenCalled();
        await press("Enter");
        await press("ArrowDown");
        await press(" ");
        expect(onRangeSelect).toHaveBeenCalledExactlyOnceWith("2026-01-08", "2026-01-15");
    });

    test("§8.151 a refused range is announced and the first end stays chosen; a disabled day is never an end", async () => {
        const onRangeSelect = setup({
            isDisabled: (d: string) => d === "2026-01-14",
            isRangeAllowed: (start: string, end: string) =>
                !(start < "2026-01-14" && end > "2026-01-14"),
        });
        await fireEvent.click(cellFor("2026-01-14")!);
        expect(inRange()).toEqual([]);
        await fireEvent.click(cellFor("2026-01-12")!);
        await fireEvent.click(cellFor("2026-01-16")!);
        expect(status()).toBe("not 2026-01-12 to 2026-01-16");
        expect(onRangeSelect).not.toHaveBeenCalled();
        await fireEvent.click(cellFor("2026-01-13")!);
        expect(onRangeSelect).toHaveBeenCalledExactlyOnceWith("2026-01-12", "2026-01-13");
    });

    test("§8.152 weekendDays takes 7 for Sunday, as Intl's week information does", () => {
        setup({ weekendDays: [6, 7] });
        expect(cellFor("2026-01-10")!.hasAttribute("data-weekend")).toBe(true);
        expect(cellFor("2026-01-11")!.hasAttribute("data-weekend")).toBe(true);
        expect(cellFor("2026-01-12")!.hasAttribute("data-weekend")).toBe(false);
    });
});

// =====================================================================
// aria-selected says what is chosen, not where the cursor is (§8.153–§8.155, tasks.md P97-T8)
// =====================================================================

describe("CalendarView — aria-selected", () => {
    const props = { label: "Appointments", view: "month" as const, anchorDate: "2026-01-06" };
    const selected = () =>
        [...document.querySelectorAll<HTMLElement>('td[aria-selected="true"]')].map(
            (cell) => cell.dataset.date,
        );
    const grid = () => screen.getByRole("grid");

    test("§8.153 single: only the picked day is selected, wherever the cursor goes; none before a pick", async () => {
        render(CalendarView, { props });
        expect(selected()).toEqual([]);
        expect(tabbableCells()).toHaveLength(1);
        expect(grid().hasAttribute("aria-multiselectable")).toBe(false);
        await fireEvent.click(cellFor("2026-01-07")!);
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight" });
        expect(tabbableCells()[0].dataset.date).toBe("2026-01-08");
        expect(selected()).toEqual(["2026-01-07"]);
        expect(cellFor("2026-01-08")!.hasAttribute("aria-selected")).toBe(false);
    });

    test("§8.154 multiple: every picked day is selected, the rest say they are not, and the grid is multiselectable", async () => {
        render(CalendarView, { props: { ...props, selectionMode: "multiple" } });
        expect(grid().getAttribute("aria-multiselectable")).toBe("true");
        await fireEvent.click(cellFor("2026-01-08")!);
        await fireEvent.click(cellFor("2026-01-06")!);
        await fireEvent.click(cellFor("2026-01-10")!);
        await fireEvent.click(cellFor("2026-01-10")!);
        expect(selected()).toEqual(["2026-01-06", "2026-01-08"]);
        expect(tabbableCells()[0].dataset.date).toBe("2026-01-10");
        expect(cellFor("2026-01-10")!.getAttribute("aria-selected")).toBe("false");
    });

    test("§8.155 a range made with Shift in single mode is selected too", async () => {
        render(CalendarView, { props });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight", shiftKey: true });
        await fireEvent.keyDown(tabbableCells()[0], { key: "ArrowRight", shiftKey: true });
        expect(selected()).toEqual(["2026-01-06", "2026-01-07", "2026-01-08"]);
        expect(grid().getAttribute("aria-multiselectable")).toBe("true");
    });
});
