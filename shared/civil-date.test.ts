// The date and time picker's dates and typed text, once for the eight catalogs that carry the module (tasks.md P107-T10).
// The § numbers are the acceptance tests of spec/date-time-picker/index.md. Each package's own tests cover the picker around it.
import { afterEach, describe, expect, test, vi } from "vitest";
import {
    addDays,
    addMonths,
    daysInMonth,
    firstDayOfWeekFor,
    formatIsoDate,
    formatIsoTime,
    fromEpochDay,
    gregorian,
    isoWeek,
    joinValue,
    monthMatrix,
    monthNames,
    normalizeDigits,
    numericFieldOrder,
    pad,
    parseDateInput,
    parseDateTimeInput,
    parseDisplayDate,
    parseIsoDate,
    parseIsoTime,
    parseTimeInput,
    parseTyped,
    splitValue,
    timeNow,
    toEpochDay,
    todayIso,
    weekdayOf,
    withinRange,
} from "./civil-date";

afterEach(() => vi.restoreAllMocks());

describe("civil dates and times", () => {
    test.each([
        ["٢٠٢٦-٠٣-١٥", "٠٩:٣٠"],
        ["2026-０３-15", "09:３０"],
    ])(
        "§7.91–§7.92 normalize typed digits but keep stored ISO values strict (%s)",
        (date, time) => {
            expect(parseIsoDate(date)).toBeNull();
            expect(parseIsoTime(time)).toBeNull();
            expect(parseDateInput(date, "en-GB")).toBe("2026-03-15");
            expect(parseTimeInput(time)).toBe("09:30");
        },
    );

    test("§7.1 parseIsoDate rejects impossible dates and accepts real ones", () => {
        expect(parseIsoDate("2026-02-31")).toBeNull();
        expect(parseIsoDate("2026-13-01")).toBeNull();
        expect(parseIsoDate("2026-00-10")).toBeNull();
        expect(parseIsoDate("nonsense")).toBeNull();
        expect(parseIsoDate("2026-02-28")).toEqual({
            year: 2026,
            month: 2,
            day: 28,
        });
    });

    test("§7.1 daysInMonth handles leap years", () => {
        expect(daysInMonth(2024, 2)).toBe(29);
        expect(daysInMonth(2026, 2)).toBe(28);
        // 2100 is divisible by 100 but not 400, so it is not a leap year.
        expect(daysInMonth(2100, 2)).toBe(28);
        expect(daysInMonth(2000, 2)).toBe(29);
    });

    test("§7.2 addDays crosses month and year boundaries both ways", () => {
        expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
        expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
        expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
        expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
        expect(addDays("2024-02-28", 1)).toBe("2024-02-29");
    });

    test("§7.2 addMonths clamps the day rather than rolling over", () => {
        expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
        expect(addMonths("2024-01-31", 1)).toBe("2024-02-29");
        expect(addMonths("2026-03-31", -1)).toBe("2026-02-28");
        expect(addMonths("2026-01-15", 1)).toBe("2026-02-15");
    });

    test("§7.2 addMonths with a negative delta crosses the year boundary", () => {
        expect(addMonths("2026-01-15", -1)).toBe("2025-12-15");
        expect(addMonths("2026-01-15", -13)).toBe("2024-12-15");
        expect(addMonths("2026-06-15", 12)).toBe("2027-06-15");
    });

    test("§7.3 weekdayOf returns 0 for Sunday", () => {
        expect(weekdayOf("2026-03-15")).toBe(0); // Sunday
        expect(weekdayOf("2026-03-16")).toBe(1); // Monday
        expect(weekdayOf("2026-03-21")).toBe(6); // Saturday
    });

    test("§7.3 isoWeek matches ISO-8601 on the hard cases", () => {
        // 2026-01-01 is a Thursday, so it is in week 1.
        expect(isoWeek("2026-01-01")).toBe(1);
        // 2021-01-03 is a Sunday belonging to week 53 of 2020.
        expect(isoWeek("2021-01-03")).toBe(53);
        // 2024-12-30 is a Monday belonging to week 1 of 2025.
        expect(isoWeek("2024-12-30")).toBe(1);
    });

    test("§7.4 toEpochDay and fromEpochDay round-trip", () => {
        const date = { year: 2026, month: 3, day: 15 };
        expect(fromEpochDay(toEpochDay(date))).toEqual(date);
        expect(toEpochDay({ year: 1970, month: 1, day: 1 })).toBe(0);
    });

    test("§7.5 splitValue and joinValue round-trip per mode", () => {
        expect(splitValue("2026-03-15", "date")).toEqual({
            date: "2026-03-15",
            time: "",
        });
        expect(splitValue("09:30", "time")).toEqual({ date: "", time: "09:30" });
        expect(splitValue("2026-03-15T09:30", "datetime")).toEqual({
            date: "2026-03-15",
            time: "09:30",
        });
        expect(joinValue("2026-03-15", "09:30", "datetime")).toBe("2026-03-15T09:30");
    });

    test("§7.5 joinValue refuses a half datetime", () => {
        expect(joinValue("2026-03-15", "", "datetime")).toBe("");
        expect(joinValue("", "09:30", "datetime")).toBe("");
    });

    test("§7.6 monthMatrix is always 6 x 7 and starts on firstDayOfWeek", () => {
        const mondayFirst = monthMatrix(2026, 3, 1);
        expect(mondayFirst).toHaveLength(6);
        expect(mondayFirst.every((week) => week.length === 7)).toBe(true);
        expect(weekdayOf(mondayFirst[0][0])).toBe(1);

        const sundayFirst = monthMatrix(2026, 3, 0);
        expect(weekdayOf(sundayFirst[0][0])).toBe(0);
        // February 2026 starts on a Sunday and has 28 days — the month that
        // most tempts a variable-height grid into 4 rows.
        expect(monthMatrix(2026, 2, 0)).toHaveLength(6);
    });

    test("§7.7 firstDayOfWeekFor follows the locale, defaulting to Monday", () => {
        expect(firstDayOfWeekFor("en-GB")).toBe(1);
        expect(firstDayOfWeekFor("en-US")).toBe(0);
        expect(firstDayOfWeekFor("cy-GB")).toBe(1);
        // An unknown region falls through the table to the Monday default.
        expect(firstDayOfWeekFor("xx-ZZ")).toBe(1);
        expect(firstDayOfWeekFor(undefined)).toBe(1);
    });

    test("§7.8 parseDateInput reads ISO, locale numerics, and written months", () => {
        expect(parseDateInput("2026-03-15", "en-GB")).toBe("2026-03-15");
        // The same digits mean different days in the two locales, and that
        // is the entire point of deriving the order from Intl.
        expect(parseDateInput("03/04/2026", "en-GB")).toBe("2026-04-03");
        expect(parseDateInput("03/04/2026", "en-US")).toBe("2026-03-04");
        // DHCW's own output format has to round-trip.
        expect(parseDateInput("27-Jun-2025", "en-GB")).toBe("2025-06-27");
        expect(parseDateInput("27 June 2025", "en-GB")).toBe("2025-06-27");
        expect(parseDateInput("Sept 5 2025", "en-US")).toBe("2025-09-05");
    });

    test("§7.8 parseDateInput returns null for junk and impossible dates", () => {
        expect(parseDateInput("", "en-GB")).toBeNull();
        expect(parseDateInput("not a date", "en-GB")).toBeNull();
        expect(parseDateInput("31/02/2026", "en-GB")).toBeNull();
        expect(parseDateInput("15/13/2026", "en-GB")).toBeNull();
        expect(parseDateInput("2026", "en-GB")).toBeNull();
    });

    test("§7.9 parseTimeInput reads the common forms and rejects bad ones", () => {
        expect(parseTimeInput("9:30")).toBe("09:30");
        expect(parseTimeInput("09:30")).toBe("09:30");
        expect(parseTimeInput("0930")).toBe("09:30");
        expect(parseTimeInput("9.30")).toBe("09:30");
        expect(parseTimeInput("1:30pm")).toBe("13:30");
        expect(parseTimeInput("12:15am")).toBe("00:15");
        expect(parseTimeInput("25:00")).toBeNull();
        expect(parseTimeInput("09:75")).toBeNull();
        expect(parseTimeInput("half nine")).toBeNull();
    });
});

