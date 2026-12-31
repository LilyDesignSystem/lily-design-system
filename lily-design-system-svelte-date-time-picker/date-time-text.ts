/**
 * What the date and time picker shows: a value in the field, a day's accessible name, the month heading and the weekday
 * headings, each as the reader's locale writes it. Every word and order comes from `Intl`; a tag that `Intl` refuses
 * falls back to the ISO text, never to another language, except the letters AM and PM.
 *
 * The field is always Gregorian (see `gregorian`); a day's name and the heading follow the grid's `calendar`.
 * Reading typed text is the other direction, in civil-date.ts. Spec: spec/date-time-picker/index.md.
 */

import { calendarLocale } from "./calendar-system";
import { gregorian, parseIsoDate, parseIsoTime, splitValue, type DateTimeMode } from "./civil-date";

/** Writes dates in the grid's calendar, for example `{ month: "long" }` for a month's name. Throws for a malformed tag. */
export function calendarFormatter(
    options: Intl.DateTimeFormatOptions,
    locale?: string,
    calendar = "gregory",
): (isoDate: string) => string {
    const format = new Intl.DateTimeFormat(calendarLocale(locale, calendar), {
        ...options,
        timeZone: "UTC",
    });
    return (isoDate) => format.format(new Date(`${isoDate}T00:00:00Z`));
}

/** One date in the grid's calendar. For many dates, make one `calendarFormatter`. */
export function calendarText(
    isoDate: string,
    options: Intl.DateTimeFormatOptions,
    locale?: string,
    calendar = "gregory",
): string {
    return calendarFormatter(options, locale, calendar)(isoDate);
}

/** Does this locale write times on a 12-hour clock? */
export function localeUsesHour12(locale?: string): boolean {
    try {
        const parts = new Intl.DateTimeFormat(locale, {
            hour: "numeric",
            timeZone: "UTC",
        }).formatToParts(new Date(Date.UTC(2021, 0, 1, 13)));
        return parts.some((p) => p.type === "dayPeriod");
    } catch {
        return false;
    }
}

/** The locale's own AM / PM strings, so neither is hardcoded. */
export function dayPeriodName(locale: string | undefined, pm: boolean): string {
    try {
        const parts = new Intl.DateTimeFormat(gregorian(locale), {
            hour: "numeric",
            hour12: true,
            timeZone: "UTC",
        }).formatToParts(new Date(Date.UTC(2021, 0, 1, pm ? 13 : 1)));
        const found = parts.find((p) => p.type === "dayPeriod")?.value;
        if (found) return found;
    } catch {
        // Fall through.
    }
    return pm ? "PM" : "AM";
}

function timeText(isoTime: string, locale: string | undefined, hour12: boolean): string {
    try {
        return new Intl.DateTimeFormat(gregorian(locale), {
            hour: "2-digit",
            minute: "2-digit",
            hour12,
            timeZone: "UTC",
        }).format(new Date(`2021-01-01T${isoTime}:00Z`));
    } catch {
        return isoTime;
    }
}

/** Render an ISO value the way this locale writes it. The picker's default `formatValue`. */
export function defaultFormatValue(
    isoValue: string,
    mode: DateTimeMode,
    locale: string | undefined,
    hour12: boolean,
): string {
    const { date, time } = splitValue(isoValue, mode);
    const chunks: string[] = [];
    if (date) {
        try {
            chunks.push(
                calendarText(date, { day: "2-digit", month: "short", year: "numeric" }, locale),
            );
        } catch {
            chunks.push(date);
        }
    }
    if (time) chunks.push(timeText(time, locale, hour12));
    return chunks.join(" ");
}

/** Accessible name for one day cell, e.g. "Sunday 1 March 2026". */
export function dayLabel(isoDate: string, locale?: string, calendar = "gregory"): string {
    if (!parseIsoDate(isoDate)) return isoDate;
    try {
        return calendarText(
            isoDate,
            { weekday: "long", day: "numeric", month: "long", year: "numeric" },
            locale,
            calendar,
        );
    } catch {
        return isoDate;
    }
}

/** The "March 2026" heading of the month that starts on `monthStart`. */
export function monthHeading(monthStart: string, locale?: string, calendar = "gregory"): string {
    try {
        return calendarText(monthStart, { month: "long", year: "numeric" }, locale, calendar);
    } catch {
        return monthStart.slice(0, 7);
    }
}

/** Column headings, in this locale, starting on `weekStart` (0 = Sunday). Empty for a malformed tag. */
export function weekdayNames(
    weekStart: number,
    locale?: string,
): { short: string; long: string }[] {
    return Array.from({ length: 7 }, (_, i) => {
        // 2021-08-01 was a Sunday, so this walks the week from whichever day the locale starts on.
        const day = new Date(Date.UTC(2021, 7, 1 + ((weekStart + i) % 7)));
        const name = (weekday: "short" | "long") =>
            new Intl.DateTimeFormat(gregorian(locale), { weekday, timeZone: "UTC" }).format(day);
        try {
            return { short: name("short"), long: name("long") };
        } catch {
            return { short: "", long: "" };
        }
    });
}
