// What the date and time picker shows, once for the eight catalogs that carry the module (tasks.md P107-T10).
import { afterEach, describe, expect, test, vi } from "vitest";
import {
    calendarText,
    dayLabel,
    dayPeriodName,
    defaultFormatValue,
    localeUsesHour12,
    monthHeading,
    weekdayNames,
} from "./date-time-text";
import { parseDateTimeInput } from "./civil-date";

afterEach(() => vi.restoreAllMocks());
/** Intl writes a narrow or no-break space before AM; which one depends on the runtime. */
const plain = (text: string) => text.replace(/\s/g, " ");

describe("a value in the field", () => {
    test.each([
        ["2026-12-07", "date", "en-GB", false, "07 Dec 2026"],
        ["2026-12-07", "date", "ja-JP", false, "2026年12月07日"],
        ["16:30", "time", "en-US", true, "04:30 PM"],
        ["16:30", "time", "en-GB", false, "16:30"],
        ["2026-12-07T16:30", "datetime", "en-US", true, "Dec 07, 2026 04:30 PM"],
        ["", "date", "en-GB", false, ""],
        ["2026-02-30", "date", "en-GB", false, ""],
        ["2026-12-07T16:30", "datetime", "not a tag", false, "2026-12-07 16:30"],
    ] as const)("%s (%s) in %s", (value, mode, locale, hour12, expected) => {
        expect(plain(defaultFormatValue(value, mode, locale, hour12))).toBe(expected);
    });

    test("is Gregorian whatever calendar the locale prefers, so it can be typed back", () => {
        expect(defaultFormatValue("2026-12-07", "date", "th-TH", false)).toContain("2026");
        for (const locale of ["en-US", "de-DE", "ja-JP", "pt-BR", "ru-RU", "th-TH"]) {
            const shown = defaultFormatValue(
                "2026-12-07T16:30",
                "datetime",
                locale,
                localeUsesHour12(locale),
            );
            expect(parseDateTimeInput(shown, locale), `${locale}: ${shown}`).toBe(
                "2026-12-07T16:30",
            );
        }
    });
});

test("a 12-hour clock and its AM and PM are the locale's own", () => {
    expect(localeUsesHour12("en-US")).toBe(true);
    expect(localeUsesHour12("de-DE")).toBe(false);
    expect(localeUsesHour12("not a tag")).toBe(false);
    expect(dayPeriodName("ja-JP", false)).toBe("午前");
    expect(dayPeriodName("ja-JP", true)).toBe("午後");
    expect(dayPeriodName("not a tag", true)).toBe("PM");
    vi.spyOn(Intl.DateTimeFormat.prototype, "formatToParts").mockReturnValue([]);
    expect(dayPeriodName("en-GB", false)).toBe("AM");
});

test("a day's name and the heading follow the grid's calendar", () => {
    expect(dayLabel("2026-03-01", "en-GB").replace(",", "")).toBe("Sunday 1 March 2026");
    expect(dayLabel("2026-03-21", "en-GB", "persian")).toContain("Farvardin");
    expect(dayLabel("2026-02-30", "en-GB")).toBe("2026-02-30");
    expect(dayLabel("2026-03-01", "not a tag")).toBe("2026-03-01");
    expect(monthHeading("2026-03-01", "en-GB")).toBe("March 2026");
    expect(monthHeading("2026-03-21", "en-GB", "persian")).toContain("Farvardin");
    expect(monthHeading("2026-03-01", "not a tag")).toBe("2026-03");
    expect(calendarText("2026-03-01", { month: "long" }, "fr-FR")).toBe("mars");
});

test("the weekday headings start on the given day", () => {
    expect(weekdayNames(1, "en-GB").map((day) => day.short)).toEqual([
        "Mon",
        "Tue",
        "Wed",
        "Thu",
        "Fri",
        "Sat",
        "Sun",
    ]);
    expect(weekdayNames(0, "fr-FR")[0].long).toBe("dimanche");
    expect(weekdayNames(6, "not a tag")).toEqual(Array(7).fill({ short: "", long: "" }));
});
