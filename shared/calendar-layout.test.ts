import { describe, expect, test, vi } from "vitest";
import {
    agendaDates,
    eventSpan,
    eventsForExport,
    layoutEvents,
    placeEvents,
    rangesByDay,
} from "./calendar-layout";

// The picker is injected. These tests only step within January.
const dates = {
    parseIsoDate: (day: string) => /^\d{4}-\d{2}-\d{2}$/.test(day),
    addDays: (day: string, n: number) =>
        day.slice(0, 8) + String(Number(day.slice(8)) + n).padStart(2, "0"),
};
const first = "2026-01-01";
const middle = "2026-01-02";
const last = "2026-01-03";
const period = { start: first, end: last };
const span = { start: "1990-01-01", end: "2099-12-31" };
const single = { date: middle };

describe("calendar event layout", () => {
    test("grid padding is included only in the grid, and an empty grid indexes nothing", () => {
        const month = { start: middle, end: middle };
        const grid = layoutEvents([span], dates, month, [first, middle, last], true);
        expect([...grid.eventMap.keys()]).toEqual([first, middle, last]);
        expect(grid.agendaDays).toEqual([]);
        const agenda = layoutEvents([span], dates, month, null, false);
        expect(agenda.agendaDays).toEqual([middle]);
        expect([...agenda.eventMap.keys()]).toEqual([middle]);
        expect(layoutEvents([span], dates, month, [], false).eventMap.size).toBe(0);
    });

    test("a lenient picker cannot introduce non-ISO map keys", () => {
        const lenient = { ...dates, parseIsoDate: () => true };
        expect(eventSpan({ date: " 2026-01-02" }, lenient)).toBeNull();
        expect(eventSpan({ start: first, end: "2026-01-03 " }, lenient)).toBeNull();
    });

    test("clips before stepping and preserves event order and identity", () => {
        const addDays = vi.fn(dates.addDays);
        const map = placeEvents(
            [single, span, { date: "2027-01-01" }, { date: "2025-12-31" }],
            { ...dates, addDays },
            period,
        );
        expect(addDays.mock.calls).toEqual([
            [first, 1],
            [middle, 1],
        ]);
        expect(map.size).toBe(3);
        expect(map.get(first)).toEqual([span]);
        expect(map.get(middle)).toEqual([single, span]);
        expect(map.get(last)?.[0]).toBe(span);
    });

    test("the standalone lookup includes both endpoints and prefers a single date", () => {
        expect([...placeEvents([period], dates).keys()]).toEqual([first, middle, last]);
        expect(eventSpan({ ...period, ...single }, dates)).toEqual({ start: middle, end: middle });
        const addDays = vi.fn(dates.addDays);
        expect(placeEvents([{ date: "9999-12-31" }], { ...dates, addDays }).size).toBe(1);
        expect(addDays).not.toHaveBeenCalled();
    });

    test("skips invalid, incomplete and reversed dates, and stops if the picker stalls", () => {
        const invalid = [
            {},
            { start: first },
            { start: "!", end: last },
            { start: first, end: "bad" },
            { start: last, end: first },
        ];
        expect(placeEvents(invalid, dates).size).toBe(0);
        expect([...placeEvents([period], { ...dates, addDays: (day) => day }).keys()]).toEqual([
            first,
        ]);
    });

    test("agenda dates are chronological, with empty days only on request", () => {
        const events = placeEvents([{ date: last }, { date: first }], dates);
        expect(agendaDates(period, dates, events, false)).toEqual([first, last]);
        expect(agendaDates(period, dates, events, true)).toEqual([first, middle, last]);
        expect(agendaDates({ start: "", end: last }, dates, events, true)).toEqual([]);
        expect(agendaDates({ start: first, end: "bad" }, dates, events, true)).toEqual([]);
    });

    test("marked ranges keep overlaps in input order on shown days only", () => {
        const marked = { start: middle, end: middle };
        const map = rangesByDay([first, middle], [marked, period]);
        expect(map.get(middle)).toEqual([marked, period]);
        expect(map.has(last)).toBe(false);
        expect(rangesByDay([first], []).size).toBe(0);
        expect(rangesByDay([last], [marked]).size).toBe(0);
    });

    test("exports use original spans once and keep events touching either boundary", () => {
        const before = { date: "2025-12-31" };
        const after = { date: "2027-01-01" };
        const events = [single, after, {}, { date: last }, span, before, { date: first }];
        const rows = eventsForExport(events, dates, period);
        expect(rows.map((row) => row.event)).toEqual([
            span,
            { date: first },
            single,
            { date: last },
        ]);
        expect(rows[0].span).toEqual(span);
        expect(eventsForExport(events, dates)).toHaveLength(6);
        expect(events[0]).toBe(single);
    });
});
