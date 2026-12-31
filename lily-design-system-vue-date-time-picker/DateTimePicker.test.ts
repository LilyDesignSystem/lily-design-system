import { mount, type VueWrapper } from "@vue/test-utils";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import { h, nextTick } from "vue";

import DateTimePicker from "./DateTimePicker.vue";
import {
    addDays,
    addMonths,
    daysInMonth,
    firstDayOfWeekFor,
    formatIsoDate,
    fromEpochDay,
    isoWeek,
    joinValue,
    monthMatrix,
    parseDateInput,
    parseDateTimeInput,
    gregorian,
    parseIsoDate,
    parseTimeInput,
    splitValue,
    toEpochDay,
    weekdayOf,
} from "./civil-date";

/**
 * The six required strings. Deliberately not English-looking placeholders:
 * every assertion that reads a label reads it from here, so a future
 * default sneaking back into the component would fail rather than blend in.
 */
const LABELS = {
    previousYear: "PrevYear",
    previousMonth: "PrevMonth",
    previousWeek: "PrevWeek",
    previousDay: "PrevDay",
    nextDay: "NextDay",
    nextWeek: "NextWeek",
    nextMonth: "NextMonth",
    nextYear: "NextYear",
    confirm: "Commit",
    cancel: "Dismiss",
};

const TIME_LABELS = { ...LABELS, hour: "Hr", minute: "Min", meridiem: "Half" };

/** A fixed "today" so grid contents are deterministic. 2026-03-15, a Sunday. */
const TODAY = new Date(2026, 2, 15, 10, 30);

function base(overrides: Record<string, unknown> = {}) {
    return { label: "Pick a date", labels: LABELS, locale: "en-GB", ...overrides };
}

/**
 * Let Vue's scheduler, nextTick chains, and pending microtasks settle.
 *
 * `vi.useFakeTimers()` is active for every test in this file (so "today"
 * is deterministic), which means a real `setTimeout` — the usual flush
 * trick in this catalog's other helpers — never fires: nothing ever
 * advances the fake clock. `vi.advanceTimersByTimeAsync(0)` is the
 * fake-timer-safe equivalent — it both advances the clock and drains the
 * microtask queue, so chained `await nextTick()` calls inside the
 * component's own async handlers resolve.
 */
async function flush(): Promise<void> {
    await nextTick();
    await vi.advanceTimersByTimeAsync(0);
    await nextTick();
}

const wrappers: VueWrapper<any>[] = [];

function build(props: Record<string, unknown> = {}) {
    const wrapper = mount(DateTimePicker, {
        props: base(props),
        attachTo: document.body,
    });
    wrappers.push(wrapper);
    return wrapper;
}

function root() {
    return document.querySelector(".date-time-picker") as HTMLElement;
}
function trigger() {
    return document.querySelector(".date-time-picker-button") as HTMLButtonElement;
}
function dialog() {
    return document.querySelector(".date-time-picker-dialog") as HTMLElement;
}
function grid() {
    return document.querySelector(".date-time-picker-calendar") as HTMLElement;
}
function field() {
    return document.querySelector(".date-time-picker-input") as HTMLInputElement;
}
function hidden() {
    return document.querySelector('input[type="hidden"]') as HTMLInputElement;
}
function days(): HTMLButtonElement[] {
    return Array.from(document.querySelectorAll<HTMLButtonElement>(".date-time-picker-day"));
}
function day(iso: string): HTMLButtonElement {
    return document.querySelector(`[data-date="${iso}"]`) as HTMLButtonElement;
}
function cursorDate(): string {
    return days().find((d) => d.getAttribute("tabindex") === "0")?.dataset.date ?? "";
}
function periodText(): string {
    return (
        (document.querySelector(".date-time-picker-period") as HTMLElement).textContent?.trim() ??
        ""
    );
}
function byText(text: string): HTMLElement {
    const all = Array.from(document.querySelectorAll<HTMLElement>("button, span"));
    const found = all.find((el) => el.textContent?.trim() === text);
    if (!found) throw new Error(`No element with text "${text}"`);
    return found;
}

async function open(): Promise<void> {
    trigger().click();
    await flush();
}

beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(TODAY);
});

afterEach(() => {
    vi.useRealTimers();
    while (wrappers.length) wrappers.pop()?.unmount();
});

// =====================================================================
// §7.1–§7.9 — pure arithmetic
// =====================================================================

describe("DateTimePicker — civil-date arithmetic", () => {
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

// =====================================================================
// §7.10–§7.17 — markup contract
// =====================================================================

describe("DateTimePicker — markup", () => {
    test("§7.10 trigger wires aria-haspopup, aria-expanded and aria-controls", () => {
        build();
        const button = trigger();
        expect(button.getAttribute("aria-haspopup")).toBe("dialog");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        const controlled = document.getElementById(button.getAttribute("aria-controls") ?? "");
        expect(controlled?.getAttribute("role")).toBe("dialog");
        expect(controlled?.getAttribute("aria-modal")).toBe("true");
    });

    test("§7.10 the glyph is rendered and hidden from assistive technology", () => {
        build();
        const icon = document.querySelector(".date-time-picker-icon");
        expect(icon).not.toBeNull();
        expect(icon?.getAttribute("aria-hidden")).toBe("true");
        // U+1F4C5 CALENDAR, with the text-presentation selector.
        expect(icon?.textContent).toBe("\u{1F4C5}︎");
    });

    test("§7.11 aria-label names both the trigger and the dialog", () => {
        build({ label: "Appointment date" });
        expect(trigger().getAttribute("aria-label")).toBe("Appointment date");
        expect(dialog().getAttribute("aria-label")).toBe("Appointment date");
    });

    test("§7.12 the hidden input carries the ISO value, the field the display", () => {
        build({ name: "appointment", value: "2026-03-15" });
        expect(hidden().getAttribute("name")).toBe("appointment");
        expect(hidden().value).toBe("2026-03-15");
        // The visible field is localised and, critically, has no `name`:
        // posting a display string next to the ISO value is how a backend
        // ends up guessing.
        expect(field().value).toContain("2026");
        expect(field().hasAttribute("name")).toBe(false);
    });

    test("§7.13 the dialog is hidden until the trigger is activated", async () => {
        build();
        expect(dialog().hasAttribute("hidden")).toBe(true);
        await open();
        expect(dialog().hasAttribute("hidden")).toBe(false);
        expect(trigger().getAttribute("aria-expanded")).toBe("true");
    });

    test("§7.14 the grid is 6 x 7 with data-outside on adjacent-month days", async () => {
        build({ value: "2026-03-15" });
        await open();
        expect(grid().querySelectorAll("tbody tr")).toHaveLength(6);
        expect(days()).toHaveLength(42);
        // March 2026 starts on a Sunday; with a Monday-first grid the six
        // preceding days come from February.
        expect(day("2026-02-23")?.hasAttribute("data-outside")).toBe(true);
        expect(day("2026-03-15")?.hasAttribute("data-outside")).toBe(false);
    });

    test("§7.15 exactly one day is tabbable (roving tabindex)", async () => {
        build({ value: "2026-03-15" });
        await open();
        const tabbable = days().filter((d) => d.getAttribute("tabindex") === "0");
        expect(tabbable).toHaveLength(1);
        expect(tabbable[0].dataset.date).toBe("2026-03-15");
    });

    test("§7.16 $attrs spread onto the root and data-mode reflects mode", () => {
        const wrapper = mount(DateTimePicker, {
            props: base({ mode: "datetime", labels: TIME_LABELS }),
            attrs: { "data-testid": "dtp" },
            attachTo: document.body,
        });
        wrappers.push(wrapper);
        expect(root().getAttribute("data-testid")).toBe("dtp");
        expect(root().getAttribute("data-mode")).toBe("datetime");
    });

    test("§7.17 today carries data-today and aria-current", async () => {
        build();
        await open();
        const todayCell = day("2026-03-15");
        expect(todayCell.hasAttribute("data-today")).toBe(true);
        expect(todayCell.getAttribute("aria-current")).toBe("date");
    });
});

// =====================================================================
// §7.18–§7.23 — selection and commit
// =====================================================================

describe("DateTimePicker — commit and discard", () => {
    test("§7.18 clicking a day in date mode commits, emits and closes", async () => {
        const wrapper = build({ value: "2026-03-15" });
        await open();
        day("2026-03-20").click();
        await flush();
        expect(wrapper.emitted("change")).toEqual([["2026-03-20"]]);
        expect(wrapper.emitted("update:value")).toEqual([["2026-03-20"]]);
        expect(hidden().value).toBe("2026-03-20");
        expect(dialog().hasAttribute("hidden")).toBe(true);
    });

    test("§7.19 with confirmOnSelect false, only Confirm commits", async () => {
        const wrapper = build({ value: "2026-03-15", confirmOnSelect: false });
        await open();
        day("2026-03-20").click();
        await flush();
        expect(wrapper.emitted("change")).toBeUndefined();
        expect(hidden().value).toBe("2026-03-15");

        byText(LABELS.confirm).click();
        await flush();
        expect(wrapper.emitted("change")).toEqual([["2026-03-20"]]);
        expect(hidden().value).toBe("2026-03-20");
    });

    test("§7.20 Cancel closes without changing the value", async () => {
        const wrapper = build({ value: "2026-03-15", confirmOnSelect: false });
        await open();
        day("2026-03-20").click();
        await flush();
        byText(LABELS.cancel).click();
        await flush();
        expect(wrapper.emitted("change")).toBeUndefined();
        expect(hidden().value).toBe("2026-03-15");
        expect(dialog().hasAttribute("hidden")).toBe(true);
    });

    test("§7.21 Escape closes without changing the value", async () => {
        const wrapper = build({ value: "2026-03-15", confirmOnSelect: false });
        await open();
        day("2026-03-20").click();
        await flush();
        dialog().dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await flush();
        expect(wrapper.emitted("change")).toBeUndefined();
        expect(hidden().value).toBe("2026-03-15");
        expect(dialog().hasAttribute("hidden")).toBe(true);
    });

    test("§7.22 the clear button renders only when labelled, and commits empty", async () => {
        const first = build({ value: "2026-03-15" });
        await open();
        expect(document.querySelector(".date-time-picker-clear")).toBeNull();
        first.unmount();
        wrappers.pop();

        const wrapper = build({
            value: "2026-03-15",
            labels: { ...LABELS, clear: "Wipe" },
        });
        await open();
        byText("Wipe").click();
        await flush();
        expect(wrapper.emitted("change")).toEqual([[""]]);
        expect(hidden().value).toBe("");
    });

    test("§7.23 change does not fire when the value is unchanged", async () => {
        const wrapper = build({ value: "2026-03-15" });
        await open();
        day("2026-03-15").click();
        await flush();
        expect(wrapper.emitted("change")).toBeUndefined();
    });
});

// =====================================================================
// §7.24–§7.28 — keyboard
// =====================================================================

describe("DateTimePicker — keyboard", () => {
    async function openAt(iso = "2026-03-15", extra: Record<string, unknown> = {}) {
        build({ value: iso, ...extra });
        await open();
    }

    function press(key: string, extra: Record<string, unknown> = {}) {
        grid().dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, ...extra }));
    }

    test("§7.24 arrows move the cursor by a day and by a week", async () => {
        await openAt();
        press("ArrowRight");
        await flush();
        expect(cursorDate()).toBe("2026-03-16");
        press("ArrowLeft");
        await flush();
        expect(cursorDate()).toBe("2026-03-15");
        press("ArrowDown");
        await flush();
        expect(cursorDate()).toBe("2026-03-22");
        press("ArrowUp");
        await flush();
        expect(cursorDate()).toBe("2026-03-15");
    });

    test("§7.25 Home and End reach the ends of the week, per firstDayOfWeek", async () => {
        // 2026-03-18 is a Wednesday. Monday-first: Home → 16th, End → 22nd.
        await openAt("2026-03-18");
        press("Home");
        await flush();
        expect(cursorDate()).toBe("2026-03-16");
        press("End");
        await flush();
        expect(cursorDate()).toBe("2026-03-22");
    });

    test("§7.25 Home respects a Sunday-first week", async () => {
        await openAt("2026-03-18", { locale: "en-US" });
        press("Home");
        await flush();
        expect(cursorDate()).toBe("2026-03-15");
    });

    test("§7.26 PageUp and PageDown page the month; Shift pages the year", async () => {
        await openAt();
        press("PageDown");
        await flush();
        expect(cursorDate()).toBe("2026-04-15");
        press("PageUp");
        await flush();
        expect(cursorDate()).toBe("2026-03-15");
        press("PageDown", { shiftKey: true });
        await flush();
        expect(cursorDate()).toBe("2027-03-15");
        press("PageUp", { shiftKey: true });
        await flush();
        expect(cursorDate()).toBe("2026-03-15");
    });

    test("§7.26 paging into a shorter month clamps the cursor day", async () => {
        await openAt("2026-01-31");
        press("PageDown");
        await flush();
        expect(cursorDate()).toBe("2026-02-28");
    });

    test("§7.27 Enter on the grid selects the cursor's day", async () => {
        const wrapper = build({ value: "2026-03-15" });
        await open();
        press("ArrowRight");
        await flush();
        press("Enter");
        await flush();
        expect(wrapper.emitted("change")).toEqual([["2026-03-16"]]);
    });

    test("§7.28 Alt+ArrowDown on the field opens the dialog", async () => {
        build();
        expect(dialog().hasAttribute("hidden")).toBe(true);
        field().dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowDown", altKey: true, bubbles: true }),
        );
        await flush();
        expect(dialog().hasAttribute("hidden")).toBe(false);
    });
});