describe("values that are not dates", () => {
    test("arithmetic returns them unchanged, and a weekday or week is 0", () => {
        expect(addDays("", 1)).toBe("");
        expect(addMonths("soon", 1)).toBe("soon");
        expect(weekdayOf("")).toBe(0);
        expect(isoWeek("2026-02-30")).toBe(0);
        for (const none of [undefined, null, ""]) {
            expect(parseIsoDate(none)).toBeNull();
            expect(parseIsoTime(none)).toBeNull();
        }
        expect(parseIsoTime("24:00")).toBeNull();
        expect(parseIsoTime("09:60")).toBeNull();
    });

    test("splitValue leaves out a half that does not parse or is not asked for", () => {
        const empty = { date: "", time: "" };
        expect(splitValue("", "datetime")).toEqual(empty);
        expect(splitValue("9:30", "time")).toEqual(empty);
        expect(splitValue("2026-02-30", "date")).toEqual(empty);
        expect(splitValue("2026-03-15T25:00", "datetime")).toEqual({
            date: "2026-03-15",
            time: "",
        });
        expect(splitValue("2026-03-15T09:30", "date")).toEqual({ date: "2026-03-15", time: "" });
        expect(joinValue("2026-03-15", "09:30", "date")).toBe("2026-03-15");
        expect(joinValue("2026-03-15", "09:30", "time")).toBe("09:30");
    });
});

