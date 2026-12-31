/**
 * What the date and time picker offers to choose: which day a key or a limit leads to, and the months, years, hours and
 * minutes in its lists. Pure functions: the component holds the state and draws the result. A month or a year is named by
 * the ISO date of its first day in the grid's `calendar` (see calendar-system.ts), and `min` and `max` are ISO dates.
 * Spec: spec/date-time-picker/index.md.
 */

import {
    calendarAddMonths,
    calendarAddYears,
    calendarDay,
    calendarMonthLength,
    calendarYearMonths,
    calendarYearStart,
} from "./calendar-system";
import { addDays, isoWeek, pad, parseIsoDate, weekdayOf } from "./civil-date";
import { calendarFormatter } from "./date-time-text";

/** `isoDate`, or the limit it is past. A limit that is not a date is no limit. */
export function clampDay(isoDate: string, min?: string, max?: string): string {
    const limit = min && isoDate < min ? min : max && isoDate > max ? max : isoDate;
    return parseIsoDate(limit) ? limit : isoDate;
}

/**
 * The selectable day nearest to `isoDate`, or `""` when there is none within a year of it. No day is offered then:
 * Confirm must never commit one the calendar refuses (tasks.md P98-T3).
 */
export function nearestSelectable(
    isoDate: string,
    dayDisabled: (isoDate: string) => boolean,
    min?: string,
    max?: string,
): string {
    const from = clampDay(isoDate, min, max);
    // Bounded: an unbounded search would hang on a predicate that disables everything.
    for (let delta = 0; delta <= 366; delta++) {
        const after = addDays(from, delta);
        if (!dayDisabled(after)) return after;
        const before = addDays(from, -delta);
        if (!dayDisabled(before)) return before;
    }
    return "";
}

/**
 * The day a grid key moves to from `cursor`: a day or a week either way, or an end of the row. `null` for any other key.
 * The key is the logical one, so in a right-to-left layout "ArrowRight" is the next day already (see direction.ts).
 */
export function gridKeyDay(key: string, cursor: string, weekStart: number): string | null {
    switch (key) {
        case "ArrowLeft":
            return addDays(cursor, -1);
        case "ArrowRight":
            return addDays(cursor, 1);
        case "ArrowUp":
            return addDays(cursor, -7);
        case "ArrowDown":
            return addDays(cursor, 7);
        case "Home":
            return addDays(cursor, -((weekdayOf(cursor) - weekStart + 7) % 7));
        case "End":
            return addDays(cursor, 6 - ((weekdayOf(cursor) - weekStart + 7) % 7));
        default:
            return null;
    }
}

/** The ISO week of a grid row. Its Thursday decides: a row that starts on Sunday starts in the week before. */
export function weekNumberOf(week: string[]): number {
    return isoWeek(week.find((day) => weekdayOf(day) === 4) ?? week[0]);
}

/** The day of the month starting on `monthStart` with the number `cursor` has in its own, or that month's last. */
export function sameDayIn(monthStart: string, cursor: string, calendar?: string): string {
    if (!parseIsoDate(cursor)) return monthStart;
    const day = Math.min(calendarDay(cursor, calendar), calendarMonthLength(monthStart, calendar));
    return addDays(monthStart, day - 1);
}

/** The months of the year starting on `yearStart`, for a select. One wholly outside `min` and `max` is disabled. */
export function monthChoices(
    yearStart: string,
    locale?: string,
    calendar?: string,
    min?: string,
    max?: string,
): { value: string; label: string; disabled: boolean }[] {
    const name = calendarFormatter({ month: "long" }, locale, calendar);
    return calendarYearMonths(yearStart, calendar).map((start) => ({
        value: start,
        label: name(start),
        disabled: (!!max && start > max) || (!!min && calendarAddMonths(start, 1, calendar) <= min),
    }));
}

/** How far the years go either side of the one shown, where `min` or `max` does not say. */
const YEARS_EACH_WAY = 100;

/** The years around the one starting on `yearStart`, for a select, from `min` to `max` where they are given. */
export function yearChoices(
    yearStart: string,
    locale?: string,
    calendar?: string,
    min?: string,
    max?: string,
): { value: string; label: string }[] {
    const years = [yearStart];
    for (let i = 0; i < YEARS_EACH_WAY || min; i++) {
        if (min && years[0] <= min) break;
        years.unshift(calendarAddYears(years[0], -1, calendar));
    }
    for (let i = 0; i < YEARS_EACH_WAY || max; i++) {
        const next = calendarAddYears(years[years.length - 1], 1, calendar);
        if (max && next > max) break;
        years.push(next);
    }
    const name = calendarFormatter({ year: "numeric" }, locale, calendar);
    return years.map((start) => ({ value: start, label: name(start) }));
}

/**
 * The month `viewStart` shows, in the year starting on `yearStart`: by name, because a leap year moves the numbers; by
 * place when that year has no such month.
 */
export function sameMonthIn(
    yearStart: string,
    viewStart: string,
    locale?: string,
    calendar?: string,
): string {
    const name = calendarFormatter({ month: "long" }, locale, calendar);
    const months = calendarYearMonths(yearStart, calendar);
    const shown = calendarYearMonths(calendarYearStart(viewStart, calendar), calendar);
    return (
        months.find((start) => name(start) === name(viewStart)) ??
        months[Math.min(shown.indexOf(viewStart), months.length - 1)]
    );
}

/**
 * The hours offered. On a 12-hour clock this lists only the half of the day the meridiem select is on, so the two
 * controls together name exactly one hour. Listing 1-12 once and letting the meridiem reinterpret it makes "12 AM"
 * ambiguous at precisely the point where people already get it wrong.
 */
export function hourChoices(
    hour12: boolean,
    pendingHour: number,
): { value: number; label: string }[] {
    const hours = Array.from({ length: 24 }, (_, hour) => hour);
    return hours
        .filter((hour) => !hour12 || hour < 12 === pendingHour < 12)
        .map((hour) => ({
            value: hour,
            label: hour12 ? String(((hour + 11) % 12) + 1) : pad(hour),
        }));
}

/** The minutes offered, `step` apart. */
export function minuteChoices(step: number): number[] {
    const minutes: number[] = [];
    for (let minute = 0; minute < 60; minute += Math.max(1, step)) minutes.push(minute);
    return minutes;
}
