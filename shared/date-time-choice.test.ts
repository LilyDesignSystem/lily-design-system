// What the date and time picker offers to choose, once for the eight catalogs that carry the module (tasks.md P107-T10).
import { describe, expect, test } from "vitest";
import {
    clampDay,
    gridKeyDay,
    hourChoices,
    minuteChoices,
    monthChoices,
    nearestSelectable,
    sameDayIn,
    sameMonthIn,
    weekNumberOf,
    yearChoices,
} from "./date-time-choice";
import { calendarMonthStart, calendarYearMonths, calendarYearStart } from "./calendar-system";

const never = () => false;

describe("which day", () => {
    test("a day past a limit becomes the limit, and a limit that is not a date is no limit", () => {
        expect(clampDay("2026-03-15", "2026-03-20", "2026-04-20")).toBe("2026-03-20");
        expect(clampDay("2026-05-15", "2026-03-20", "2026-04-20")).toBe("2026-04-20");
        expect(clampDay("2026-04-01", "2026-03-20", "2026-04-20")).toBe("2026-04-01");
        expect(clampDay("2026-04-01")).toBe("2026-04-01");
        expect(clampDay("2026-04-01", "soon")).toBe("2026-04-01");
    });

    test("the nearest selectable day is looked for both ways, later first, and there may be none", () => {
        expect(nearestSelectable("2026-03-15", never)).toBe("2026-03-15");
        expect(nearestSelectable("2026-03-15", never, "2026-03-20")).toBe("2026-03-20");
        const blocked = ["2026-03-14", "2026-03-15"];
        expect(nearestSelectable("2026-03-15", (day) => blocked.includes(day))).toBe("2026-03-16");
        expect(nearestSelectable("2026-03-15", (day) => day >= "2026-03-15")).toBe("2026-03-14");
        expect(nearestSelectable("2026-03-15", () => true)).toBe("");
    });

    test.each([
        ["ArrowLeft", 1, "2026-03-17"],
        ["ArrowRight", 1, "2026-03-19"],
        ["ArrowUp", 1, "2026-03-11"],
        ["ArrowDown", 1, "2026-03-25"],
        ["Home", 1, "2026-03-16"],
        ["End", 1, "2026-03-22"],
        ["Home", 0, "2026-03-15"],
        ["End", 6, "2026-03-20"],
        ["PageUp", 1, null],
        ["a", 1, null],
    ] as const)(
        "%s from Wednesday 18 March, in a week from day %i, goes to %s",
        (key, weekStart, day) => {
            expect(gridKeyDay(key, "2026-03-18", weekStart)).toBe(day);
        },
    );

    test("a row's week is its Thursday's, whichever day it starts on", () => {
        const from = (day: number) =>
            Array.from({ length: 7 }, (_, i) => `2026-01-${String(day + i).padStart(2, "0")}`);
        expect(weekNumberOf(from(5))).toBe(2);
        expect(weekNumberOf(from(4))).toBe(2);
        expect(weekNumberOf(["2026-01-05"])).toBe(2);
    });

    test("another month keeps the day's number, or its last day", () => {
        expect(sameDayIn("2026-02-01", "2026-01-15")).toBe("2026-02-15");
        expect(sameDayIn("2026-02-01", "2026-01-31")).toBe("2026-02-28");
        expect(sameDayIn("2026-02-01", "")).toBe("2026-02-01");
    });
});

describe("which month and year", () => {
    test("the months are named by the locale, and one wholly outside the limits is disabled", () => {
        const months = monthChoices("2026-01-01", "fr-FR", "gregory", "2026-02-28", "2026-11-01");
        expect(months.map((month) => month.label).slice(0, 2)).toEqual(["janvier", "février"]);
        const open = months.filter((month) => !month.disabled).map((month) => month.value);
        expect([open[0], open[open.length - 1], open.length]).toEqual([
            "2026-02-01",
            "2026-11-01",
            10,
        ]);
        expect(monthChoices("2026-01-01", "en-GB").some((month) => month.disabled)).toBe(false);
    });

    test("the years go a hundred each way, or to the limits however far they are", () => {
        const all = yearChoices("2026-01-01", "en-GB");
        expect([all[0].label, all[all.length - 1].label]).toEqual(["1926", "2126"]);
        const some = yearChoices("2026-01-01", "en-GB", "gregory", "2024-06-01", "2027-06-01");
        expect(some.map((year) => year.label)).toEqual(["2024", "2025", "2026", "2027"]);
        expect(yearChoices("2026-01-01", "en-GB", "gregory", "1800-01-01")[0].value).toBe(
            "1800-01-01",
        );
    });

    test("another year shows the month of the same name, or the one in its place", () => {
        expect(sameMonthIn("2027-01-01", "2026-03-01", "en-GB")).toBe("2027-03-01");
        // 5784 was a Hebrew leap year, with a month (Adar I) that 5785 does not have.
        const leap = calendarYearMonths(calendarYearStart("2024-01-15", "hebrew"), "hebrew");
        const next = calendarYearMonths(calendarYearStart("2025-01-15", "hebrew"), "hebrew");
        expect([leap.length, next.length]).toEqual([13, 12]);
        const nisan = calendarMonthStart("2024-04-15", "hebrew");
        expect(sameMonthIn(next[0], nisan, "en-GB", "hebrew")).toBe(
            calendarMonthStart("2025-04-05", "hebrew"),
        );
        const adarOne = calendarMonthStart("2024-02-15", "hebrew");
        expect(sameMonthIn(next[0], adarOne, "en-GB", "hebrew")).toBe(next[leap.indexOf(adarOne)]);
    });
});

test("the hours follow the clock, and on a 12-hour one the half of the day chosen", () => {
    expect(hourChoices(false, 15)).toHaveLength(24);
    expect(hourChoices(false, 15)[9].label).toBe("09");
    const morning = hourChoices(true, 3);
    expect([morning[0], morning[11]]).toEqual([
        { value: 0, label: "12" },
        { value: 11, label: "11" },
    ]);
    expect(hourChoices(true, 15)[0]).toEqual({ value: 12, label: "12" });
});

test("the minutes are a step apart, and a step under one is one", () => {
    expect(minuteChoices(15)).toEqual([0, 15, 30, 45]);
    expect(minuteChoices(0)).toHaveLength(60);
});
