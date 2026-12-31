import { Component } from "@angular/core";
import { ComponentFixture, TestBed } from "@angular/core/testing";
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
    CALENDAR,
    DateTimePicker,
    DateTimePickerIcon,
    type DateTimePickerLabels,
    type DateTimeShortcut,
    type ShortcutEvent,
} from "./date-time-picker.component";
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
const LABELS: DateTimePickerLabels = {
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

const TIME_LABELS: DateTimePickerLabels = {
    ...LABELS,
    hour: "Hr",
    minute: "Min",
    meridiem: "Half",
};

/** A fixed "today" so grid contents are deterministic. 2026-03-15, a Sunday. */
const TODAY = new Date(2026, 2, 15, 10, 30);

/** Resolve on the next macrotask; only `Date` is faked, so real timers run. */
function flush(): Promise<void> {
    return new Promise((r) => setTimeout(r, 0));
}

/** Fixtures created by a test, destroyed after it so listeners unwind. */
let fixtures: ComponentFixture<unknown>[] = [];

/** Create + render a DateTimePicker with the supplied inputs. */
function mount(inputs: Record<string, unknown> = {}): ComponentFixture<DateTimePicker> {
    const fixture = TestBed.createComponent(DateTimePicker);
    fixture.componentRef.setInput("label", "Pick a date");
    fixture.componentRef.setInput("labels", LABELS);
    fixture.componentRef.setInput("locale", "en-GB");
    for (const [key, value] of Object.entries(inputs)) {
        fixture.componentRef.setInput(key, value);
    }
    fixture.detectChanges();
    fixtures.push(fixture);
    return fixture;
}

function q<T extends Element>(fixture: ComponentFixture<unknown>, sel: string): T {
    return fixture.nativeElement.querySelector(sel) as T;
}

function qa<T extends Element>(fixture: ComponentFixture<unknown>, sel: string): T[] {
    return Array.from(fixture.nativeElement.querySelectorAll(sel)) as T[];
}

const root = (fixture: ComponentFixture<unknown>) => q<HTMLElement>(fixture, ".date-time-picker");
const trigger = (fixture: ComponentFixture<unknown>) =>
    q<HTMLButtonElement>(fixture, ".date-time-picker-button");
const dialog = (fixture: ComponentFixture<unknown>) =>
    q<HTMLElement>(fixture, ".date-time-picker-dialog");
const grid = (fixture: ComponentFixture<unknown>) =>
    q<HTMLElement>(fixture, ".date-time-picker-calendar");
const field = (fixture: ComponentFixture<unknown>) =>
    q<HTMLInputElement>(fixture, ".date-time-picker-input");
const hidden = (fixture: ComponentFixture<unknown>) =>
    q<HTMLInputElement>(fixture, 'input[type="hidden"]');
const days = (fixture: ComponentFixture<unknown>) =>
    qa<HTMLButtonElement>(fixture, ".date-time-picker-day");
const day = (fixture: ComponentFixture<unknown>, iso: string) =>
    q<HTMLButtonElement>(fixture, `[data-date="${iso}"]`);
const cursorDate = (fixture: ComponentFixture<unknown>) =>
    days(fixture).find((d) => d.getAttribute("tabindex") === "0")?.dataset.date ?? "";
const periodText = (fixture: ComponentFixture<unknown>) =>
    q<HTMLElement>(fixture, ".date-time-picker-period").textContent?.trim() ?? "";

/** Dispatch a bubbling click and re-render. */
function click(fixture: ComponentFixture<unknown>, target: HTMLElement): void {
    target.dispatchEvent(new MouseEvent("click", { bubbles: true }));
    fixture.detectChanges();
}

/** Click an element, let queued microtasks settle, and re-render. */
async function clickSettled(
    fixture: ComponentFixture<unknown>,
    target: HTMLElement,
): Promise<void> {
    click(fixture, target);
    await flush();
    fixture.detectChanges();
}

/** Dispatch a keydown and re-render. */
function keydown(
    fixture: ComponentFixture<unknown>,
    target: HTMLElement,
    key: string,
    opts: KeyboardEventInit = {},
): void {
    target.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...opts }),
    );
    fixture.detectChanges();
}

/** Keydown, let queued microtasks settle, and re-render. */
async function keydownSettled(
    fixture: ComponentFixture<unknown>,
    target: HTMLElement,
    key: string,
    opts: KeyboardEventInit = {},
): Promise<void> {
    keydown(fixture, target, key, opts);
    await flush();
    fixture.detectChanges();
}

/** Type into a field and fire its input event. */
function typeInto(
    fixture: ComponentFixture<unknown>,
    target: HTMLInputElement,
    value: string,
): void {
    target.value = value;
    target.dispatchEvent(new Event("input", { bubbles: true }));
    fixture.detectChanges();
}

async function blurSettled(fixture: ComponentFixture<unknown>, target: HTMLElement): Promise<void> {
    target.dispatchEvent(new FocusEvent("blur"));
    await flush();
    fixture.detectChanges();
}

/** Open the dialog and let its focus microtask settle. */
async function open(fixture: ComponentFixture<unknown>): Promise<void> {
    await clickSettled(fixture, trigger(fixture));
}

beforeEach(() => {
    // Only `Date` is faked, so `setTimeout`/`queueMicrotask` still run for
    // real — `flush()` above depends on that.
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(TODAY);
});