// =====================================================================
// §7.29–§7.33 — range, vetoes, shortcuts
// =====================================================================

describe("DateTimePicker — constraints and shortcuts", () => {
    test("§7.29 days outside min/max are aria-disabled, not disabled", async () => {
        build({ value: "2026-03-15", min: "2026-03-10", max: "2026-03-20" });
        await open();
        expect(day("2026-03-09").getAttribute("aria-disabled")).toBe("true");
        expect(day("2026-03-10").hasAttribute("aria-disabled")).toBe(false);
        expect(day("2026-03-20").hasAttribute("aria-disabled")).toBe(false);
        expect(day("2026-03-21").getAttribute("aria-disabled")).toBe("true");
        // aria-disabled, not the `disabled` attribute: a vetoed day must
        // stay focusable so the roving cursor can land on it and a screen
        // reader can announce it as unavailable.
        expect(day("2026-03-09").hasAttribute("disabled")).toBe(false);
        // And the consumer's CSS hook rides along.
        expect(day("2026-03-09").hasAttribute("data-disabled")).toBe(true);
        expect(day("2026-03-10").hasAttribute("data-disabled")).toBe(false);
    });

    test("§7.30 isDateDisabled vetoes individual days", async () => {
        // A weekends-closed clinic.
        const isDateDisabled = (iso: string) => weekdayOf(iso) === 0 || weekdayOf(iso) === 6;
        build({ value: "2026-03-16", isDateDisabled });
        await open();
        expect(day("2026-03-21").getAttribute("aria-disabled")).toBe("true"); // Saturday
        expect(day("2026-03-22").getAttribute("aria-disabled")).toBe("true"); // Sunday
        expect(day("2026-03-23").hasAttribute("aria-disabled")).toBe(false); // Monday
    });

    test("§7.31 clicking a disabled day does not commit", async () => {
        const wrapper = build({ value: "2026-03-15", max: "2026-03-16" });
        await open();
        day("2026-03-25").click();
        await flush();
        expect(wrapper.emitted("change")).toBeUndefined();
    });

    test("§7.32 a shortcut moves the selection and reports its id", async () => {
        const wrapper = build({
            value: "2026-03-15",
            shortcuts: [
                { id: "today", label: "Heddiw", days: 0 },
                { id: "two-weeks", label: "+2", days: 14 },
                { id: "next-month", label: "+1m", months: 1 },
            ],
        });
        await open();
        byText("+2").click();
        await flush();
        expect(wrapper.emitted("shortcut")).toEqual([["two-weeks", "2026-03-29"]]);
        expect(wrapper.emitted("change")).toEqual([["2026-03-29"]]);
    });

    test("§7.32 a month shortcut uses calendar months, not 30 days", async () => {
        const wrapper = build({
            value: "2026-03-15",
            shortcuts: [{ id: "m", label: "+1m", months: 1 }],
        });
        await open();
        byText("+1m").click();
        await flush();
        expect(wrapper.emitted("change")).toEqual([["2026-04-15"]]);
    });

    test("§7.33 a shortcut resolving to a blocked date does nothing", async () => {
        const wrapper = build({
            value: "2026-03-15",
            max: "2026-03-20",
            shortcuts: [{ id: "far", label: "+4w", days: 28 }],
        });
        await open();
        byText("+4w").click();
        await flush();
        expect(wrapper.emitted("shortcut")).toBeUndefined();
        expect(wrapper.emitted("change")).toBeUndefined();
    });
});

// =====================================================================
// §7.34–§7.39 — typed input
// =====================================================================

describe("DateTimePicker — typed input", () => {
    test("§7.34 typing an ISO date and blurring commits it", async () => {
        const wrapper = build();
        const input = field();
        input.value = "2026-03-15";
        input.dispatchEvent(new Event("input"));
        input.dispatchEvent(new Event("blur"));
        await flush();
        expect(wrapper.emitted("change")).toEqual([["2026-03-15"]]);
        expect(hidden().value).toBe("2026-03-15");
    });

    test("§7.35 typing a locale-ordered numeric date commits the right day", async () => {
        const wrapper = build({ locale: "en-GB" });
        const input = field();
        input.value = "03/04/2026";
        input.dispatchEvent(new Event("input"));
        input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        await flush();
        expect(wrapper.emitted("change")).toEqual([["2026-04-03"]]);
    });

    test("§7.36 unparseable text marks the field invalid and does not commit", async () => {
        const wrapper = build({ value: "2026-03-15" });
        const input = field();
        input.value = "sometime soon";
        input.dispatchEvent(new Event("input"));
        input.dispatchEvent(new Event("blur"));
        await flush();
        expect(wrapper.emitted("invalidInput")).toEqual([["sometime soon"]]);
        expect(wrapper.emitted("change")).toBeUndefined();
        expect(field().getAttribute("aria-invalid")).toBe("true");
        // The text the user typed stays put: silently reverting it is how
        // someone submits a form still believing they changed the date.
        expect(field().value).toBe("sometime soon");
        expect(hidden().value).toBe("2026-03-15");
    });

    test("§7.37 text parsing to an out-of-range date is rejected the same way", async () => {
        const wrapper = build({ value: "2026-03-15", max: "2026-03-20" });
        const input = field();
        input.value = "2026-12-25";
        input.dispatchEvent(new Event("input"));
        input.dispatchEvent(new Event("blur"));
        await flush();
        expect(wrapper.emitted("invalidInput")).toEqual([["2026-12-25"]]);
        expect(wrapper.emitted("change")).toBeUndefined();
        expect(field().getAttribute("aria-invalid")).toBe("true");
    });

    test("§7.38 clearing the field commits an empty value", async () => {
        const wrapper = build({ value: "2026-03-15" });
        const input = field();
        input.value = "";
        input.dispatchEvent(new Event("input"));
        input.dispatchEvent(new Event("blur"));
        await flush();
        expect(wrapper.emitted("change")).toEqual([[""]]);
        expect(hidden().value).toBe("");
    });

    test("§7.39 a parseInput prop overrides the built-in parser", async () => {
        const parseInput = (text: string) => (text === "xmas" ? "2026-12-25" : null);
        const wrapper = build({ parseInput });
        const input = field();
        input.value = "xmas";
        input.dispatchEvent(new Event("input"));
        input.dispatchEvent(new Event("blur"));
        await flush();
        expect(wrapper.emitted("change")).toEqual([["2026-12-25"]]);
    });
});