test("formatting pads, and a range includes its ends", () => {
    expect(pad(7)).toBe("07");
    expect(formatIsoDate({ year: 99, month: 1, day: 2 })).toBe("0099-01-02");
    expect(formatIsoTime({ hour: 9, minute: 5 })).toBe("09:05");
    expect(withinRange("2026-03-15")).toBe(true);
    expect(withinRange("2026-03-15", "2026-03-15", "2026-03-15")).toBe(true);
    expect(withinRange("2026-03-14", "2026-03-15")).toBe(false);
    expect(withinRange("2026-03-16", "", "2026-03-15")).toBe(false);
});

describe("the first day of the week", () => {
    test("reads a runtime that has the older weekInfo property, where 7 is Sunday", () => {
        vi.spyOn(Intl, "Locale").mockImplementation(function () {
            return { weekInfo: { firstDay: 7 } } as unknown as Intl.Locale;
        });
        expect(firstDayOfWeekFor("en-GB")).toBe(0);
    });

    test("falls back to the region table when the runtime has neither, or the tag is malformed", () => {
        vi.spyOn(Intl, "Locale").mockImplementation(function () {
            return {} as Intl.Locale;
        });
        expect(firstDayOfWeekFor("pt_br")).toBe(0);
        expect(firstDayOfWeekFor("ar-EG")).toBe(6);
        expect(firstDayOfWeekFor("zh-Hant")).toBe(1);
        vi.restoreAllMocks();
        expect(firstDayOfWeekFor("en_US")).toBe(0);
    });
});

describe("a locale's own words and order", () => {
    test("month names are Gregorian whatever calendar the locale prefers, and empty for a malformed tag", () => {
        expect(gregorian("fa-IR")).toBe("fa-IR-u-ca-gregory");
        expect(gregorian(undefined)).toBeUndefined();
        expect(gregorian("not a tag")).toBe("not a tag");
        expect(monthNames("ja-JP-u-ca-japanese").long[2]).toBe("3月");
        expect(monthNames("not a tag")).toEqual({ long: [], short: [] });
        expect(parseDateInput("5 June 2026", "not a tag")).toBeNull();
    });

    test("the order of a numeric date is the locale's, or day, month, year for a malformed tag", () => {
        expect(numericFieldOrder("en-US")).toEqual(["month", "day", "year"]);
        expect(numericFieldOrder("ja-JP")).toEqual(["year", "month", "day"]);
        expect(numericFieldOrder("not a tag")).toEqual(["day", "month", "year"]);
        vi.spyOn(Intl.DateTimeFormat.prototype, "formatToParts").mockReturnValue([
            { type: "literal", value: "?" },
        ]);
        expect(numericFieldOrder("en-US")).toEqual(["day", "month", "year"]);
        expect(parseDisplayDate("Dec 07, 2026", "en-US")).toBeNull();
    });

    test.each([
        ["Dec 07, 2026", "en-US"],
        ["2026年12月07日", "ja-JP"],
        ["07 de dez. de 2026", "pt-BR"],
        ["07 дек. 2026 г.", "ru-RU"],
        ["٠٧ ديسمبر ٢٠٢٦", "ar-EG"],
    ])("the display text %s reads back in %s", (text, locale) => {
        expect(parseDateInput(text, locale)).toBe("2026-12-07");
    });

    test.each([
        ["", "en-US"],
        ["Dec 07", "en-US"],
        ["Dec x, 2026", "en-US"],
        ["Dec 007, 2026", "en-US"],
        ["Dec 07, 20266", "en-US"],
        ["Dec 32, 2026", "en-US"],
        ["2026年012月07日", "ja-JP"],
        ["2026年13月07日", "ja-JP"],
        ["Dec 07, 2026", "not a tag"],
    ])("%s in %s is not a display date", (text, locale) => {
        expect(parseDisplayDate(text, locale)).toBeNull();
    });

    test("a two-digit year pivots at 70, and a longer one is as written", () => {
        expect(parseDisplayDate("Dec 07, 69", "en-US")).toBe("2069-12-07");
        expect(parseDisplayDate("Dec 07, 70", "en-US")).toBe("1970-12-07");
        expect(parseDateInput("07/12/69", "en-GB")).toBe("2069-12-07");
        expect(parseDateInput("07/12/70", "en-GB")).toBe("1970-12-07");
        expect(parseDateInput("07/12/0099", "en-GB")).toBe("0099-12-07");
        // With a written month, the larger number is the year.
        expect(parseDateInput("26 Jun 5", "en-GB")).toBe("2026-06-05");
        expect(parseDateInput("5 Jun 26", "en-GB")).toBe("2026-06-05");
        expect(parseDateInput("2026 Jun 5", "en-GB")).toBe("2026-06-05");
    });

    test.each([
        "007 Jun 2026",
        "1e1 Jun 2026",
        "007/12/2026",
        "07/012/2026",
        "07/12/20266",
        "07/1x/2026",
        "0 Jun 2026",
        "Ma 5 2026",
    ])("%s is refused, not guessed at", (text) => {
        expect(parseDateInput(text, "en-GB")).toBeNull();
    });
});