afterEach(() => {
    for (const fixture of fixtures) fixture.destroy();
    fixtures = [];
    vi.useRealTimers();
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
        // The same digits mean different days in the two locales, and that is
        // the entire point of deriving the order from Intl.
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

@Component({
    standalone: true,
    imports: [DateTimePicker],
    template: `
    <lily-date-time-picker
      data-testid="dtp"
      label="Pick a date"
      [labels]="labels"
      mode="datetime"
    />
  `,
})
class HostAttrHost {
    readonly labels = TIME_LABELS;
}

describe("DateTimePicker — markup", () => {
    test("§7.10 trigger wires aria-haspopup, aria-expanded and aria-controls", () => {
        const fixture = mount();
        const button = trigger(fixture);
        expect(button.getAttribute("aria-haspopup")).toBe("dialog");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        const controlled = fixture.nativeElement.querySelector(
            `#${button.getAttribute("aria-controls")}`,
        );
        expect(controlled?.getAttribute("role")).toBe("dialog");
        expect(controlled?.getAttribute("aria-modal")).toBe("true");
    });

    test("§7.10 the glyph is rendered and hidden from assistive technology", () => {
        const fixture = mount();
        const icon = q<HTMLElement>(fixture, ".date-time-picker-icon");
        expect(icon).toBeTruthy();
        expect(icon.getAttribute("aria-hidden")).toBe("true");
        // U+1F4C5 CALENDAR, with the text-presentation selector.
        expect(icon.textContent).toBe("📅︎");
        expect(CALENDAR).toBe("📅︎");
    });

    test("§7.11 aria-label names both the trigger and the dialog", () => {
        const fixture = mount({ label: "Appointment date" });
        expect(trigger(fixture).getAttribute("aria-label")).toBe("Appointment date");
        expect(dialog(fixture).getAttribute("aria-label")).toBe("Appointment date");
    });

    test("§7.12 the hidden input carries the ISO value, the field the display", () => {
        const fixture = mount({ name: "appointment", value: "2026-03-15" });
        expect(hidden(fixture).getAttribute("name")).toBe("appointment");
        expect(hidden(fixture).value).toBe("2026-03-15");
        // The visible field is localised and, critically, has no `name`:
        // posting a display string next to the ISO value is how a backend
        // ends up guessing.
        expect(field(fixture).value).toContain("2026");
        expect(field(fixture).hasAttribute("name")).toBe(false);
    });

    test("§7.13 the dialog is hidden until the trigger is activated", async () => {
        const fixture = mount();
        expect(dialog(fixture).hasAttribute("hidden")).toBe(true);
        await open(fixture);
        expect(dialog(fixture).hasAttribute("hidden")).toBe(false);
        expect(trigger(fixture).getAttribute("aria-expanded")).toBe("true");
    });

    test("§7.14 the grid is 6 x 7 with data-outside on adjacent-month days", async () => {
        const fixture = mount({ value: "2026-03-15" });
        await open(fixture);
        expect(qa(fixture, "tbody tr")).toHaveLength(6);
        expect(days(fixture)).toHaveLength(42);
        // March 2026 starts on a Sunday; with a Monday-first grid the six
        // preceding days come from February.
        expect(day(fixture, "2026-02-23")?.hasAttribute("data-outside")).toBe(true);
        expect(day(fixture, "2026-03-15")?.hasAttribute("data-outside")).toBe(false);
    });

    test("§7.15 exactly one day is tabbable (roving tabindex)", async () => {
        const fixture = mount({ value: "2026-03-15" });
        await open(fixture);
        const tabbable = days(fixture).filter((d) => d.getAttribute("tabindex") === "0");
        expect(tabbable).toHaveLength(1);
        expect(tabbable[0].dataset.date).toBe("2026-03-15");
    });

    test("§7.16 an attribute on the host tag lands on the host; data-mode reflects mode", () => {
        const fixture = TestBed.createComponent(HostAttrHost);
        fixture.detectChanges();
        fixtures.push(fixture);
        const host = fixture.nativeElement.querySelector("lily-date-time-picker");
        expect(host.getAttribute("data-testid")).toBe("dtp");
        expect(root(fixture).getAttribute("data-mode")).toBe("datetime");
    });

    test("§7.17 today carries data-today and aria-current", async () => {
        const fixture = mount();
        await open(fixture);
        const todayCell = day(fixture, "2026-03-15");
        expect(todayCell.hasAttribute("data-today")).toBe(true);
        expect(todayCell.getAttribute("aria-current")).toBe("date");
    });
});

// =====================================================================
// §7.18–§7.23 — selection and commit
// =====================================================================

describe("DateTimePicker — commit and discard", () => {
    test("§7.18 clicking a day in date mode commits, notifies and closes", async () => {
        const fixture = mount({ value: "2026-03-15" });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        await open(fixture);
        await clickSettled(fixture, day(fixture, "2026-03-20"));
        expect(changed).toHaveBeenCalledWith("2026-03-20");
        expect(hidden(fixture).value).toBe("2026-03-20");
        expect(dialog(fixture).hasAttribute("hidden")).toBe(true);
    });

    test("§7.19 with confirmOnSelect false, only Confirm commits", async () => {
        const fixture = mount({ value: "2026-03-15", confirmOnSelect: false });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        await open(fixture);
        await clickSettled(fixture, day(fixture, "2026-03-20"));
        expect(changed).not.toHaveBeenCalled();
        expect(hidden(fixture).value).toBe("2026-03-15");

        await clickSettled(fixture, q(fixture, ".date-time-picker-confirm"));
        expect(changed).toHaveBeenCalledWith("2026-03-20");
        expect(hidden(fixture).value).toBe("2026-03-20");
    });

    test("§7.20 Cancel closes without changing the value", async () => {
        const fixture = mount({ value: "2026-03-15", confirmOnSelect: false });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        await open(fixture);
        await clickSettled(fixture, day(fixture, "2026-03-20"));
        await clickSettled(fixture, q(fixture, ".date-time-picker-cancel"));
        expect(changed).not.toHaveBeenCalled();
        expect(hidden(fixture).value).toBe("2026-03-15");
        expect(dialog(fixture).hasAttribute("hidden")).toBe(true);
    });

    test("§7.21 Escape closes without changing the value", async () => {
        const fixture = mount({ value: "2026-03-15", confirmOnSelect: false });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        await open(fixture);
        await clickSettled(fixture, day(fixture, "2026-03-20"));
        await keydownSettled(fixture, dialog(fixture), "Escape");
        expect(changed).not.toHaveBeenCalled();
        expect(hidden(fixture).value).toBe("2026-03-15");
        expect(dialog(fixture).hasAttribute("hidden")).toBe(true);
    });

    test("§7.22 the clear button renders only when labelled, and commits empty", async () => {
        const fixture = mount({ value: "2026-03-15" });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        await open(fixture);
        expect(q(fixture, ".date-time-picker-clear")).toBeNull();
        fixture.destroy();
        fixtures = fixtures.filter((f) => f !== fixture);

        const fixture2 = mount({
            value: "2026-03-15",
            labels: { ...LABELS, clear: "Wipe" },
        });
        const changed2 = vi.fn();
        fixture2.componentInstance.change.subscribe(changed2);
        await open(fixture2);
        await clickSettled(fixture2, q(fixture2, ".date-time-picker-clear"));
        expect(changed2).toHaveBeenCalledWith("");
        expect(hidden(fixture2).value).toBe("");
    });

    test("§7.23 change does not fire when the value is unchanged", async () => {
        const fixture = mount({ value: "2026-03-15" });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        await open(fixture);
        await clickSettled(fixture, day(fixture, "2026-03-15"));
        expect(changed).not.toHaveBeenCalled();
    });
});

// =====================================================================
// §7.24–§7.28 — keyboard
// =====================================================================

describe("DateTimePicker — keyboard", () => {
    async function openAt(
        iso = "2026-03-15",
        extra: Record<string, unknown> = {},
    ): Promise<ComponentFixture<DateTimePicker>> {
        const fixture = mount({ value: iso, ...extra });
        await open(fixture);
        return fixture;
    }

    test("§7.24 arrows move the cursor by a day and by a week", async () => {
        const fixture = await openAt();
        await keydownSettled(fixture, grid(fixture), "ArrowRight");
        expect(cursorDate(fixture)).toBe("2026-03-16");
        await keydownSettled(fixture, grid(fixture), "ArrowLeft");
        expect(cursorDate(fixture)).toBe("2026-03-15");
        await keydownSettled(fixture, grid(fixture), "ArrowDown");
        expect(cursorDate(fixture)).toBe("2026-03-22");
        await keydownSettled(fixture, grid(fixture), "ArrowUp");
        expect(cursorDate(fixture)).toBe("2026-03-15");
    });

    test("§7.25 Home and End reach the ends of the week, per firstDayOfWeek", async () => {
        // 2026-03-18 is a Wednesday. Monday-first: Home → 16th, End → 22nd.
        const fixture = await openAt("2026-03-18");
        await keydownSettled(fixture, grid(fixture), "Home");
        expect(cursorDate(fixture)).toBe("2026-03-16");
        await keydownSettled(fixture, grid(fixture), "End");
        expect(cursorDate(fixture)).toBe("2026-03-22");
    });

    test("§7.25 Home respects a Sunday-first week", async () => {
        const fixture = await openAt("2026-03-18", { locale: "en-US" });
        await keydownSettled(fixture, grid(fixture), "Home");
        expect(cursorDate(fixture)).toBe("2026-03-15");
    });

    test("§7.26 PageUp and PageDown page the month; Shift pages the year", async () => {
        const fixture = await openAt();
        await keydownSettled(fixture, grid(fixture), "PageDown");
        expect(cursorDate(fixture)).toBe("2026-04-15");
        await keydownSettled(fixture, grid(fixture), "PageUp");
        expect(cursorDate(fixture)).toBe("2026-03-15");
        await keydownSettled(fixture, grid(fixture), "PageDown", {
            shiftKey: true,
        });
        expect(cursorDate(fixture)).toBe("2027-03-15");
        await keydownSettled(fixture, grid(fixture), "PageUp", { shiftKey: true });
        expect(cursorDate(fixture)).toBe("2026-03-15");
    });

    test("§7.26 paging into a shorter month clamps the cursor day", async () => {
        const fixture = await openAt("2026-01-31");
        await keydownSettled(fixture, grid(fixture), "PageDown");
        expect(cursorDate(fixture)).toBe("2026-02-28");
    });

    test("§7.27 Enter on the grid selects the cursor's day", async () => {
        const fixture = mount({ value: "2026-03-15" });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        await open(fixture);
        await keydownSettled(fixture, grid(fixture), "ArrowRight");
        await keydownSettled(fixture, grid(fixture), "Enter");
        expect(changed).toHaveBeenCalledWith("2026-03-16");
    });

    test("§7.28 Alt+ArrowDown on the field opens the dialog", async () => {
        const fixture = mount();
        expect(dialog(fixture).hasAttribute("hidden")).toBe(true);
        await keydownSettled(fixture, field(fixture), "ArrowDown", {
            altKey: true,
        });
        expect(dialog(fixture).hasAttribute("hidden")).toBe(false);
    });
});

// =====================================================================
// §7.29–§7.33 — range, vetoes, shortcuts
// =====================================================================

describe("DateTimePicker — constraints and shortcuts", () => {
    test("§7.29 days outside min/max are aria-disabled, not disabled", async () => {
        const fixture = mount({
            value: "2026-03-15",
            min: "2026-03-10",
            max: "2026-03-20",
        });
        await open(fixture);
        expect(day(fixture, "2026-03-09").getAttribute("aria-disabled")).toBe("true");
        expect(day(fixture, "2026-03-10").hasAttribute("aria-disabled")).toBe(false);
        expect(day(fixture, "2026-03-20").hasAttribute("aria-disabled")).toBe(false);
        expect(day(fixture, "2026-03-21").getAttribute("aria-disabled")).toBe("true");
        // aria-disabled, not the `disabled` attribute: a vetoed day must
        // stay focusable so the roving cursor can land on it and a screen
        // reader can announce it as unavailable.
        expect(day(fixture, "2026-03-09").hasAttribute("disabled")).toBe(false);
        // And the consumer's CSS hook rides along.
        expect(day(fixture, "2026-03-09").hasAttribute("data-disabled")).toBe(true);
        expect(day(fixture, "2026-03-10").hasAttribute("data-disabled")).toBe(false);
    });

    test("§7.30 isDateDisabled vetoes individual days", async () => {
        // A weekends-closed clinic.
        const isDateDisabled = (iso: string) => weekdayOf(iso) === 0 || weekdayOf(iso) === 6;
        const fixture = mount({ value: "2026-03-16", isDateDisabled });
        await open(fixture);
        expect(day(fixture, "2026-03-21").getAttribute("aria-disabled")).toBe("true"); // Saturday
        expect(day(fixture, "2026-03-22").getAttribute("aria-disabled")).toBe("true"); // Sunday
        expect(day(fixture, "2026-03-23").hasAttribute("aria-disabled")).toBe(false); // Monday
    });

    test("§7.31 clicking a disabled day does not commit", async () => {
        const fixture = mount({ value: "2026-03-15", max: "2026-03-16" });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        await open(fixture);
        await clickSettled(fixture, day(fixture, "2026-03-25"));
        expect(changed).not.toHaveBeenCalled();
    });

    test("§7.32 a shortcut moves the selection and reports its id", async () => {
        const shortcuts: DateTimeShortcut[] = [
            { id: "today", label: "Heddiw", days: 0 },
            { id: "two-weeks", label: "+2", days: 14 },
            { id: "next-month", label: "+1m", months: 1 },
        ];
        const fixture = mount({ value: "2026-03-15", shortcuts });
        const changed = vi.fn();
        const shortcutFired = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        fixture.componentInstance.shortcut.subscribe(shortcutFired);
        await open(fixture);
        const twoWeeks = qa<HTMLButtonElement>(fixture, ".date-time-picker-shortcut").find(
            (b) => b.textContent?.trim() === "+2",
        )!;
        await clickSettled(fixture, twoWeeks);
        expect(shortcutFired).toHaveBeenCalledWith({
            id: "two-weeks",
            isoDate: "2026-03-29",
        } satisfies ShortcutEvent);
        expect(changed).toHaveBeenCalledWith("2026-03-29");
    });

    test("§7.32 a month shortcut uses calendar months, not 30 days", async () => {
        const fixture = mount({
            value: "2026-03-15",
            shortcuts: [{ id: "m", label: "+1m", months: 1 }],
        });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        await open(fixture);
        await clickSettled(fixture, q(fixture, ".date-time-picker-shortcut"));
        expect(changed).toHaveBeenCalledWith("2026-04-15");
    });

    test("§7.33 a shortcut resolving to a blocked date does nothing", async () => {
        const fixture = mount({
            value: "2026-03-15",
            max: "2026-03-20",
            shortcuts: [{ id: "far", label: "+4w", days: 28 }],
        });
        const changed = vi.fn();
        const shortcutFired = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        fixture.componentInstance.shortcut.subscribe(shortcutFired);
        await open(fixture);
        await clickSettled(fixture, q(fixture, ".date-time-picker-shortcut"));
        expect(shortcutFired).not.toHaveBeenCalled();
        expect(changed).not.toHaveBeenCalled();
    });
});

// =====================================================================
// §7.34–§7.39 — typed input
// =====================================================================

describe("DateTimePicker — typed input", () => {
    test("§7.34 typing an ISO date and blurring commits it", async () => {
        const fixture = mount();
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        typeInto(fixture, field(fixture), "2026-03-15");
        await blurSettled(fixture, field(fixture));
        expect(changed).toHaveBeenCalledWith("2026-03-15");
        expect(hidden(fixture).value).toBe("2026-03-15");
    });

    test("§7.35 typing a locale-ordered numeric date commits the right day", async () => {
        const fixture = mount({ locale: "en-GB" });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        typeInto(fixture, field(fixture), "03/04/2026");
        await keydownSettled(fixture, field(fixture), "Enter");
        expect(changed).toHaveBeenCalledWith("2026-04-03");
    });

    test("§7.36 unparseable text marks the field invalid and does not commit", async () => {
        const fixture = mount({ value: "2026-03-15" });
        const changed = vi.fn();
        const invalidInput = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        fixture.componentInstance.invalidInput.subscribe(invalidInput);
        typeInto(fixture, field(fixture), "sometime soon");
        await blurSettled(fixture, field(fixture));
        expect(invalidInput).toHaveBeenCalledWith("sometime soon");
        expect(changed).not.toHaveBeenCalled();
        expect(field(fixture).getAttribute("aria-invalid")).toBe("true");
        // The text the user typed stays put: silently reverting it is how
        // someone submits a form still believing they changed the date.
        expect(field(fixture).value).toBe("sometime soon");
        expect(hidden(fixture).value).toBe("2026-03-15");
    });

    test("§7.37 text parsing to an out-of-range date is rejected the same way", async () => {
        const fixture = mount({ value: "2026-03-15", max: "2026-03-20" });
        const changed = vi.fn();
        const invalidInput = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        fixture.componentInstance.invalidInput.subscribe(invalidInput);
        typeInto(fixture, field(fixture), "2026-12-25");
        await blurSettled(fixture, field(fixture));
        expect(invalidInput).toHaveBeenCalledWith("2026-12-25");
        expect(changed).not.toHaveBeenCalled();
        expect(field(fixture).getAttribute("aria-invalid")).toBe("true");
    });

    test("§7.38 clearing the field commits an empty value", async () => {
        const fixture = mount({ value: "2026-03-15" });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        typeInto(fixture, field(fixture), "");
        await blurSettled(fixture, field(fixture));
        expect(changed).toHaveBeenCalledWith("");
        expect(hidden(fixture).value).toBe("");
    });

    test("§7.39 a parseInput input overrides the built-in parser", async () => {
        const fixture = mount({
            parseInput: (text: string) => (text === "xmas" ? "2026-12-25" : null),
        });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        typeInto(fixture, field(fixture), "xmas");
        await blurSettled(fixture, field(fixture));
        expect(changed).toHaveBeenCalledWith("2026-12-25");
    });
});

// =====================================================================
// §7.40–§7.44 — time and datetime
// =====================================================================

describe("DateTimePicker — time and datetime", () => {
    test("§7.40 time mode renders hour and minute selects and no grid", async () => {
        const fixture = mount({
            mode: "time",
            labels: TIME_LABELS,
            value: "09:30",
        });
        await open(fixture);
        expect(q(fixture, ".date-time-picker-calendar")).toBeNull();
        const hour = q<HTMLSelectElement>(fixture, ".date-time-picker-hour");
        const minute = q<HTMLSelectElement>(fixture, ".date-time-picker-minute");
        expect(hour.value).toBe("9");
        expect(minute.value).toBe("30");
    });

    test("§7.41 minuteStep controls the minute options", async () => {
        const fixture = mount({
            mode: "time",
            labels: TIME_LABELS,
            value: "09:30",
            minuteStep: 15,
        });
        await open(fixture);
        const options = qa<HTMLOptionElement>(fixture, ".date-time-picker-minute option").map(
            (o) => o.textContent,
        );
        expect(options).toEqual(["00", "15", "30", "45"]);
    });

    test("§7.42 datetime mode renders both the grid and the time selects", async () => {
        const fixture = mount({
            mode: "datetime",
            labels: TIME_LABELS,
            value: "2026-03-15T09:30",
        });
        await open(fixture);
        expect(q(fixture, ".date-time-picker-calendar")).not.toBeNull();
        expect(q(fixture, ".date-time-picker-hour")).not.toBeNull();
    });

    test("§7.43 datetime commits date and time together", async () => {
        const fixture = mount({
            mode: "datetime",
            labels: TIME_LABELS,
            value: "2026-03-15T09:30",
        });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        await open(fixture);
        // In datetime mode a day click is pending only — the user still has a
        // time to set.
        await clickSettled(fixture, day(fixture, "2026-03-20"));
        expect(changed).not.toHaveBeenCalled();
        await clickSettled(fixture, q(fixture, ".date-time-picker-confirm"));
        expect(changed).toHaveBeenCalledWith("2026-03-20T09:30");
    });

    test("§7.44 hour12 renders a meridiem select labelled by the locale", async () => {
        const fixture = mount({
            mode: "time",
            labels: TIME_LABELS,
            value: "13:30",
            hour12: true,
            locale: "en-US",
        });
        await open(fixture);
        const meridiem = q<HTMLSelectElement>(fixture, ".date-time-picker-meridiem");
        expect(meridiem).not.toBeNull();
        expect(meridiem.value).toBe("pm");
        const labels = Array.from(meridiem.options).map((o) => o.textContent);
        // Whatever en-US calls them — the point is that neither string is
        // hardcoded in the component.
        expect(labels).toHaveLength(2);
        expect(labels[0]).not.toBe(labels[1]);
        // A 12-hour clock shows 1-12, not 13.
        const hourLabels = qa<HTMLOptionElement>(fixture, ".date-time-picker-hour option").map(
            (o) => o.textContent,
        );
        expect(hourLabels).toContain("1");
        expect(hourLabels).not.toContain("13");
    });
});

// =====================================================================
// §7.45–§7.48 — locale
// =====================================================================

describe("DateTimePicker — locale", () => {
    test("§7.45 weekday headings start on Monday for en-GB, Sunday for en-US", async () => {
        const gbFixture = mount({ locale: "en-GB", value: "2026-03-15" });
        await open(gbFixture);
        const gb = qa<HTMLElement>(gbFixture, ".date-time-picker-weekday").map((th) =>
            th.getAttribute("abbr"),
        );
        expect(gb[0]).toBe("Monday");

        const usFixture = mount({ locale: "en-US", value: "2026-03-15" });
        await open(usFixture);
        const us = qa<HTMLElement>(usFixture, ".date-time-picker-weekday").map((th) =>
            th.getAttribute("abbr"),
        );
        expect(us[0]).toBe("Sunday");
    });

    test("§7.46 firstDayOfWeek overrides the locale", async () => {
        const fixture = mount({
            locale: "en-GB",
            firstDayOfWeek: 0,
            value: "2026-03-15",
        });
        await open(fixture);
        const first = q<HTMLElement>(fixture, ".date-time-picker-weekday").getAttribute("abbr");
        expect(first).toBe("Sunday");
    });

    test("§7.47 month names and day labels follow the locale", async () => {
        const fixture = mount({ locale: "cy-GB", value: "2026-03-15" });
        await open(fixture);
        const period = q<HTMLElement>(fixture, ".date-time-picker-period");
        // Welsh for March is "Mawrth"; the assertion is that the heading is NOT
        // the English month name, so the test does not depend on one ICU
        // version's exact spelling.
        expect(period.textContent?.trim()).not.toContain("March");
        expect(period.textContent?.trim()).toContain("2026");
        expect(day(fixture, "2026-03-15").getAttribute("aria-label")).not.toContain("March");
    });

    test("§7.48 showWeekNumbers renders ISO week numbers", async () => {
        const fixture = mount({
            value: "2026-03-15",
            showWeekNumbers: true,
            labels: { ...LABELS, week: "Wk" },
        });
        await open(fixture);
        expect(q(fixture, ".date-time-picker-week-heading")?.textContent?.trim()).toBe("Wk");
        const weeks = qa<HTMLElement>(fixture, ".date-time-picker-week").map((th) =>
            th.textContent?.trim(),
        );
        expect(weeks).toHaveLength(6);
        // The grid's first row starts 2026-02-23, which is ISO week 9.
        expect(weeks[0]).toBe("9");
    });
});

// =====================================================================
// §7.17 (markup, continued) — projected icon template
// =====================================================================

@Component({
    standalone: true,
    imports: [DateTimePicker, DateTimePickerIcon],
    template: `
    <lily-date-time-picker label="Pick a date" [labels]="labels">
      <ng-template lilyDateTimePickerIcon let-args>
        <span
          data-testid="custom"
          [attr.data-open]="args.open"
          [attr.data-display]="args.display"
          >custom glyph</span
        >
      </ng-template>
    </lily-date-time-picker>
  `,
})
class IconTemplateHost {
    readonly labels = LABELS;
}

describe("DateTimePicker — custom glyph template", () => {
    test("§7.17 a projected ng-template replaces the glyph and receives ChildArgs", async () => {
        const fixture = TestBed.createComponent(IconTemplateHost);
        fixture.detectChanges();
        fixtures.push(fixture);

        const custom = q<HTMLElement>(fixture, '[data-testid="custom"]');
        expect(custom).toBeTruthy();
        expect(custom.closest("button")?.className).toContain("date-time-picker-button");
        expect(q(fixture, ".date-time-picker-icon")).toBeNull();
        expect(custom.getAttribute("data-open")).toBe("false");
    });

    test("§7.17 the ChildArgs open flag tracks the dialog state", async () => {
        const fixture = TestBed.createComponent(IconTemplateHost);
        fixture.detectChanges();
        fixtures.push(fixture);
        await clickSettled(fixture, trigger(fixture));
        expect(q<HTMLElement>(fixture, '[data-testid="custom"]').getAttribute("data-open")).toBe(
            "true",
        );
    });
});

// =====================================================================
// §7.49–§7.55 — assistive technology
// =====================================================================

describe("DateTimePicker — assistive technology", () => {
    /** Discard a fixture mid-test so a second mount starts clean. */
    function discard(fixture: ComponentFixture<unknown>): void {
        fixture.destroy();
        fixtures = fixtures.filter((f) => f !== fixture);
    }

    test("§7.49 the cursor can land on a vetoed day, which stays focusable and announces", async () => {
        const isDateDisabled = (iso: string) => iso === "2026-03-16";
        const fixture = mount({ value: "2026-03-15", isDateDisabled });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        await open(fixture);
        await keydownSettled(fixture, grid(fixture), "ArrowRight");
        // The roving tabindex is on the blocked day, and — because it is
        // aria-disabled rather than `disabled` — real focus is too, so a
        // screen reader announces the day instead of going silent.
        expect(cursorDate(fixture)).toBe("2026-03-16");
        expect(document.activeElement).toBe(day(fixture, "2026-03-16"));
        // Enter refuses to select it.
        await keydownSettled(fixture, grid(fixture), "Enter");
        expect(changed).not.toHaveBeenCalled();
        // And the cursor can keep going, out the other side.
        await keydownSettled(fixture, grid(fixture), "ArrowRight");
        expect(cursorDate(fixture)).toBe("2026-03-17");
    });

    test("§7.50 Escape in the field discards the pending edit without committing", async () => {
        const fixture = mount({ value: "2026-03-15" });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        // Mark the field invalid first, so the revert has state to clean up.
        typeInto(fixture, field(fixture), "sometime soon");
        await keydownSettled(fixture, field(fixture), "Enter");
        expect(field(fixture).getAttribute("aria-invalid")).toBe("true");

        await keydownSettled(fixture, field(fixture), "Escape");
        // The committed value is back on display, the invalid state is
        // gone, and nothing was committed.
        expect(field(fixture).value).toContain("2026");
        expect(field(fixture).hasAttribute("aria-invalid")).toBe(false);
        expect(changed).not.toHaveBeenCalled();
        expect(hidden(fixture).value).toBe("2026-03-15");
    });

    test("§7.51 labels.invalid renders a status live region wired to the field", async () => {
        const bare = mount();
        // Without the label, no region renders — the component would rather
        // stay silent than announce in a language it invented.
        expect(q(bare, ".date-time-picker-status")).toBeNull();
        discard(bare);

        const fixture = mount({
            describedBy: "hint",
            labels: { ...LABELS, invalid: "DimDyddiad" },
        });
        const status = q<HTMLElement>(fixture, ".date-time-picker-status");
        // The region exists before it has content — a live region born with
        // its message is routinely not announced at all — and is empty
        // while the field is valid.
        expect(status.getAttribute("role")).toBe("status");
        expect(status.textContent?.trim()).toBe("");
        expect(field(fixture).getAttribute("aria-describedby")).toBe("hint");

        typeInto(fixture, field(fixture), "junk");
        await blurSettled(fixture, field(fixture));
        expect(status.textContent?.trim()).toBe("DimDyddiad");
        expect(field(fixture).getAttribute("aria-errormessage")).toBe(status.id);
        // Chained after the consumer's hint, for the assistive technologies
        // that read aria-describedby but not aria-errormessage.
        expect(field(fixture).getAttribute("aria-describedby")).toBe(`hint ${status.id}`);
    });

    test("§7.52 focus returns to whichever element opened the dialog", async () => {
        const fromField = mount({ value: "2026-03-15" });
        // Opened from the field with Alt+ArrowDown: Escape must return
        // focus to the field, not strand the user on the button.
        field(fromField).focus();
        await keydownSettled(fromField, field(fromField), "ArrowDown", {
            altKey: true,
        });
        await keydownSettled(fromField, dialog(fromField), "Escape");
        expect(document.activeElement).toBe(field(fromField));
        discard(fromField);

        const fromButton = mount({ value: "2026-03-15" });
        // Opened from the button: focus returns to the button.
        trigger(fromButton).focus();
        await open(fromButton);
        await keydownSettled(fromButton, dialog(fromButton), "Escape");
        expect(document.activeElement).toBe(trigger(fromButton));
    });

    test("§7.53 header paging keeps focus on the header button; grid paging follows the cursor", async () => {
        const fixture = mount({ value: "2026-03-15" });
        await open(fixture);

        // Header route: the user activating "next month" stays on "next
        // month", so they can page again — the cursor carries silently.
        const nextMonth = q<HTMLButtonElement>(fixture, ".date-time-picker-next-month");
        nextMonth.focus();
        await clickSettled(fixture, nextMonth);
        expect(document.activeElement).toBe(nextMonth);
        expect(cursorDate(fixture)).toBe("2026-04-15");

        // Grid route: focus is in the grid, and paging must carry it —
        // the cell it sat on no longer exists.
        day(fixture, "2026-04-15").focus();
        await keydownSettled(fixture, grid(fixture), "PageDown");
        expect(cursorDate(fixture)).toBe("2026-05-15");
        expect(document.activeElement).toBe(day(fixture, "2026-05-15"));
    });

    test("§7.54 labels.instructions renders keyboard help described by the dialog", async () => {
        const bare = mount();
        expect(q(bare, ".date-time-picker-instructions")).toBeNull();
        expect(dialog(bare).hasAttribute("aria-describedby")).toBe(false);
        discard(bare);

        const fixture = mount({
            labels: { ...LABELS, instructions: "SaethauSymud" },
        });
        const help = q<HTMLElement>(fixture, ".date-time-picker-instructions");
        expect(help.textContent?.trim()).toBe("SaethauSymud");
        expect(dialog(fixture).getAttribute("aria-describedby")).toBe(help.id);
    });

    test("§7.55 clicking the text field while the dialog is open closes it", async () => {
        const fixture = mount({ value: "2026-03-15" });
        await open(fixture);
        expect(dialog(fixture).hasAttribute("hidden")).toBe(false);
        // The dialog is aria-modal: interacting with anything behind it —
        // including the component's own field — dismisses it.
        click(fixture, field(fixture));
        expect(dialog(fixture).hasAttribute("hidden")).toBe(true);
        expect(hidden(fixture).value).toBe("2026-03-15");
    });

    // --- P8-T12 (2026-09-04): week/day step buttons and the time-zone select.

    test("§7.56 the header renders eight step buttons, coarse to fine, each named only by its label", async () => {
        const fixture = mount({ value: "2026-03-15" });
        await open(fixture);
        const header = q<HTMLElement>(fixture, ".date-time-picker-header");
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
        const fixture = mount({ value: "2026-03-15" });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        await open(fixture);
        const nextDay = q<HTMLButtonElement>(fixture, ".date-time-picker-next-day");
        nextDay.focus();
        await clickSettled(fixture, nextDay);
        await clickSettled(fixture, nextDay);
        expect(cursorDate(fixture)).toBe("2026-03-17");
        expect(day(fixture, "2026-03-17").dataset.selected).toBeDefined();
        expect(document.activeElement).toBe(nextDay);
        expect(periodText(fixture)).toBe("March 2026");
        expect(hidden(fixture).value).toBe("2026-03-15");
        expect(changed).not.toHaveBeenCalled();
        await clickSettled(fixture, q(fixture, ".date-time-picker-previous-day"));
        await clickSettled(fixture, q(fixture, ".date-time-picker-confirm"));
        expect(hidden(fixture).value).toBe("2026-03-16");
        expect(changed).toHaveBeenCalledWith("2026-03-16");
    });

    test("§7.58 week steps move the pending day by ±7 civil days and page the grid only when leaving the shown month", async () => {
        const fixture = mount({ value: "2026-03-25" });
        await open(fixture);
        const nextWeek = q<HTMLButtonElement>(fixture, ".date-time-picker-next-week");
        await clickSettled(fixture, nextWeek);
        expect(cursorDate(fixture)).toBe("2026-04-01");
        expect(periodText(fixture)).toBe("April 2026");
        await clickSettled(fixture, q(fixture, ".date-time-picker-previous-week"));
        expect(cursorDate(fixture)).toBe("2026-03-25");
        expect(periodText(fixture)).toBe("March 2026");
        await clickSettled(fixture, q(fixture, ".date-time-picker-previous-week"));
        expect(cursorDate(fixture)).toBe("2026-03-18");
        expect(periodText(fixture)).toBe("March 2026");
    });

    test("§7.59 a step past min/max is refused; a step onto a vetoed day moves the cursor but not the pending selection", async () => {
        const fixture = mount({
            value: "2026-03-15",
            max: "2026-03-16",
            isDateDisabled: (iso: string) => iso === "2026-03-16",
        });
        await open(fixture);
        const nextDay = q<HTMLButtonElement>(fixture, ".date-time-picker-next-day");
        await clickSettled(fixture, nextDay);
        expect(cursorDate(fixture)).toBe("2026-03-16");
        expect(day(fixture, "2026-03-16").getAttribute("aria-disabled")).toBe("true");
        expect(day(fixture, "2026-03-15").dataset.selected).toBeDefined();
        expect(day(fixture, "2026-03-16").dataset.selected).toBeUndefined();
        await clickSettled(fixture, nextDay);
        expect(cursorDate(fixture)).toBe("2026-03-16");
        await clickSettled(fixture, q(fixture, ".date-time-picker-next-week"));
        expect(cursorDate(fixture)).toBe("2026-03-16");
    });

    test("§7.60 the time-zone select renders only with labels.timeZone, lists the runtime's zones by default, and honours timeZones/timeZoneLabels", async () => {
        const bare = mount();
        await open(bare);
        expect(q(bare, ".date-time-picker-time-zone")).toBeNull();
        expect(bare.nativeElement.querySelector('input[name="date-time-time-zone"]')).toBeNull();

        const fixture = mount({ labels: { ...LABELS, timeZone: "Zone" } });
        await open(fixture);
        const select = q<HTMLSelectElement>(fixture, ".date-time-picker-time-zone-select");
        const label = q<HTMLLabelElement>(fixture, ".date-time-picker-time-zone-label");
        expect(label.textContent?.trim()).toBe("Zone");
        expect(label.htmlFor).toBe(select.id);
        const all = Intl.supportedValuesOf("timeZone");
        expect(all.length).toBeGreaterThan(300);
        const offered = Array.from(select.options).map((o) => o.value);
        expect(offered[0]).toBe("");
        expect(offered.slice(1)).toEqual(all);
        expect(select.value).toBe("");
        expect(root(fixture).dataset.timeZone).toBeUndefined();
        expect(
            dialog(fixture).compareDocumentPosition(grid(fixture)) &
                Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(
            select.compareDocumentPosition(grid(fixture)) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
    });

    test("§7.61 choosing a zone rides {name}-time-zone, data-time-zone, and the model signal — and leaves the value alone", async () => {
        const fixture = mount({
            value: "2026-03-15",
            name: "when",
            labels: { ...LABELS, timeZone: "Zone" },
            timeZones: ["Europe/London", "Asia/Tokyo"],
            timeZoneLabels: { "Asia/Tokyo": "Tokyo" },
            timeZone: "Europe/London",
        });
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        await open(fixture);
        const select = q<HTMLSelectElement>(fixture, ".date-time-picker-time-zone-select");
        const texts = Array.from(select.options).map((o) => [o.value, o.textContent?.trim()]);
        expect(texts).toEqual([
            ["", ""],
            ["Europe/London", "Europe/London"],
            ["Asia/Tokyo", "Tokyo"],
        ]);
        const zoneInput = fixture.nativeElement.querySelector(
            'input[name="when-time-zone"]',
        ) as HTMLInputElement;
        expect(select.value).toBe("Europe/London");
        expect(zoneInput.value).toBe("Europe/London");
        expect(root(fixture).dataset.timeZone).toBe("Europe/London");

        select.value = "Asia/Tokyo";
        select.dispatchEvent(new Event("change", { bubbles: true }));
        fixture.detectChanges();
        expect(zoneInput.value).toBe("Asia/Tokyo");
        expect(root(fixture).dataset.timeZone).toBe("Asia/Tokyo");
        // `timeZone` is a `model()`, so the two-way-bindable signal itself
        // carries the applied change — the same thing a `[(timeZone)]`
        // binding on the consumer's side would observe.
        expect(fixture.componentInstance.timeZone()).toBe("Asia/Tokyo");
        expect(
            (fixture.nativeElement.querySelector('input[name="when"]') as HTMLInputElement).value,
        ).toBe("2026-03-15");
        expect(changed).not.toHaveBeenCalled();
    });
});

describe("date-time-picker — tooltip (§7.62–§7.67)", () => {
    function setup() {
        const fixture = mount();
        const button = q<HTMLButtonElement>(fixture, ".date-time-picker-button");
        const tip = q<HTMLElement>(fixture, ".date-time-picker-tooltip");
        const hover = (el: Element, type: "mouseenter" | "mouseleave") => {
            el.dispatchEvent(new MouseEvent(type, { bubbles: true }));
            fixture.detectChanges();
        };
        const hidden = () => tip.hasAttribute("hidden");
        return { fixture, button, tip, hover, hidden };
    }

    test("§7.62 renders a role=tooltip element holding the label, hidden at rest, not aria-describedby-linked", () => {
        const { button, tip, hidden } = setup();
        expect(tip.getAttribute("role")).toBe("tooltip");
        expect(tip.textContent).toBe("Pick a date");
        expect(hidden()).toBe(true);
        expect(tip.id).toBeTruthy();
        expect(button.hasAttribute("aria-describedby")).toBe(false);
        expect(tip.previousElementSibling).toBe(button.closest("lily-icon-button"));
    });

    test("§7.63 pointer over the button shows it; leaving hides it", () => {
        const { button, hover, hidden } = setup();
        hover(button, "mouseenter");
        expect(hidden()).toBe(false);
        hover(button, "mouseleave");
        expect(hidden()).toBe(true);
    });

    test("§7.64 it stays visible while the pointer is over the tooltip itself", () => {
        const { button, tip, hover, hidden } = setup();
        hover(button, "mouseenter");
        hover(button, "mouseleave");
        hover(tip, "mouseenter");
        expect(hidden()).toBe(false);
        hover(tip, "mouseleave");
        expect(hidden()).toBe(true);
    });

    test("§7.65 keyboard focus shows it; blur hides it", async () => {
        const { fixture, button, hidden } = setup();
        // jsdom has no input-modality tracking; stand in for the keyboard.
        vi.spyOn(button, "matches").mockImplementation((s) => s === ":focus-visible");
        button.focus();
        fixture.detectChanges();
        expect(hidden()).toBe(false);
        button.blur();
        fixture.detectChanges();
        expect(hidden()).toBe(true);
    });

    test("§7.65 mouse-induced focus (not :focus-visible) does not show it", async () => {
        const { fixture, button, hidden } = setup();
        vi.spyOn(button, "matches").mockReturnValue(false);
        button.focus();
        fixture.detectChanges();
        expect(hidden()).toBe(true);
    });

    test("§7.66 Escape dismisses it without moving focus; re-entering shows it again", () => {
        const { fixture, button, hover, hidden } = setup();
        button.focus();
        hover(button, "mouseenter");
        expect(hidden()).toBe(false);
        const ev = new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
        button.dispatchEvent(ev);
        fixture.detectChanges();
        expect(hidden()).toBe(true);
        expect(document.activeElement).toBe(button);
        hover(button, "mouseleave");
        hover(button, "mouseenter");
        expect(hidden()).toBe(false);
    });

    test("§7.67 it is never shown while the popup is open", async () => {
        const { fixture, button, hover, hidden } = setup();
        hover(button, "mouseenter");
        button.dispatchEvent(new MouseEvent("click", { bubbles: true }));
        await flush();
        fixture.detectChanges();
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(hidden()).toBe(true);
        hover(button, "mouseenter");
        expect(hidden()).toBe(true);
    });

    test("§7.68 pointer hover shows it with focus elsewhere; Escape on another element dismisses it, and the document listener is gone after hide/destroy", () => {
        const { fixture, button, hover, hidden } = setup();
        const keydownAdds = (spy: ReturnType<typeof vi.spyOn>) =>
            spy.mock.calls.filter((c) => c[0] === "keydown");
        const add = vi.spyOn(document, "addEventListener");
        const remove = vi.spyOn(document, "removeEventListener");
        try {
            const other = document.createElement("input");
            document.body.appendChild(other);
            other.focus();
            hover(button, "mouseenter");
            expect(hidden()).toBe(false);
            expect(document.activeElement).toBe(other);
            expect(keydownAdds(add).length).toBe(1); // added once, not per change detection
            fixture.detectChanges();
            expect(keydownAdds(add).length).toBe(1);

            const ev = new KeyboardEvent("keydown", {
                key: "Escape",
                bubbles: true,
                cancelable: true,
            });
            other.dispatchEvent(ev);
            fixture.detectChanges();
            expect(hidden()).toBe(true);
            expect(ev.defaultPrevented).toBe(false);
            expect(document.activeElement).toBe(other);
            expect(keydownAdds(remove).length).toBe(1); // removed on hide
            expect(keydownAdds(remove)[0][1]).toBe(keydownAdds(add)[0][1]);

            // Re-entering shows it again (listener re-added), destroy removes it.
            hover(button, "mouseleave");
            hover(button, "mouseenter");
            expect(hidden()).toBe(false);
            expect(keydownAdds(add).length).toBe(2);
            fixture.destroy();
            expect(keydownAdds(remove).length).toBe(2);
            other.remove();
        } finally {
            add.mockRestore();
            remove.mockRestore();
        }
    });
});

@Component({
    standalone: true,
    imports: [DateTimePicker],
    template: `
    <form>
      <lily-date-time-picker
        label="Pick a date"
        [labels]="labels"
        locale="en-GB"
        name="when"
        [(value)]="value"
      />
    </form>
  `,
})
class ResetHost {
    labels = LABELS;
    value = "2026-10-01";
}

describe("DateTimePicker — form reset", () => {
    async function setup(): Promise<{
        fixture: ComponentFixture<ResetHost>;
        form: HTMLFormElement;
        field: HTMLInputElement;
    }> {
        const fixture = TestBed.createComponent(ResetHost);
        fixtures.push(fixture);
        fixture.detectChanges();
        await fixture.whenStable();
        const form = (fixture.nativeElement as HTMLElement).querySelector("form")!;
        const field = form.querySelector<HTMLInputElement>(".date-time-picker-input")!;
        field.value = "09/10/2026";
        field.dispatchEvent(new Event("input", { bubbles: true }));
        field.dispatchEvent(new FocusEvent("blur"));
        fixture.detectChanges();
        return { fixture, form, field };
    }

    test("a form reset restores the initial date in the field, the model and the form", async () => {
        const { fixture, form, field } = await setup();
        expect(new FormData(form).get("when")).toBe("2026-10-09");
        form.reset();
        await flush();
        fixture.detectChanges();
        expect(fixture.componentInstance.value).toBe("2026-10-01");
        expect(new FormData(form).get("when")).toBe("2026-10-01");
        expect(field.value).toBe("01 Oct 2026");
    });

    test.each([1, 2])(
        "paired resets restore the original date when reset %i is cancelled",
        async (cancelled) => {
            const { fixture, form, field } = await setup();
            expect(new FormData(form).get("when")).toBe("2026-10-09");
            let attempt = 0;
            form.addEventListener("reset", (event) => {
                if (++attempt === cancelled) event.preventDefault();
            });
            form.reset();
            form.reset();
            await flush();
            fixture.detectChanges();
            expect(fixture.componentInstance.value).toBe("2026-10-01");
            expect(new FormData(form).get("when")).toBe("2026-10-01");
            expect(field.value).toBe("01 Oct 2026");
        },
    );

    test("a cancelled reset changes nothing", async () => {
        const { fixture, form } = await setup();
        form.addEventListener("reset", (event) => event.preventDefault());
        form.reset();
        await flush();
        fixture.detectChanges();
        expect(new FormData(form).get("when")).toBe("2026-10-09");
    });
});

describe("DateTimePicker — worldwide equity (P17-T1 to T3)", () => {
    test("§7.90 the heading names the Gregorian month the grid shows, in any locale's own calendar", async () => {
        for (const locale of ["fa-IR", "th-TH", "ja-JP-u-ca-japanese", "ar-SA"]) {
            const fixture = mount({ locale, value: "2026-03-15" });
            await open(fixture);
            // 2026 in ASCII or in the locale's numbering system, never 2569 (Buddhist), 1404 (Solar Hijri), 1447 (Hijri) or 令和8.
            const digits = new Intl.NumberFormat(locale, { useGrouping: false }).format(2026);
            expect(periodText(fixture), locale).toContain(digits);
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
        const wrapper = document.createElement("div");
        wrapper.setAttribute("dir", "rtl");
        document.body.appendChild(wrapper);
        const fixture = mount({ value: "2026-03-15" });
        wrapper.appendChild(fixture.nativeElement);
        await open(fixture);
        await keydownSettled(fixture, grid(fixture), "ArrowLeft");
        expect(cursorDate(fixture)).toBe("2026-03-16");
        await keydownSettled(fixture, grid(fixture), "ArrowRight");
        expect(cursorDate(fixture)).toBe("2026-03-15");
        wrapper.remove();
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
            const fixture = mount(options);
            document.body.appendChild(fixture.nativeElement);
            fixture.componentInstance.change.subscribe(onChange);
            await open(fixture);
            const panel = document.querySelector<HTMLElement>(".date-time-picker-dialog")!;
            const clickDate = panel.querySelector<HTMLButtonElement>('[data-date="2026-12-15"]')!;
            const confirm = panel.querySelector<HTMLButtonElement>(".date-time-picker-confirm")!;
            const clear = panel.querySelector<HTMLButtonElement>(".date-time-picker-clear")!;
            await clickSettled(fixture, clickDate);
            expect(panel.hidden).toBe(false);
            expect(submitted()).toEqual(both);
            fixture.componentRef.setInput(lock === "readonly" ? "readOnly" : lock, true);
            fixture.detectChanges();
            expect(panel.hidden).toBe(true);
            await clickSettled(fixture, confirm);
            await clickSettled(fixture, clear);
            expect(onChange).not.toHaveBeenCalled();
            expect(submitted()).toEqual(lock === "disabled" ? [] : both);
            fixture.componentRef.setInput(lock === "readonly" ? "readOnly" : lock, false);
            fixture.detectChanges();
            expect(submitted()).toEqual(both);
            await open(fixture);
            await clickSettled(fixture, confirm);
            expect(onChange).not.toHaveBeenCalled();
            expect(submitted()).toEqual(both);
        },
    );

    test("§7.94 a disabled picker submits nothing, neither its date nor its time zone; read-only still submits", () => {
        const fixture = mount({
            value: "2026-12-07",
            timeZone: "Europe/London",
            labels: { ...LABELS, timeZone: "Zone" },
        });
        document.body.appendChild(fixture.nativeElement);
        const set = (key: string, value: boolean) => {
            fixture.componentRef.setInput(key, value);
            fixture.detectChanges();
        };
        expect(submitted()).toEqual(both);
        set("disabled", true);
        expect(submitted()).toEqual([]);
        set("disabled", false);
        expect(submitted()).toEqual(both);
        set("readOnly", true);
        expect(submitted()).toEqual(both);
    });
});

describe("P72-T1", () => {
    test("§7.95 a rejected typed edit fails native validation until Escape or a correction clears it", async () => {
        const fixture = mount({ value: "2026-12-07" });
        const field = () =>
            fixture.nativeElement.querySelector(".date-time-picker-input") as HTMLInputElement;
        const valid = () => field().validity.valid;
        expect(valid()).toBe(true);
        typeInto(fixture, field(), "31/02/2026");
        await blurSettled(fixture, field());
        expect(valid()).toBe(false);
        expect(field().validationMessage).not.toBe("");
        await keydownSettled(fixture, field(), "Escape");
        expect(valid()).toBe(true);
        typeInto(fixture, field(), "32/01/2026");
        await blurSettled(fixture, field());
        expect(valid()).toBe(false);
        typeInto(fixture, field(), "08/12/2026");
        await blurSettled(fixture, field());
        expect(valid()).toBe(true);
    });
});

// A form gets what the field says, and Confirm never commits a refused day (tasks.md P98-T2, P98-T3, P98-T12).
describe("P98 form safety", () => {
    let fixture: ComponentFixture<DateTimePicker>;
    const confirm = () => document.querySelector(".date-time-picker-confirm") as HTMLButtonElement;
    /** What a form would send for the picker now, in name order: the date, then the time zone. */
    const sent = () => {
        const form = document.createElement("form");
        form.append(root(fixture).cloneNode(true));
        const data = new FormData(form);
        const name = hidden(fixture).name;
        return [data.get(name), data.get(`${name}-time-zone`)];
    };

    test("§7.110 changing a limit rechecks the date and zone before and after blur", async () => {
        const onChange = vi.fn();
        const wide = "2026-03-31";
        const tight = "2026-03-10";
        const text = "15/03/2026";
        fixture = mount({
            value: "2026-03-01",
            timeZone: "Europe/London",
            labels: { ...LABELS, timeZone: "Time zone" },
            max: wide,
        });
        fixture.componentInstance.change.subscribe(onChange);
        const limit = (max: string) => {
            fixture.componentRef.setInput("max", max);
            fixture.detectChanges();
        };
        typeInto(fixture, field(fixture), text);
        const input = field(fixture);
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
        await blurSettled(fixture, field(fixture));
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
        fixture = mount({ value: "2026-03-01", isDateDisabled });
        fixture.componentInstance.change.subscribe(onChange);
        typeInto(fixture, field(fixture), text);
        const input = field(fixture);
        expect(sent()[0]).toBe("2026-03-15");
        refused = true;
        await blurSettled(fixture, input);
        expect(sent()[0]).toBeNull();
        expect(input.checkValidity()).toBe(false);
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.110 a form gets a date as it is typed, and nothing for one that is refused", async () => {
        const onChange = vi.fn();
        fixture = mount({
            value: "2026-12-07",
            timeZone: "Europe/London",
            labels: { ...LABELS, timeZone: "Time zone" },
        });
        fixture.componentInstance.change.subscribe(onChange);
        expect(sent()).toEqual(["2026-12-07", "Europe/London"]);
        typeInto(fixture, field(fixture), "08/12/2026");
        expect(sent()).toEqual(["2026-12-08", "Europe/London"]);
        typeInto(fixture, field(fixture), "31/02/2026");
        expect(sent()).toEqual([null, null]);
        expect(field(fixture).validity.valid).toBe(false);
        // Not marked yet: the person is still typing.
        expect(field(fixture).getAttribute("aria-invalid")).toBeNull();
        typeInto(fixture, field(fixture), "");
        expect(sent()).toEqual(["", "Europe/London"]);
        expect(field(fixture).validity.valid).toBe(true);
        typeInto(fixture, field(fixture), "31/02/2026");
        await keydownSettled(fixture, field(fixture), "Escape");
        expect(sent()).toEqual(["2026-12-07", "Europe/London"]);
        expect(field(fixture).validity.valid).toBe(true);
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.111 with every day blocked, Confirm says so and commits nothing", async () => {
        const onChange = vi.fn();
        fixture = mount({ isDateDisabled: () => true });
        fixture.componentInstance.change.subscribe(onChange);
        await open(fixture);
        expect(cursorDate(fixture)).toBe("2026-03-15");
        expect(confirm().getAttribute("aria-disabled")).toBe("true");
        await clickSettled(fixture, confirm());
        expect(onChange).not.toHaveBeenCalled();
        expect(sent()[0]).toBe("");
        expect(dialog(fixture).hidden).toBe(false);
    });

    test("§7.111 a first day more than a year ahead is the day offered", async () => {
        const onChange = vi.fn();
        fixture = mount({ min: "2028-01-10" });
        fixture.componentInstance.change.subscribe(onChange);
        await open(fixture);
        expect(cursorDate(fixture)).toBe("2028-01-10");
        expect(confirm().getAttribute("aria-disabled")).toBeNull();
        await clickSettled(fixture, confirm());
        expect(onChange).toHaveBeenCalledExactlyOnceWith("2028-01-10");
    });

    test("§7.111 a day blocked since it was chosen is refused, and the value already committed stays", async () => {
        const onChange = vi.fn();
        let blocked = false;
        fixture = mount({
            value: "2026-03-10",
            confirmOnSelect: false,
            isDateDisabled: () => blocked,
        });
        fixture.componentInstance.change.subscribe(onChange);
        await open(fixture);
        await clickSettled(fixture, day(fixture, "2026-03-12"));
        blocked = true;
        await clickSettled(fixture, confirm());
        expect(dialog(fixture).hidden).toBe(false);
        expect(sent()[0]).toBe("2026-03-10");
        await keydownSettled(fixture, dialog(fixture), "Escape");
        await open(fixture);
        expect(confirm().getAttribute("aria-disabled")).toBeNull();
        await clickSettled(fixture, confirm());
        expect(dialog(fixture).hidden).toBe(true);
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.111 a blocked day does not stop a time", async () => {
        const onChange = vi.fn();
        fixture = mount({ mode: "time", labels: TIME_LABELS, isDateDisabled: () => true });
        fixture.componentInstance.change.subscribe(onChange);
        await open(fixture);
        await clickSettled(fixture, confirm());
        expect(onChange).toHaveBeenCalledExactlyOnceWith("10:30");
    });

    test("§7.112 keys pressed while an input method composes are left to it", async () => {
        const onChange = vi.fn();
        fixture = mount({ value: "2026-12-07" });
        fixture.componentInstance.change.subscribe(onChange);
        typeInto(fixture, field(fixture), "08/12/2026");
        await keydownSettled(fixture, field(fixture), "Enter", { isComposing: true });
        await keydownSettled(fixture, field(fixture), "Escape", { keyCode: 229 });
        const editor = field(fixture);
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
        expect(field(fixture).value).toBe("08/12/2026");
        await keydownSettled(fixture, field(fixture), "Enter");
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
        const fixture = mount({ locale: "en-US", value: "2026-12-07" });
        expect(field(fixture).value).toBe("Dec 07, 2026");
        const changed = vi.fn();
        fixture.componentInstance.change.subscribe(changed);
        typeInto(fixture, field(fixture), "Dec 08, 2026");
        await keydownSettled(fixture, field(fixture), "Enter");
        expect(changed).toHaveBeenCalledWith("2026-12-08");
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
    // The fixture of the test in hand, so that each clause below reads the same as in the other catalogs.
    let current: ComponentFixture<DateTimePicker>;
    const build = ({ onChange, ...inputs }: Record<string, unknown>) => {
        const fixture = mount(inputs);
        current = fixture;
        if (onChange) fixture.componentInstance.change.subscribe(onChange as (v: string) => void);
        return { unmount: () => fixture.destroy() };
    };
    const settled = async () => {
        current.detectChanges();
        await flush();
        current.detectChanges();
    };
    const openPicker = () => clickSettled(current, trigger(current));
    const shortcut = (text: string) =>
        [...dialog(current).querySelectorAll("button")].find(
            (b) => b.textContent?.trim() === text,
        )!;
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
            expect([focused(), periodText(current), limit()]).toEqual([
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
        expect([periodText(current), cursorDate(current), limit()]).toEqual([
            "March 2026",
            "2026-03-18",
            "max 2026-03-25",
        ]);
        // A year back goes as far as the first allowed date, and no further.
        step("previous-year").focus();
        step("previous-year").click();
        await settled();
        expect([periodText(current), cursorDate(current)]).toEqual(["February 2026", "2026-02-10"]);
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
        expect(periodText(current)).toBe("April 2026");
        expect(day(current, "2026-04-02").getAttribute("aria-current")).toBe("date");
        expect(document.querySelectorAll('[aria-current="date"]')).toHaveLength(1);
        shortcut("Tomorrow").click();
        await settled();
        expect(onChange).toHaveBeenCalledWith("2026-04-03");
    });

    test("§7.102 firstDayOfWeek takes 7 for Sunday, as ISO 8601 does, as well as 0", async () => {
        const first = async (firstDayOfWeek: number) => {
            const wrapper = build({ value: "2026-03-18", firstDayOfWeek });
            await openPicker();
            const dates = days(current).map((d) => d.dataset.date);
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
            const row = day(current, "2026-01-08").closest("tr") as HTMLElement;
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
        const label = [...dialog(current).querySelectorAll("label")].find(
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
        expect([periodText(current), cursorDate(current)]).toEqual(["February 1954", "1954-02-28"]);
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
        expect([periodText(current), cursorDate(current), limit()]).toEqual([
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
