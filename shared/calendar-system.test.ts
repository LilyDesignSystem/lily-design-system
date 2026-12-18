import { describe, expect, test } from "vitest";

import {
    calendarAddMonths,
    calendarAddYears,
    calendarDay,
    calendarLocale,
    calendarMonthLength,
    calendarMonthMatrix,
    calendarMonthStart,
    calendarYearMonths,
    calendarYearStart,
} from "./calendar-system";

// Fixed points: Nowruz 1404 was 2025-03-21; 1 Ramadan 1447 is 2026-02-18 in the Umm al-Qura calendar;
// Buddhist months are the Gregorian months with another year number.
describe("calendar-system", () => {
    test("Persian: 1 Farvardin 1404", () => {
        expect(calendarDay("2025-03-21", "persian")).toBe(1);
        expect(calendarMonthStart("2025-04-02", "persian")).toBe("2025-03-21");
        expect(calendarMonthLength("2025-03-21", "persian")).toBe(31);
    });

    test("Persian: the last month of a common year has 29 days, of a leap year 30", () => {
        expect(calendarMonthLength(calendarMonthStart("2025-03-20", "persian"), "persian")).toBe(
            30,
        ); // 1403 is leap
        expect(calendarMonthLength(calendarMonthStart("2026-03-20", "persian"), "persian")).toBe(
            29,
        ); // 1404 is not
    });

    test("Islamic Umm al-Qura: 1 Ramadan 1447", () => {
        expect(calendarDay("2026-02-18", "islamic-umalqura")).toBe(1);
        expect([29, 30]).toContain(calendarMonthLength("2026-02-18", "islamic-umalqura"));
    });

    test("Buddhist months match Gregorian months", () => {
        expect(calendarMonthStart("2026-02-14", "buddhist")).toBe("2026-02-01");
        expect(calendarMonthLength("2026-02-01", "buddhist")).toBe(28);
        expect(calendarMonthLength("2024-02-01", "buddhist")).toBe(29);
    });

    test("Gregorian is the default", () => {
        expect(calendarMonthStart("2026-11-03")).toBe("2026-11-01");
        expect(calendarMonthLength("2026-11-01")).toBe(30);
        expect(calendarAddMonths("2026-11-01", 2)).toBe("2027-01-01");
    });

    test("paging forward and back returns to the same month, across a year end", () => {
        for (const calendar of [
            "persian",
            "islamic-umalqura",
            "hebrew",
            "buddhist",
            "chinese",
            "ethiopic",
        ]) {
            const start = calendarMonthStart("2026-03-01", calendar);
            expect(calendarAddMonths(calendarAddMonths(start, 14, calendar), -14, calendar)).toBe(
                start,
            );
        }
    });

    test("the grid has six rows of seven, starts on the first weekday and holds the whole month", () => {
        const rows = calendarMonthMatrix("2025-03-21", 6, "persian");
        expect(rows.length).toBe(6);
        expect(rows.every((row) => row.length === 7)).toBe(true);
        expect(new Date(`${rows[0][0]}T00:00:00Z`).getUTCDay()).toBe(6);
        expect(rows.flat()).toContain("2025-03-21");
        expect(rows.flat()).toContain("2025-04-20");
    });

    test("calendarLocale sets the calendar and leaves a missing locale alone", () => {
        expect(calendarLocale("fa-IR", "persian")).toBe("fa-IR-u-ca-persian");
        expect(calendarLocale(undefined, "persian")).toBeUndefined();
    });
});

describe("calendarLocale with an invalid tag (coverage)", () => {
    test("returns the locale as given when it cannot be parsed, rather than throwing", async () => {
        const { calendarLocale } = await import("./calendar-system");
        expect(calendarLocale("not a locale!!", "buddhist")).toBe("not a locale!!");
        expect(calendarLocale(undefined)).toBeUndefined();
    });
});

describe("years (tasks.md P97-T6)", () => {
    test("a Gregorian year is January to December, forwards and backwards", () => {
        expect(calendarYearStart("2026-03-01")).toBe("2026-01-01");
        expect(calendarYearMonths("2026-01-01")).toHaveLength(12);
        expect(calendarYearMonths("2026-01-01")[11]).toBe("2026-12-01");
        expect(calendarAddYears("2026-01-01", 3)).toBe("2029-01-01");
        expect(calendarAddYears("2026-01-01", -26)).toBe("2000-01-01");
        expect(calendarAddYears("2026-01-01", 0)).toBe("2026-01-01");
    });

    test("a Persian year starts at Nowruz", () => {
        expect(calendarYearStart("2026-02-20", "persian")).toBe("2025-03-21");
        expect(calendarAddYears("2025-03-21", 1, "persian")).toBe("2026-03-21");
        expect(calendarAddYears("2025-03-21", -1, "persian")).toBe("2024-03-20");
    });

    test("a Hebrew leap year has thirteen months", () => {
        // 5784 (from 2023-09-16) is a leap year; 5785 (from 2024-10-03) is not.
        expect(calendarYearMonths("2023-09-16", "hebrew")).toHaveLength(13);
        expect(calendarAddYears("2023-09-16", 1, "hebrew")).toBe("2024-10-03");
        expect(calendarYearMonths("2024-10-03", "hebrew")).toHaveLength(12);
    });

    test("a Japanese year is cut where the era changes, and no year is skipped", () => {
        // Heisei 31 is January to April 2019, Reiwa 1 May to December.
        expect(calendarYearMonths("2019-01-01", "japanese")).toHaveLength(4);
        expect(calendarAddYears("2019-01-01", 1, "japanese")).toBe("2019-05-01");
        expect(calendarYearMonths("2019-05-01", "japanese")).toHaveLength(8);
        expect(calendarAddYears("2019-05-01", 1, "japanese")).toBe("2020-01-01");
        expect(calendarAddYears("2020-01-01", -2, "japanese")).toBe("2019-01-01");
    });

    test.each([
        "gregory",
        "persian",
        "islamic-umalqura",
        "hebrew",
        "ethiopic",
        "chinese",
        "buddhist",
    ])("years and their months run on without a gap or an overlap: %s", (calendar) => {
        let year = calendarYearStart(calendarMonthStart("2020-06-15", calendar), calendar);
        for (let i = 0; i < 8; i++) {
            const months = calendarYearMonths(year, calendar);
            const next = calendarAddMonths(months[months.length - 1], 1, calendar);
            expect(calendarAddYears(year, 1, calendar)).toBe(next);
            expect(calendarAddYears(next, -1, calendar)).toBe(year);
            year = next;
        }
    });
});