describe("typed times", () => {
    test("the locale's own day-period words count, before or after the time", () => {
        expect(parseTimeInput("9:30 ص", "ar-EG")).toBe("09:30");
        expect(parseTimeInput("9:30 م", "ar-EG")).toBe("21:30");
        expect(parseTimeInput("午前9:30", "ja-JP")).toBe("09:30");
        expect(parseTimeInput("午後 9:30", "ja-JP")).toBe("21:30");
        expect(parseTimeInput("9:30 a.m.", "ja-JP")).toBe("09:30");
        expect(parseTimeInput("9:30 pm", "not a tag")).toBe("21:30");
    });

    test("a locale whose format has no day period keeps a and p", () => {
        vi.spyOn(Intl.DateTimeFormat.prototype, "formatToParts").mockReturnValue([]);
        expect(parseTimeInput("9:30 pm", "en-GB")).toBe("21:30");
    });

    test("a 12-hour marker needs a 12-hour hour", () => {
        expect(parseTimeInput("13:00 pm")).toBeNull();
        expect(parseTimeInput("0:30 am")).toBeNull();
        expect(parseTimeInput("12:30 pm")).toBe("12:30");
    });

    test("a date and a time are split at a T or at spaces, the time taking its day period", () => {
        expect(parseDateTimeInput("2026-12-07T16:30", "en-US")).toBe("2026-12-07T16:30");
        expect(parseDateTimeInput("Dec 07, 2026, 4:30 PM", "en-US")).toBe("2026-12-07T16:30");
        expect(parseDateTimeInput("Dec 07, 2026", "en-US")).toBeNull();
        expect(parseDateTimeInput("", "en-US")).toBeNull();
    });

    test("digits of any numbering system become ASCII, and a digit the runtime does not know is left alone", () => {
        expect(normalizeDigits("०१२ ٣٤ 5")).toBe("012 34 5");
        expect(normalizeDigits("x")).toBe("x");
    });
});

test("typed text is read for the picker's mode", () => {
    expect(parseTyped("9:30", "time")).toBe("09:30");
    expect(parseTyped("2026-12-07", "date")).toBe("2026-12-07");
    expect(parseTyped("2026-12-07 9:30", "datetime")).toBe("2026-12-07T09:30");
    expect(parseTyped("2026-12-07", "datetime")).toBeNull();
});

test("today and now are the wall clock's, and the time is snapped down to the step", () => {
    const now = new Date(2026, 0, 5, 9, 44, 59);
    expect(todayIso(now)).toBe("2026-01-05");
    expect(timeNow(15, now)).toBe("09:30");
    expect(timeNow(0, now)).toBe("09:44");
    expect(todayIso()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
    expect(timeNow(1)).toMatch(/^\d{2}:\d{2}$/);
});