// =====================================================================
// §7.40–§7.44 — time and datetime
// =====================================================================

describe("DateTimePicker — time and datetime", () => {
    test("§7.40 time mode renders hour and minute selects and no grid", async () => {
        build({ mode: "time", labels: TIME_LABELS, value: "09:30" });
        await open();
        expect(document.querySelector(".date-time-picker-calendar")).toBeNull();
        const hour = document.querySelector(".date-time-picker-hour") as HTMLSelectElement;
        const minute = document.querySelector(".date-time-picker-minute") as HTMLSelectElement;
        expect(hour.value).toBe("9");
        expect(minute.value).toBe("30");
    });

    test("§7.41 minuteStep controls the minute options", async () => {
        build({
            mode: "time",
            labels: TIME_LABELS,
            value: "09:30",
            minuteStep: 15,
        });
        await open();
        const options = Array.from(
            document.querySelectorAll(".date-time-picker-minute option"),
        ).map((o) => o.textContent);
        expect(options).toEqual(["00", "15", "30", "45"]);
    });

    test("§7.42 datetime mode renders both the grid and the time selects", async () => {
        build({
            mode: "datetime",
            labels: TIME_LABELS,
            value: "2026-03-15T09:30",
        });
        await open();
        expect(document.querySelector(".date-time-picker-calendar")).not.toBeNull();
        expect(document.querySelector(".date-time-picker-hour")).not.toBeNull();
    });

    test("§7.43 datetime commits date and time together", async () => {
        const wrapper = build({
            mode: "datetime",
            labels: TIME_LABELS,
            value: "2026-03-15T09:30",
        });
        await open();
        // In datetime mode a day click is pending only — the user still
        // has a time to set.
        day("2026-03-20").click();
        await flush();
        expect(wrapper.emitted("change")).toBeUndefined();
        byText(TIME_LABELS.confirm).click();
        await flush();
        expect(wrapper.emitted("change")).toEqual([["2026-03-20T09:30"]]);
    });

    test("§7.44 hour12 renders a meridiem select whose labels come from the locale", async () => {
        build({
            mode: "time",
            labels: TIME_LABELS,
            value: "13:30",
            hour12: true,
            locale: "en-US",
        });
        await open();
        const meridiem = document.querySelector(".date-time-picker-meridiem") as HTMLSelectElement;
        expect(meridiem).not.toBeNull();
        expect(meridiem.value).toBe("pm");
        const labels = Array.from(meridiem.options).map((o) => o.textContent);
        // Whatever en-US calls them — the point is that neither string is
        // hardcoded in the component.
        expect(labels).toHaveLength(2);
        expect(labels[0]).not.toBe(labels[1]);
        // A 12-hour clock shows 1-12, not 13.
        const hourLabels = Array.from(
            document.querySelectorAll(".date-time-picker-hour option"),
        ).map((o) => o.textContent);
        expect(hourLabels).toContain("1");
        expect(hourLabels).not.toContain("13");
    });
});

// =====================================================================
// §7.45–§7.48 — locale
// =====================================================================

describe("DateTimePicker — locale", () => {
    test("§7.45 weekday headings start on Monday for en-GB, Sunday for en-US", async () => {
        const gbWrapper = build({ locale: "en-GB", value: "2026-03-15" });
        await open();
        const gb = Array.from(document.querySelectorAll(".date-time-picker-weekday")).map((th) =>
            th.getAttribute("abbr"),
        );
        expect(gb[0]).toBe("Monday");
        gbWrapper.unmount();
        wrappers.pop();

        build({ locale: "en-US", value: "2026-03-15" });
        await open();
        const us = Array.from(document.querySelectorAll(".date-time-picker-weekday")).map((th) =>
            th.getAttribute("abbr"),
        );
        expect(us[0]).toBe("Sunday");
    });

    test("§7.46 firstDayOfWeek overrides the locale", async () => {
        build({ locale: "en-GB", firstDayOfWeek: 0, value: "2026-03-15" });
        await open();
        const first = document.querySelector(".date-time-picker-weekday")?.getAttribute("abbr");
        expect(first).toBe("Sunday");
    });

    test("§7.47 month names and day labels follow the locale", async () => {
        build({ locale: "cy-GB", value: "2026-03-15" });
        await open();
        const period = document.querySelector(".date-time-picker-period") as HTMLElement;
        // Welsh for March is "Mawrth"; the assertion is that the heading is
        // NOT the English month name, so the test does not depend on one
        // ICU version's exact spelling.
        expect(period.textContent?.trim()).not.toContain("March");
        expect(period.textContent?.trim()).toContain("2026");
        expect(day("2026-03-15").getAttribute("aria-label")).not.toContain("March");
    });

    test("§7.48 showWeekNumbers renders ISO week numbers", async () => {
        build({
            value: "2026-03-15",
            showWeekNumbers: true,
            labels: { ...LABELS, week: "Wk" },
        });
        await open();
        expect(document.querySelector(".date-time-picker-week-heading")?.textContent?.trim()).toBe(
            "Wk",
        );
        const weeks = Array.from(document.querySelectorAll(".date-time-picker-week")).map((th) =>
            th.textContent?.trim(),
        );
        expect(weeks).toHaveLength(6);
        // The grid's first row starts 2026-02-23, which is ISO week 9.
        expect(weeks[0]).toBe("9");
    });
});

// =====================================================================
// §7.49–§7.55 — assistive technology
// =====================================================================

describe("DateTimePicker — assistive technology", () => {
    function press(key: string, extra: Record<string, unknown> = {}) {
        grid().dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true, ...extra }));
    }

    test("§7.49 the cursor can land on a vetoed day, which stays focusable and announces", async () => {
        const isDateDisabled = (iso: string) => iso === "2026-03-16";
        const wrapper = build({ value: "2026-03-15", isDateDisabled });
        await open();
        press("ArrowRight");
        await flush();
        // The roving tabindex is on the blocked day, and — because it is
        // aria-disabled rather than `disabled` — real focus is too, so a
        // screen reader announces the day instead of going silent.
        expect(cursorDate()).toBe("2026-03-16");
        expect(document.activeElement).toBe(day("2026-03-16"));
        // Enter refuses to select it.
        press("Enter");
        await flush();
        expect(wrapper.emitted("change")).toBeUndefined();
        // And the cursor can keep going, out the other side.
        press("ArrowRight");
        await flush();
        expect(cursorDate()).toBe("2026-03-17");
    });

    test("§7.50 Escape in the field discards the pending edit without committing", async () => {
        const wrapper = build({ value: "2026-03-15" });
        // Mark the field invalid first, so the revert has state to clean up.
        const input = field();
        input.value = "sometime soon";
        input.dispatchEvent(new Event("input"));
        input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        await flush();
        expect(field().getAttribute("aria-invalid")).toBe("true");

        input.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await flush();
        // The committed value is back on display, the invalid state is
        // gone, and nothing was committed.
        expect(field().value).toContain("2026");
        expect(field().hasAttribute("aria-invalid")).toBe(false);
        expect(wrapper.emitted("change")).toBeUndefined();
        expect(hidden().value).toBe("2026-03-15");
    });

    test("§7.51 labels.invalid renders a status live region wired to the field", async () => {
        const first = build();
        // Without the label, no region renders — the component would rather
        // stay silent than announce in a language it invented.
        expect(document.querySelector(".date-time-picker-status")).toBeNull();
        first.unmount();
        wrappers.pop();

        build({
            describedBy: "hint",
            labels: { ...LABELS, invalid: "DimDyddiad" },
        });
        const status = document.querySelector(".date-time-picker-status") as HTMLElement;
        // The region exists before it has content — a live region born with
        // its message is routinely not announced at all — and is empty
        // while the field is valid.
        expect(status.getAttribute("role")).toBe("status");
        expect(status.textContent?.trim()).toBe("");
        expect(field().getAttribute("aria-describedby")).toBe("hint");

        const input = field();
        input.value = "junk";
        input.dispatchEvent(new Event("input"));
        input.dispatchEvent(new Event("blur"));
        await flush();
        expect(status.textContent?.trim()).toBe("DimDyddiad");
        expect(field().getAttribute("aria-errormessage")).toBe(status.id);
        // Chained after the consumer's hint, for the assistive technologies
        // that read aria-describedby but not aria-errormessage.
        expect(field().getAttribute("aria-describedby")).toBe(`hint ${status.id}`);
    });

    test("§7.52 focus returns to whichever element opened the dialog", async () => {
        const first = build({ value: "2026-03-15" });
        // Opened from the field with Alt+ArrowDown: Escape must return
        // focus to the field, not strand the user on the button.
        field().focus();
        field().dispatchEvent(
            new KeyboardEvent("keydown", { key: "ArrowDown", altKey: true, bubbles: true }),
        );
        await flush();
        dialog().dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await flush();
        expect(document.activeElement).toBe(field());
        first.unmount();
        wrappers.pop();

        build({ value: "2026-03-15" });
        // Opened from the button: focus returns to the button.
        trigger().focus();
        await open();
        dialog().dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await flush();
        expect(document.activeElement).toBe(trigger());
    });

    test("§7.53 header paging keeps focus on the header button; grid paging follows the cursor", async () => {
        build({ value: "2026-03-15" });
        await open();

        // Header route: the user activating "next month" stays on "next
        // month", so they can page again — the cursor carries silently.
        const nextMonth = document.querySelector(
            ".date-time-picker-next-month",
        ) as HTMLButtonElement;
        nextMonth.focus();
        nextMonth.click();
        await flush();
        expect(document.activeElement).toBe(nextMonth);
        expect(cursorDate()).toBe("2026-04-15");

        // Grid route: focus is in the grid, and paging must carry it —
        // the cell it sat on no longer exists.
        day("2026-04-15").focus();
        press("PageDown");
        await flush();
        expect(cursorDate()).toBe("2026-05-15");
        expect(document.activeElement).toBe(day("2026-05-15"));
    });

    test("§7.54 labels.instructions renders keyboard help described by the dialog", async () => {
        const first = build();
        expect(document.querySelector(".date-time-picker-instructions")).toBeNull();
        expect(dialog().hasAttribute("aria-describedby")).toBe(false);
        first.unmount();
        wrappers.pop();

        build({ labels: { ...LABELS, instructions: "SaethauSymud" } });
        const help = document.querySelector(".date-time-picker-instructions") as HTMLElement;
        expect(help.textContent?.trim()).toBe("SaethauSymud");
        expect(dialog().getAttribute("aria-describedby")).toBe(help.id);
    });

    test("§7.55 clicking the text field while the dialog is open closes it", async () => {
        build({ value: "2026-03-15" });
        await open();
        expect(dialog().hasAttribute("hidden")).toBe(false);
        // The dialog is aria-modal: interacting with anything behind it —
        // including the component's own field — dismisses it.
        field().click();
        await flush();
        expect(dialog().hasAttribute("hidden")).toBe(true);
        expect(hidden().value).toBe("2026-03-15");
    });
});

// =====================================================================
// Vue-specific: v-model:value and the default scoped slot
// =====================================================================

describe("DateTimePicker — Vue idioms", () => {
    test("v-model:value round-trips: an external value prop is reflected, and commits emit update:value", async () => {
        const wrapper = build({ value: "2026-03-15" });
        await open();
        day("2026-03-20").click();
        await flush();
        expect(wrapper.emitted("update:value")).toEqual([["2026-03-20"]]);

        // Simulate the parent applying the emitted value back down, as
        // v-model does.
        await wrapper.setProps({ value: "2026-03-20" });
        expect(hidden().value).toBe("2026-03-20");
    });

    test("the default scoped slot replaces the glyph and receives SlotArgs", async () => {
        const wrapper = mount(DateTimePicker, {
            props: base({ value: "2026-03-15" }),
            attachTo: document.body,
            slots: {
                default: (args: { value: string; open: boolean; display: string }) =>
                    h(
                        "span",
                        {
                            "data-testid": "custom",
                            "data-open": String(args.open),
                            "data-value": args.value,
                        },
                        "custom glyph",
                    ),
            },
        });
        wrappers.push(wrapper);
        await flush();
        const custom = wrapper.find('[data-testid="custom"]');
        expect(custom.exists()).toBe(true);
        expect(wrapper.find(".date-time-picker-icon").exists()).toBe(false);
        expect(custom.attributes("data-open")).toBe("false");
        expect(custom.attributes("data-value")).toBe("2026-03-15");
    });

    // --- P8-T12 (2026-09-04): week/day step buttons and the time-zone select.

    test("§7.56 the header renders eight step buttons, coarse to fine, each named only by its label", async () => {
        build({ value: "2026-03-15" });
        await open();
        const header = document.querySelector(".date-time-picker-header") as HTMLElement;
        const buttons = Array.from(header.querySelectorAll("button"));
        expect(buttons.map((b) => b.className)).toEqual([
            "date-time-picker-previous-year",
            "date-time-picker-previous-month",
            "date-time-picker-previous-week",
            "date-time-picker-previous-day",
            "date-time-picker-next-day",
            "date-time-picker-next-week",
            "date-time-picker-next-month",
            "date-time-picker-next-year",
        ]);
        expect(buttons.map((b) => b.getAttribute("aria-label"))).toEqual([
            "PrevYear",
            "PrevMonth",
            "PrevWeek",
            "PrevDay",
            "NextDay",
            "NextWeek",
            "NextMonth",
            "NextYear",
        ]);
        const period = header.querySelector(".date-time-picker-period") as HTMLElement;
        expect(
            Array.from(header.children).indexOf(buttons[3]) <
                Array.from(header.children).indexOf(period),
        ).toBe(true);
    });

    test("§7.57 day steps move the pending day by ±1 civil day, keep the grid on the shown month, and keep focus on the button", async () => {
        const wrapper = build({ value: "2026-03-15" });
        await open();
        const nextDay = document.querySelector(".date-time-picker-next-day") as HTMLButtonElement;
        nextDay.focus();
        nextDay.click();
        await flush();
        nextDay.click();
        await flush();
        expect(cursorDate()).toBe("2026-03-17");
        expect(day("2026-03-17").dataset.selected).toBeDefined();
        expect(document.activeElement).toBe(nextDay);
        expect(periodText()).toBe("March 2026");
        expect(hidden().value).toBe("2026-03-15");
        expect(wrapper.emitted("change")).toBeUndefined();
        (document.querySelector(".date-time-picker-previous-day") as HTMLButtonElement).click();
        await flush();
        byText("Commit").click();
        await flush();
        expect(hidden().value).toBe("2026-03-16");
        expect(wrapper.emitted("change")).toEqual([["2026-03-16"]]);
    });

    test("§7.58 week steps move the pending day by ±7 civil days and page the grid only when leaving the shown month", async () => {
        build({ value: "2026-03-25" });
        await open();
        const nextWeek = document.querySelector(".date-time-picker-next-week") as HTMLButtonElement;
        nextWeek.click();
        await flush();
        expect(cursorDate()).toBe("2026-04-01");
        expect(periodText()).toBe("April 2026");
        (document.querySelector(".date-time-picker-previous-week") as HTMLButtonElement).click();
        await flush();
        expect(cursorDate()).toBe("2026-03-25");
        expect(periodText()).toBe("March 2026");
        (document.querySelector(".date-time-picker-previous-week") as HTMLButtonElement).click();
        await flush();
        expect(cursorDate()).toBe("2026-03-18");
        expect(periodText()).toBe("March 2026");
    });

    test("§7.59 a step past min/max is refused; a step onto a vetoed day moves the cursor but not the pending selection", async () => {
        build({
            value: "2026-03-15",
            max: "2026-03-16",
            isDateDisabled: (iso: string) => iso === "2026-03-16",
        });
        await open();
        const nextDay = document.querySelector(".date-time-picker-next-day") as HTMLButtonElement;
        nextDay.click();
        await flush();
        expect(cursorDate()).toBe("2026-03-16");
        expect(day("2026-03-16").getAttribute("aria-disabled")).toBe("true");
        expect(day("2026-03-15").dataset.selected).toBeDefined();
        expect(day("2026-03-16").dataset.selected).toBeUndefined();
        nextDay.click();
        await flush();
        expect(cursorDate()).toBe("2026-03-16");
        (document.querySelector(".date-time-picker-next-week") as HTMLButtonElement).click();
        await flush();
        expect(cursorDate()).toBe("2026-03-16");
    });

    test("§7.60 the time-zone select renders only with labels.timeZone, lists the runtime's zones by default, and honours timeZones/timeZoneLabels", async () => {
        const first = build();
        await open();
        expect(document.querySelector(".date-time-picker-time-zone")).toBeNull();
        expect(document.querySelector('input[name="date-time-time-zone"]')).toBeNull();
        first.unmount();

        build({ labels: { ...LABELS, timeZone: "Zone" } });
        await open();
        const select = document.querySelector(
            ".date-time-picker-time-zone-select",
        ) as HTMLSelectElement;
        const label = document.querySelector(
            ".date-time-picker-time-zone-label",
        ) as HTMLLabelElement;
        expect(label.textContent?.trim()).toBe("Zone");
        expect(label.htmlFor).toBe(select.id);
        const all = Intl.supportedValuesOf("timeZone");
        expect(all.length).toBeGreaterThan(300);
        const offered = Array.from(select.options).map((o) => o.value);
        expect(offered[0]).toBe("");
        expect(offered.slice(1)).toEqual(all);
        expect(select.value).toBe("");
        expect(root().dataset.timeZone).toBeUndefined();
        expect(
            dialog().compareDocumentPosition(grid()) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(
            select.compareDocumentPosition(grid()) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
    });

    test("§7.61 choosing a zone rides {name}-time-zone, data-time-zone, and update:timeZone — and leaves the value alone", async () => {
        const wrapper = build({
            value: "2026-03-15",
            name: "when",
            labels: { ...LABELS, timeZone: "Zone" },
            timeZones: ["Europe/London", "Asia/Tokyo"],
            timeZoneLabels: { "Asia/Tokyo": "Tokyo" },
            timeZone: "Europe/London",
        });
        await open();
        const select = document.querySelector(
            ".date-time-picker-time-zone-select",
        ) as HTMLSelectElement;
        const texts = Array.from(select.options).map((o) => [o.value, o.textContent?.trim()]);
        expect(texts).toEqual([
            ["", ""],
            ["Europe/London", "Europe/London"],
            ["Asia/Tokyo", "Tokyo"],
        ]);
        const zoneInput = document.querySelector(
            'input[name="when-time-zone"]',
        ) as HTMLInputElement;
        expect(select.value).toBe("Europe/London");
        expect(zoneInput.value).toBe("Europe/London");
        expect(root().dataset.timeZone).toBe("Europe/London");

        select.value = "Asia/Tokyo";
        await select.dispatchEvent(new Event("change"));
        await flush();
        expect(zoneInput.value).toBe("Asia/Tokyo");
        expect(root().dataset.timeZone).toBe("Asia/Tokyo");
        expect(wrapper.emitted("update:timeZone")).toEqual([["Asia/Tokyo"]]);
        expect((document.querySelector('input[name="when"]') as HTMLInputElement).value).toBe(
            "2026-03-15",
        );
        expect(wrapper.emitted("change")).toBeUndefined();
    });
});

describe("DateTimePicker — tooltip (§7.62–§7.67)", () => {
    function tipSetup() {
        const wrapper = build();
        const button = wrapper.element.querySelector(
            ".date-time-picker-button",
        ) as HTMLButtonElement;
        const tip = wrapper.element.querySelector(".date-time-picker-tooltip") as HTMLElement;
        return { wrapper, button, tip };
    }
    const fire = (el: Element, type: string) => el.dispatchEvent(new MouseEvent(type));

    test("§7.62 renders a role=tooltip element holding label, hidden at rest, not aria-describedby-linked", () => {
        const { button, tip } = tipSetup();
        expect(tip.getAttribute("role")).toBe("tooltip");
        expect(tip.textContent).toBe(button.getAttribute("aria-label"));
        expect(tip.textContent!.length).toBeGreaterThan(0);
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(tip.id).toBeTruthy();
        expect(button.previousElementSibling === tip || button.nextElementSibling === tip).toBe(
            true,
        );
        expect(button.hasAttribute("aria-describedby")).toBe(false);
    });

    test("§7.63 pointer over the button shows it; leaving hides it", async () => {
        const { button, tip } = tipSetup();
        fire(button, "mouseenter");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
        fire(button, "mouseleave");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.64 it stays visible while the pointer is over the tooltip itself", async () => {
        const { button, tip } = tipSetup();
        fire(button, "mouseenter");
        fire(button, "mouseleave");
        fire(tip, "mouseenter");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
        fire(tip, "mouseleave");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.65 keyboard focus shows it; blur hides it", async () => {
        const { button, tip } = tipSetup();
        // jsdom has no input-modality tracking; stand in for the keyboard.
        vi.spyOn(button, "matches").mockImplementation((q) => q === ":focus-visible");
        button.focus();
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
        button.blur();
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.65 mouse-induced focus (not :focus-visible) does not show it", async () => {
        const { button, tip } = tipSetup();
        vi.spyOn(button, "matches").mockReturnValue(false);
        button.focus();
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.66 Escape dismisses it without moving focus; re-entering shows it again", async () => {
        const { button, tip } = tipSetup();
        button.focus();
        fire(button, "mouseenter");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
        button.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(button);
        fire(button, "mouseleave");
        fire(button, "mouseenter");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
    });

    test("§7.67 it is never shown while the popup is open", async () => {
        const { button, tip } = tipSetup();
        fire(button, "mouseenter");
        button.click();
        await flush();
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(tip.hasAttribute("hidden")).toBe(true);
        fire(button, "mouseenter");
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.68 hover-only tooltip: Escape on another element dismisses it; listener removed after hide/unmount", async () => {
        const addSpy = vi.spyOn(document, "addEventListener");
        const removeSpy = vi.spyOn(document, "removeEventListener");
        const keydownCalls = (spy: typeof addSpy) =>
            spy.mock.calls.filter((c) => c[0] === "keydown").length;
        const wrapper = build();
        const button = wrapper.element.querySelector(
            ".date-time-picker-button",
        ) as HTMLButtonElement;
        const tip = wrapper.element.querySelector(".date-time-picker-tooltip") as HTMLElement;
        const other = document.createElement("button");
        document.body.appendChild(other);
        other.focus();
        button.dispatchEvent(new MouseEvent("mouseenter"));
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
        expect(keydownCalls(addSpy)).toBe(1);
        const ev = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
        other.dispatchEvent(ev);
        await nextTick();
        expect(ev.defaultPrevented).toBe(false);
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(other);
        expect(keydownCalls(removeSpy)).toBe(1);
        // re-entering shows it again and adds exactly one listener again
        button.dispatchEvent(new MouseEvent("mouseleave"));
        button.dispatchEvent(new MouseEvent("mouseenter"));
        await nextTick();
        expect(tip.hasAttribute("hidden")).toBe(false);
        expect(keydownCalls(addSpy)).toBe(2);
        // unmount while visible removes the listener
        wrapper.unmount();
        expect(keydownCalls(removeSpy)).toBe(2);
        other.remove();
        addSpy.mockRestore();
        removeSpy.mockRestore();
    });
});

describe("DateTimePicker — form reset", () => {
    function inForm(props: Record<string, unknown>) {
        const form = document.createElement("form");
        document.body.appendChild(form);
        const wrapper = mount(DateTimePicker, { props: base(props), attachTo: form });
        wrappers.push(wrapper);
        return { form, wrapper };
    }

    async function typeDate(form: HTMLFormElement, text: string): Promise<void> {
        const field = form.querySelector<HTMLInputElement>(".date-time-picker-input")!;
        field.value = text;
        field.dispatchEvent(new Event("input", { bubbles: true }));
        field.dispatchEvent(new FocusEvent("blur"));
        await flush();
    }

    test("a form reset restores the initial date in the field, the model and the form", async () => {
        const { form, wrapper } = inForm({ name: "when", value: "2026-10-01" });
        await typeDate(form, "09/10/2026");
        expect(new FormData(form).get("when")).toBe("2026-10-09");

        form.reset();
        await vi.advanceTimersByTimeAsync(1);
        await flush();
        expect(wrapper.emitted("update:value")?.at(-1)).toEqual(["2026-10-01"]);
        expect(new FormData(form).get("when")).toBe("2026-10-01");
        expect(form.querySelector<HTMLInputElement>(".date-time-picker-input")!.value).toBe(
            "01 Oct 2026",
        );
    });

    test.each([1, 2])(
        "paired resets restore the original date when reset %i is cancelled",
        async (cancelled) => {
            const { form, wrapper } = inForm({ name: "when", value: "2026-10-01" });
            await typeDate(form, "09/10/2026");
            expect(new FormData(form).get("when")).toBe("2026-10-09");

            let attempt = 0;
            form.addEventListener("reset", (event) => {
                if (++attempt === cancelled) event.preventDefault();
            });
            form.reset();
            form.reset();
            await vi.advanceTimersByTimeAsync(1);
            await flush();
            expect(wrapper.emitted("update:value")?.at(-1)).toEqual(["2026-10-01"]);
            expect(new FormData(form).get("when")).toBe("2026-10-01");
            expect(form.querySelector<HTMLInputElement>(".date-time-picker-input")!.value).toBe(
                "01 Oct 2026",
            );
        },
    );

    test("a cancelled reset changes nothing", async () => {
        const { form } = inForm({ name: "when", value: "2026-10-01" });
        await typeDate(form, "09/10/2026");
        form.addEventListener("reset", (event) => event.preventDefault());
        form.reset();
        await vi.advanceTimersByTimeAsync(1);
        await flush();
        expect(new FormData(form).get("when")).toBe("2026-10-09");
    });
});

describe("DateTimePicker — worldwide equity (P17-T1 to T3)", () => {
    test("§7.90 the heading names the Gregorian month the grid shows, in any locale's own calendar", async () => {
        for (const locale of ["fa-IR", "th-TH", "ja-JP-u-ca-japanese", "ar-SA"]) {
            const wrapper = build({ locale, value: "2026-03-15" });
            await open();
            const period = periodText();
            // 2026 in ASCII or in the locale's numbering system, never 2569 (Buddhist), 1404 (Solar Hijri), 1447 (Hijri) or 令和8.
            const digits = new Intl.NumberFormat(locale, { useGrouping: false }).format(2026);
            expect(period, locale).toContain(digits);
            wrapper.unmount();
            wrappers.pop();
        }
    });

    test("§7.91 typed dates accept native digits", () => {
        expect(parseDateInput("٢٠٢٦-٠٣-١٥")).toBe("2026-03-15"); // Arabic-Indic
        expect(parseDateInput("۲۰۲۶-۰۳-۱۵")).toBe("2026-03-15"); // Persian
        expect(parseDateInput("२०२६-०३-१५")).toBe("2026-03-15"); // Devanagari
        expect(parseDateInput("২০২৬-০৩-১৫")).toBe("2026-03-15"); // Bengali
    });

    test("§7.92 typed times accept native digits and the locale's own day-period words", () => {
        expect(parseTimeInput("٠٩:٣٠")).toBe("09:30");
        expect(parseTimeInput("३:४५ pm")).toBe("15:45");
        const pm = new Intl.DateTimeFormat("ar-EG", {
            hour: "numeric",
            hourCycle: "h12",
            timeZone: "UTC",
        })
            .formatToParts(new Date(Date.UTC(2021, 4, 6, 15)))
            .find((p) => p.type === "dayPeriod")!.value;
        expect(parseTimeInput(`٣:٣٠ ${pm}`, "ar-EG")).toBe("15:30");
        expect(parseTimeInput("3:30 pm", "ar-EG")).toBe("15:30"); // am/pm stays accepted everywhere
    });

    test("§7.93 in a right-to-left layout ArrowLeft moves to the next day", async () => {
        const host = document.createElement("div");
        host.setAttribute("dir", "rtl");
        document.body.appendChild(host);
        const wrapper = mount(DateTimePicker, {
            props: base({ value: "2026-03-15" }),
            attachTo: host,
        });
        wrappers.push(wrapper);
        await open();
        const press = (key: string) =>
            grid().dispatchEvent(new KeyboardEvent("keydown", { key, bubbles: true }));
        press("ArrowLeft");
        await flush();
        expect(cursorDate()).toBe("2026-03-16");
        press("ArrowRight");
        await flush();
        expect(cursorDate()).toBe("2026-03-15");
        host.remove();
    });
});

// Date.UTC reads the year 99 as 1999 (tasks.md P65-T22).
describe("early years", () => {
    test("a year below 100 is that year", () => {
        expect(addDays("0099-01-01", 1)).toBe("0099-01-02");
        expect(daysInMonth(0, 2)).toBe(29); // 1900 has 28
        expect(weekdayOf("0099-01-01")).toBe(4); // 1999-01-01 was a Friday
    });
});

describe("P72-T3", () => {
    const submitted = () =>
        Array.from(document.querySelectorAll<HTMLInputElement>('input[type="hidden"][name]'))
            .filter((input) => !input.disabled)
            .map((input) => `${input.name}=${input.value}`);
    const both = ["date-time=2026-12-07", "date-time-time-zone=Europe/London"];

    test.each(["readonly", "disabled"] as const)(
        "locks an open dialog when %s changes and rejects late actions",
        async (lock) => {
            const onChange = vi.fn();
            const labels = { ...LABELS, timeZone: "Zone", clear: "Clear" };
            const options = {
                value: "2026-12-07",
                timeZone: "Europe/London",
                labels,
                confirmOnSelect: false,
            };
            const wrapper = build({ ...options, onChange });
            await open();
            const panel = document.querySelector<HTMLElement>(".date-time-picker-dialog")!;
            const clickDate = panel.querySelector<HTMLButtonElement>('[data-date="2026-12-15"]')!;
            const confirm = panel.querySelector<HTMLButtonElement>(".date-time-picker-confirm")!;
            const clear = panel.querySelector<HTMLButtonElement>(".date-time-picker-clear")!;
            clickDate.click();
            await flush();
            expect(panel.hidden).toBe(false);
            expect(submitted()).toEqual(both);
            await wrapper.setProps({ [lock]: true });
            expect(panel.hidden).toBe(true);
            confirm.click();
            await flush();
            clear.click();
            await flush();
            expect(onChange).not.toHaveBeenCalled();
            expect(submitted()).toEqual(lock === "disabled" ? [] : both);
            await wrapper.setProps({ [lock]: false });
            expect(submitted()).toEqual(both);
            await open();
            confirm.click();
            await flush();
            expect(onChange).not.toHaveBeenCalled();
            expect(submitted()).toEqual(both);
        },
    );

    test("§7.94 a disabled picker submits nothing, neither its date nor its time zone; read-only still submits", async () => {
        const wrapper = build({
            value: "2026-12-07",
            timeZone: "Europe/London",
            labels: { ...LABELS, timeZone: "Zone" },
        });
        await flush();
        expect(submitted()).toEqual(both);
        await wrapper.setProps({ disabled: true });
        expect(submitted()).toEqual([]);
        await wrapper.setProps({ disabled: false });
        expect(submitted()).toEqual(both);
        await wrapper.setProps({ readonly: true });
        expect(submitted()).toEqual(both);
    });
});

describe("P72-T1", () => {
    test("§7.95 a rejected typed edit fails native validation until Escape or a correction clears it", async () => {
        build({ value: "2026-12-07" });
        await flush();
        const valid = () => field().validity.valid;
        expect(valid()).toBe(true);
        field().value = "31/02/2026";
        field().dispatchEvent(new Event("input"));
        field().dispatchEvent(new Event("blur"));
        await flush();
        expect(valid()).toBe(false);
        expect(field().validationMessage).not.toBe("");
        field().dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await flush();
        expect(valid()).toBe(true);
        field().value = "32/01/2026";
        field().dispatchEvent(new Event("input"));
        field().dispatchEvent(new Event("blur"));
        await flush();
        expect(valid()).toBe(false);
        field().value = "08/12/2026";
        field().dispatchEvent(new Event("input"));
        field().dispatchEvent(new Event("blur"));
        await flush();
        expect(valid()).toBe(true);
    });
});

// A form gets what the field says, and Confirm never commits a refused day (tasks.md P98-T2, P98-T3, P98-T12).
describe("P98 form safety", () => {
    const confirm = () => document.querySelector(".date-time-picker-confirm") as HTMLButtonElement;
    /** What a form would send for the picker now, in name order: the date, then the time zone. */
    const sent = () => {
        const form = document.createElement("form");
        form.append(root().cloneNode(true));
        const data = new FormData(form);
        const name = hidden().name;
        return [data.get(name), data.get(`${name}-time-zone`)];
    };

    test("§7.110 changing a limit rechecks the date and zone before and after blur", async () => {
        const onChange = vi.fn();
        const wide = "2026-03-31";
        const tight = "2026-03-10";
        const text = "15/03/2026";
        const wrapper = build({
            value: "2026-03-01",
            timeZone: "Europe/London",
            labels: { ...LABELS, timeZone: "Time zone" },
            max: wide,
            onChange,
        });
        const limit = (max: string) => wrapper.setProps({ max });
        field().value = text;
        field().dispatchEvent(new Event("input"));
        await flush();
        const input = field();
        const both = ["2026-03-15", "Europe/London"];
        expect(sent()).toEqual(both);
        await limit(tight);
        expect(sent()).toEqual([null, null]);
        expect(input.checkValidity()).toBe(false);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
        await limit(wide);
        expect(sent()).toEqual(both);
        expect(input.checkValidity()).toBe(true);
        await limit(tight);
        field().dispatchEvent(new Event("blur"));
        await flush();
        expect(input.value).toBe(text);
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(input.checkValidity()).toBe(false);
        expect(sent()).toEqual([null, null]);
        await limit(wide);
        expect(input.checkValidity()).toBe(true);
        expect(input.hasAttribute("aria-invalid")).toBe(false);
        expect(sent()).toEqual(both);
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.110 blur rechecks a veto even when the callback identity is unchanged", async () => {
        let refused = false;
        const isDateDisabled = (day: string) => refused && day === "2026-03-15";
        const onChange = vi.fn();
        const text = "15/03/2026";
        build({ value: "2026-03-01", onChange, isDateDisabled });
        field().value = text;
        field().dispatchEvent(new Event("input"));
        await flush();
        const input = field();
        expect(sent()[0]).toBe("2026-03-15");
        refused = true;
        input.dispatchEvent(new Event("blur"));
        await flush();
        expect(sent()[0]).toBeNull();
        expect(input.checkValidity()).toBe(false);
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.110 a form gets a date as it is typed, and nothing for one that is refused", async () => {
        const onChange = vi.fn();
        build({
            value: "2026-12-07",
            timeZone: "Europe/London",
            labels: { ...LABELS, timeZone: "Time zone" },
            onChange,
        });
        expect(sent()).toEqual(["2026-12-07", "Europe/London"]);
        field().value = "08/12/2026";
        field().dispatchEvent(new Event("input"));
        await flush();
        expect(sent()).toEqual(["2026-12-08", "Europe/London"]);
        field().value = "31/02/2026";
        field().dispatchEvent(new Event("input"));
        await flush();
        expect(sent()).toEqual([null, null]);
        expect(field().validity.valid).toBe(false);
        // Not marked yet: the person is still typing.
        expect(field().getAttribute("aria-invalid")).toBeNull();
        field().value = "";
        field().dispatchEvent(new Event("input"));
        await flush();
        expect(sent()).toEqual(["", "Europe/London"]);
        expect(field().validity.valid).toBe(true);
        field().value = "31/02/2026";
        field().dispatchEvent(new Event("input"));
        await flush();
        field().dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await flush();
        expect(sent()).toEqual(["2026-12-07", "Europe/London"]);
        expect(field().validity.valid).toBe(true);
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.111 with every day blocked, Confirm says so and commits nothing", async () => {
        const onChange = vi.fn();
        build({ onChange, isDateDisabled: () => true });
        await open();
        expect(cursorDate()).toBe("2026-03-15");
        expect(confirm().getAttribute("aria-disabled")).toBe("true");
        confirm().click();
        await flush();
        expect(onChange).not.toHaveBeenCalled();
        expect(sent()[0]).toBe("");
        expect(dialog().hidden).toBe(false);
    });

    test("§7.111 a first day more than a year ahead is the day offered", async () => {
        const onChange = vi.fn();
        build({ min: "2028-01-10", onChange });
        await open();
        expect(cursorDate()).toBe("2028-01-10");
        expect(confirm().getAttribute("aria-disabled")).toBeNull();
        confirm().click();
        await flush();
        expect(onChange).toHaveBeenCalledExactlyOnceWith("2028-01-10");
    });

    test("§7.111 a day blocked since it was chosen is refused, and the value already committed stays", async () => {
        const onChange = vi.fn();
        let blocked = false;
        build({
            value: "2026-03-10",
            confirmOnSelect: false,
            onChange,
            isDateDisabled: () => blocked,
        });
        await open();
        day("2026-03-12").click();
        await flush();
        blocked = true;
        confirm().click();
        await flush();
        expect(dialog().hidden).toBe(false);
        expect(sent()[0]).toBe("2026-03-10");
        dialog().dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        await flush();
        await open();
        expect(confirm().getAttribute("aria-disabled")).toBeNull();
        confirm().click();
        await flush();
        expect(dialog().hidden).toBe(true);
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.111 a blocked day does not stop a time", async () => {
        const onChange = vi.fn();
        build({ mode: "time", labels: TIME_LABELS, onChange, isDateDisabled: () => true });
        await open();
        confirm().click();
        await flush();
        expect(onChange).toHaveBeenCalledExactlyOnceWith("10:30");
    });

    test("§7.112 keys pressed while an input method composes are left to it", async () => {
        const onChange = vi.fn();
        build({ value: "2026-12-07", onChange });
        field().value = "08/12/2026";
        field().dispatchEvent(new Event("input"));
        await flush();
        field().dispatchEvent(
            new KeyboardEvent("keydown", { key: "Enter", bubbles: true, isComposing: true }),
        );
        await flush();
        field().dispatchEvent(
            new KeyboardEvent("keydown", { key: "Escape", bubbles: true, keyCode: 229 }),
        );
        await flush();
        const editor = field();
        for (const init of [
            { key: "Enter", ctrlKey: true },
            { key: "Enter", metaKey: true },
            { key: "Escape", altKey: true },
            { key: "ArrowDown", altKey: true, ctrlKey: true },
        ]) {
            const event = new KeyboardEvent("keydown", {
                bubbles: true,
                cancelable: true,
                ...init,
            });
            editor.dispatchEvent(event);
            expect(event.defaultPrevented).toBe(false);
        }
        const cancelled = new KeyboardEvent("keydown", {
            key: "Enter",
            bubbles: true,
            cancelable: true,
        });
        cancelled.preventDefault();
        editor.dispatchEvent(cancelled);
        expect(onChange).not.toHaveBeenCalled();
        expect(field().value).toBe("08/12/2026");
        field().dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        await flush();
        expect(onChange).toHaveBeenCalledExactlyOnceWith("2026-12-08");
    });
});

describe("P72-T5", () => {
    test("§7.96 years are checked as written: 2e3 and a five-digit year are rejected, 0099 is the year 99, and only two digits pivot", () => {
        expect(parseDateInput("15/03/2e3", "en-GB")).toBeNull();
        expect(parseDateInput("15/03/20260", "en-GB")).toBeNull();
        expect(parseDateInput("15/03/0099", "en-GB")).toBe("0099-03-15");
        expect(parseDateInput("15/03/69", "en-GB")).toBe("2069-03-15");
        expect(parseDateInput("15/03/70", "en-GB")).toBe("1970-03-15");
        expect(parseDateInput("015/03/2026", "en-GB")).toBeNull();
        expect(parseDateInput("15/+3/2026", "en-GB")).toBeNull();
        expect(parseDateInput("15/03/2026", "en-GB")).toBe("2026-03-15");
        // Every date it commits passes the picker's own ISO parser.
        for (const text of ["15/03/0099", "15/03/69", "1/2/3", "29/02/2024"]) {
            const iso = parseDateInput(text, "en-GB");
            if (iso) expect(parseIsoDate(iso)).not.toBeNull();
        }
    });
});

describe("P72-T6", () => {
    test("§7.97 the picker reads back its own display text: a round trip over the label-pack locales", () => {
        const locales = [
            "ar-001",
            "bg-001",
            "bh-001",
            "bn-001",
            "cs-001",
            "cy-001",
            "da-001",
            "de-001",
            "el-001",
            "en-001",
            "es-001",
            "et-001",
            "eu-001",
            "fa-001",
            "fi-001",
            "fr-001",
            "ga-001",
            "gd-001",
            "gu-001",
            "ha-001",
            "he-001",
            "hi-001",
            "hr-001",
            "hu-001",
            "id-001",
            "is-001",
            "it-001",
            "ja-001",
            "jv-001",
            "km-001",
            "kn-001",
            "ko-001",
            "kw-001",
            "lb-001",
            "lo-001",
            "lt-001",
            "lv-001",
            "mr-001",
            "ms-001",
            "mt-001",
            "nb-001",
            "nl-001",
            "pa-001",
            "pcm-001",
            "pl-001",
            "pt-001",
            "ro-001",
            "ru-001",
            "sco-001",
            "sk-001",
            "sl-001",
            "sv-001",
            "sw-001",
            "ta-001",
            "te-001",
            "th-001",
            "tl-001",
            "tr-001",
            "uk-001",
            "ur-001",
            "vi-001",
            "wuu-001",
            "yue-001",
            "zh-001",
        ];
        for (const locale of locales) {
            for (let month = 0; month < 12; month++) {
                const iso = `2026-${String(month + 1).padStart(2, "0")}-07`;
                const shown = new Intl.DateTimeFormat(gregorian(locale), {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    timeZone: "UTC",
                }).format(new Date(Date.UTC(2026, month, 7)));
                expect([locale, shown, parseDateInput(shown, locale)]).toEqual([
                    locale,
                    shown,
                    iso,
                ]);
            }
        }
    });

    test("§7.97 the picker reads back its own display text: Dec 08, 2026 in en-US commits", async () => {
        const wrapper = build({ locale: "en-US", value: "2026-12-07" });
        expect(field().value).toBe("Dec 07, 2026");
        const input = field();
        input.value = "Dec 08, 2026";
        input.dispatchEvent(new Event("input"));
        input.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
        await flush();
        expect(wrapper.emitted("change")).toEqual([["2026-12-08"]]);
    });
});

describe("P72-T7", () => {
    test("§7.98 datetime text keeps a separate AM/PM, a literal T, noon and midnight", () => {
        expect(parseDateTimeInput("2026-12-07 4:30 PM", "en-US")).toBe("2026-12-07T16:30");
        expect(parseDateTimeInput("2026-12-07 4:30 pm", "en-GB")).toBe("2026-12-07T16:30");
        expect(parseDateTimeInput("2026-12-07T16:30", "en-GB")).toBe("2026-12-07T16:30");
        expect(parseDateTimeInput("2026-12-07 12:00 AM", "en-US")).toBe("2026-12-07T00:00");
        expect(parseDateTimeInput("2026-12-07 12:00 PM", "en-US")).toBe("2026-12-07T12:00");
        expect(parseDateTimeInput("Dec 07, 2026 4:30 PM", "en-US")).toBe("2026-12-07T16:30");
        expect(parseDateTimeInput("Dec 07, 2026, 4:30 PM", "en-US")).toBe("2026-12-07T16:30");
        expect(parseDateTimeInput("07/12/2026 09:15", "en-GB")).toBe("2026-12-07T09:15");
        // Half a value is still refused.
        expect(parseDateTimeInput("2026-12-07", "en-GB")).toBeNull();
        expect(parseDateTimeInput("4:30 PM", "en-US")).toBeNull();
        expect(parseDateTimeInput("2026-12-07 13:00 PM", "en-US")).toBeNull();
    });
});

describe("P97: limits, today, weekday and week numbers", () => {
    const LIMITED = {
        ...LABELS,
        rangeLimit: (limit: string, date: string) => `${limit} ${date}`,
    };
    const settled = flush;
    const openPicker = async () => {
        trigger().click();
        await settled();
    };
    const shortcut = (text: string) =>
        [...dialog().querySelectorAll("button")].find((b) => b.textContent?.trim() === text)!;
    const key = async (name: string, init = {}) => {
        document.activeElement?.dispatchEvent(
            new KeyboardEvent("keydown", { key: name, bubbles: true, cancelable: true, ...init }),
        );
        await settled();
    };
    const step = (name: string) =>
        document.querySelector(`.date-time-picker-${name}`) as HTMLButtonElement;
    const limit = () => document.querySelector(".date-time-picker-limit")?.textContent?.trim();
    const focused = () => (document.activeElement as HTMLElement).dataset.date;

    test.each([
        { altKey: true },
        { ctrlKey: true },
        { metaKey: true },
        { isComposing: true },
        { keyCode: 229 },
    ])("the grid and dialog leave reserved keys alone (%j)", async (flags) => {
        build({ value: "2026-03-18", confirmOnSelect: true });
        await openPicker();
        // Vue ignores a bubbling event timestamped at or before the parent listener was attached.
        await vi.advanceTimersByTimeAsync(1);
        const start = document.activeElement!;
        expect(focused()).toBe("2026-03-18");
        for (const name of ["ArrowLeft", "Home", "PageDown", "Enter", " ", "Tab", "Escape"]) {
            const event = new KeyboardEvent("keydown", {
                key: name,
                bubbles: true,
                cancelable: true,
                ...flags,
            });
            start.dispatchEvent(event);
            await settled();
            expect(event.defaultPrevented, name).toBe(false);
            expect(document.activeElement, name).toBe(start);
            expect(focused(), name).toBe("2026-03-18");
        }
        await key("ArrowRight");
        expect(focused()).toBe("2026-03-19");
    });

    test("a child can cancel calendar navigation, dismissal and focus movement", async () => {
        build({ value: "2026-03-18", confirmOnSelect: true });
        await openPicker();
        // Vue ignores a bubbling event timestamped at or before the parent listener was attached.
        await vi.advanceTimersByTimeAsync(1);
        const start = document.activeElement!;
        for (const name of ["ArrowRight", "Tab", "Escape"]) {
            start.addEventListener("keydown", (event) => event.preventDefault(), { once: true });
            await key(name);
            expect(document.activeElement).toBe(start);
            expect(focused()).toBe("2026-03-18");
        }
        await key("Escape");
        expect(document.querySelector(".date-time-picker-dialog")?.hasAttribute("hidden")).toBe(
            true,
        );
    });

    test("§7.99 a key past max or min lands on the limit, says so, and the next key still moves", async () => {
        build({
            value: "2026-03-18",
            min: "2026-03-10",
            max: "2026-03-25",
            labels: LIMITED,
        });
        await openPicker();
        expect(limit()).toBe("");
        for (const [name, init] of [
            ["PageDown", {}],
            ["PageDown", { shiftKey: true }],
        ] as const) {
            await key(name, init);
            expect([focused(), periodText(), limit()]).toEqual([
                "2026-03-25",
                "March 2026",
                "max 2026-03-25",
            ]);
            await key("ArrowLeft");
            expect([focused(), limit()]).toEqual(["2026-03-24", ""]);
        }
        await key("PageUp");
        expect([focused(), limit()]).toEqual(["2026-03-10", "min 2026-03-10"]);
        await key("ArrowUp");
        expect(focused()).toBe("2026-03-10");
        await key("ArrowRight");
        expect(focused()).toBe("2026-03-11");
    });

    test("§7.99 a value outside the limits does not strand the keyboard", async () => {
        build({ value: "2025-01-05", min: "2026-03-10" });
        await openPicker();
        expect(focused()).toBe("2025-01-05");
        await key("ArrowRight");
        expect(focused()).toBe("2026-03-10");
    });

    test("§7.100 a step button at its limit is aria-disabled, keeps focus and does not move", async () => {
        build({
            value: "2026-03-18",
            min: "2026-02-10",
            max: "2026-03-25",
            labels: LIMITED,
        });
        await openPicker();
        for (const name of ["next-month", "next-year"])
            expect(step(name).getAttribute("aria-disabled"), name).toBe("true");
        for (const name of ["previous-month", "previous-year", "next-day", "previous-day"])
            expect(step(name).getAttribute("aria-disabled"), name).toBeNull();
        step("next-month").focus();
        step("next-month").click();
        await settled();
        expect(document.activeElement).toBe(step("next-month"));
        expect(step("next-month").disabled).toBe(false);
        expect([periodText(), cursorDate(), limit()]).toEqual([
            "March 2026",
            "2026-03-18",
            "max 2026-03-25",
        ]);
        // A year back goes as far as the first allowed date, and no further.
        step("previous-year").focus();
        step("previous-year").click();
        await settled();
        expect([periodText(), cursorDate()]).toEqual(["February 2026", "2026-02-10"]);
        expect(step("previous-day").getAttribute("aria-disabled")).toBe("true");
    });

    test("§7.99 the limits hold in another calendar", async () => {
        build({ value: "2026-03-18", max: "2026-03-25", calendar: "persian" });
        await openPicker();
        await key("PageDown");
        expect(focused()).toBe("2026-03-25");
        await key("ArrowLeft");
        expect(focused()).toBe("2026-03-24");
    });

    test("§7.101 today is the consumer's: the marked day, the opening month and the shortcuts", async () => {
        const onChange = vi.fn();
        build({
            today: "2026-04-02",
            shortcuts: [{ id: "tomorrow", label: "Tomorrow", days: 1 }],
            onChange,
        });
        await openPicker();
        expect(periodText()).toBe("April 2026");
        expect(day("2026-04-02").getAttribute("aria-current")).toBe("date");
        expect(document.querySelectorAll('[aria-current="date"]')).toHaveLength(1);
        shortcut("Tomorrow").click();
        await settled();
        expect(onChange).toHaveBeenCalledWith("2026-04-03");
    });

    test("§7.102 firstDayOfWeek takes 7 for Sunday, as ISO 8601 does, as well as 0", async () => {
        const first = async (firstDayOfWeek: number) => {
            const wrapper = build({ value: "2026-03-18", firstDayOfWeek });
            await openPicker();
            const dates = days().map((d) => d.dataset.date);
            const heading = document
                .querySelector(".date-time-picker-weekday")
                ?.getAttribute("abbr");
            await key("Home");
            const home = focused();
            wrapper.unmount();
            return { dates, heading, home };
        };
        const seven = await first(7);
        expect(seven).toEqual(await first(0));
        expect([seven.heading, seven.home]).toEqual(["Sunday", "2026-03-15"]);
    });

    test("§7.103 a week number is named by the consumer, and the row's Thursday decides it", async () => {
        for (const firstDayOfWeek of [0, 1, 6]) {
            const wrapper = build({
                value: "2026-01-07",
                firstDayOfWeek,
                showWeekNumbers: true,
                labels: { ...LABELS, week: "Wk", weekNumber: (n: number) => `Week ${n}` },
            });
            await openPicker();
            const row = day("2026-01-08").closest("tr") as HTMLElement;
            const header = row.querySelector(".date-time-picker-week") as HTMLElement;
            expect([header.textContent?.trim(), header.getAttribute("aria-label")]).toEqual([
                "2",
                "Week 2",
            ]);
            wrapper.unmount();
        }
    });

    const JUMP = { ...LIMITED, month: "Month", year: "Year" };
    const select = (name: string) => {
        const label = [...dialog().querySelectorAll("label")].find(
            (l) => l.textContent?.trim() === name,
        );
        if (!label) throw new Error(`no label ${name}`);
        return document.getElementById(label.htmlFor) as HTMLSelectElement;
    };
    const change = (el: HTMLSelectElement, value: string) => {
        el.value = value;
        el.dispatchEvent(new Event("change", { bubbles: true }));
    };
    const options = (name: string) => [...select(name).options].map((o) => o.text);
    const choose = async (name: string, text: string) => {
        const value = [...select(name).options].find((o) => o.text === text)!.value;
        change(select(name), value);
        await settled();
    };

    test("§7.104 the month and year selects are opt-in, show the month on screen and go straight to another", async () => {
        const wrapper = build({ value: "2026-03-31" });
        await openPicker();
        expect(document.querySelector(".date-time-picker-month-year")).toBeNull();
        wrapper.unmount();

        const onChange = vi.fn();
        build({ value: "2026-03-31", labels: JUMP, onChange });
        await openPicker();
        expect(options("Month")).toHaveLength(12);
        expect(options("Year")).toHaveLength(201);
        expect(select("Month").selectedOptions[0].text).toBe("March");
        expect(select("Year").selectedOptions[0].text).toBe("2026");
        select("Year").focus();
        await choose("Year", "1954");
        await choose("Month", "February");
        expect([periodText(), cursorDate()]).toEqual(["February 1954", "1954-02-28"]);
        expect(document.activeElement).toBe(select("Year"));
        expect(select("Year").selectedOptions[0].text).toBe("1954");
        // The step buttons and the selects agree, and nothing is chosen until a day is.
        step("previous-month").click();
        await settled();
        expect(select("Month").selectedOptions[0].text).toBe("January");
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.105 the selects stay within min and max", async () => {
        build({
            value: "2025-06-20",
            min: "2024-11-10",
            max: "2026-03-25",
            labels: JUMP,
        });
        await openPicker();
        expect(options("Year")).toEqual(["2024", "2025", "2026"]);
        // June is past the last day in 2026, so the limit is where it lands, and the limit is said.
        await choose("Year", "2026");
        expect([periodText(), cursorDate(), limit()]).toEqual([
            "March 2026",
            "2026-03-25",
            "max 2026-03-25",
        ]);
        const open2026 = [...select("Month").options].filter((o) => !o.disabled);
        expect(open2026.map((o) => o.text)).toEqual(["January", "February", "March"]);
    });

    test("§7.109 each Tab goes to the next control, passing one that cannot take focus, whichever the browser would skip", async () => {
        build({ value: "2026-03-18T09:00", mode: "datetime", labels: TIME_LABELS });
        await openPicker();
        // Vue skips a listener attached in the same millisecond as the event, and this clock stands still.
        vi.advanceTimersByTime(1);
        const box = document.querySelector<HTMLElement>('[role="dialog"]')!;
        // A step button an app hides in its CSS refuses focus.
        const unseen = box.querySelector<HTMLElement>(".date-time-picker-next-week")!;
        unseen.focus = () => {};
        const controls = [
            ...box.querySelectorAll<HTMLElement>('button:not([tabindex="-1"]), select'),
        ].filter((el) => el !== unseen);
        const tab = async (shiftKey: boolean) => {
            const event = new KeyboardEvent("keydown", {
                key: "Tab",
                shiftKey,
                bubbles: true,
                cancelable: true,
            });
            document.activeElement!.dispatchEvent(event);
            await settled();
            expect(event.defaultPrevented).toBe(true);
            return document.activeElement as HTMLElement;
        };
        const start = controls.indexOf(document.activeElement as HTMLElement);
        expect(start).toBeGreaterThan(-1);
        const n = controls.length;
        for (let i = 1; i <= n + 1; i++) expect(await tab(false)).toBe(controls[(start + i) % n]);
        for (let i = n; i >= -1; i--) expect(await tab(true)).toBe(controls[(start + i + n) % n]);
    });

    test("§7.106 the selects follow the picker's calendar, and a leap month finds its place", async () => {
        build({ value: "2024-02-15", calendar: "hebrew", labels: JUMP });
        await openPicker();
        // 5784 has thirteen months. Adar I has no namesake in 5785, so its place is used.
        expect(options("Month")).toHaveLength(13);
        expect(select("Month").selectedOptions[0].text).toBe("Adar I");
        change(select("Year"), select("Year").options[select("Year").selectedIndex + 1].value);
        await settled();
        expect(options("Month")).toHaveLength(12);
        expect(select("Month").selectedOptions[0].text).toBe("Adar");
    });
});
