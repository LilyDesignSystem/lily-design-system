import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";

import {
    DateTimePicker,
    CALENDAR,
    type DateTimePickerLabels,
    type DateTimeShortcut,
    type DateTimePickerChangeDetail,
    type DateTimePickerShortcutDetail,
    type DateTimePickerInvalidDetail,
} from "./date-time-picker.js";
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
} from "./civil-date.js";

// Ensure the custom element is registered exactly once for the suite.
if (typeof customElements !== "undefined" && !customElements.get("date-time-picker")) {
    customElements.define("date-time-picker", DateTimePicker);
}

/**
 * The six required strings. Deliberately not English-looking
 * placeholders: every assertion that reads a label reads it from here,
 * so a future default sneaking back into the component would fail
 * rather than blend in.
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

type MountOptions = {
    labels?: DateTimePickerLabels;
    shortcuts?: DateTimeShortcut[];
    onChange?: (value: string) => void;
    onShortcut?: (id: string, isoDate: string) => void;
    onInvalidInput?: (text: string) => void;
    onTimeZoneChange?: (timeZone: string) => void;
    isDateDisabled?: (isoDate: string) => boolean;
    formatValue?: (value: string) => string;
    parseInput?: (text: string) => string | null;
    timeZones?: string[];
    timeZoneLabels?: Record<string, string>;
    tag?: string;
};

function mount(attrs: Record<string, string>, opts: MountOptions = {}): DateTimePicker {
    const { tag = "date-time-picker", labels = LABELS } = opts;
    const el = document.createElement(tag) as DateTimePicker;
    for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
    // labels / shortcuts / callbacks are property-only — see spec §4.3.
    // Assigning before append means the first render already has them.
    el.labels = labels;
    if (opts.shortcuts) el.shortcuts = opts.shortcuts;
    if (opts.onChange) el.onChange = opts.onChange;
    if (opts.onShortcut) el.onShortcut = opts.onShortcut;
    if (opts.onInvalidInput) el.onInvalidInput = opts.onInvalidInput;
    if (opts.isDateDisabled) el.isDateDisabled = opts.isDateDisabled;
    if (opts.formatValue) el.formatValue = opts.formatValue;
    if (opts.parseInput) el.parseInput = opts.parseInput;
    if (opts.onTimeZoneChange) el.onTimeZoneChange = opts.onTimeZoneChange;
    if (opts.timeZones) el.timeZones = opts.timeZones;
    if (opts.timeZoneLabels) el.timeZoneLabels = opts.timeZoneLabels;
    document.body.appendChild(el);
    return el;
}

function base(attrs: Record<string, string> = {}): Record<string, string> {
    return { label: "Pick a date", locale: "en-GB", ...attrs };
}

const root = () => document.querySelector(".date-time-picker") as HTMLElement;
const trigger = () => document.querySelector(".date-time-picker-button") as HTMLButtonElement;
const dialog = () => document.querySelector(".date-time-picker-dialog") as HTMLElement;
const grid = () => document.querySelector(".date-time-picker-calendar") as HTMLElement;
const field = () => document.querySelector(".date-time-picker-input") as HTMLInputElement;
const hidden = () => document.querySelector('input[type="hidden"]') as HTMLInputElement;
const days = () =>
    Array.from(document.querySelectorAll<HTMLButtonElement>(".date-time-picker-day"));
const day = (iso: string) => document.querySelector(`[data-date="${iso}"]`) as HTMLButtonElement;
const cursorDate = () => days().find((d) => d.getAttribute("tabindex") === "0")?.dataset.date ?? "";
const periodText = () =>
    (document.querySelector(".date-time-picker-period") as HTMLElement).textContent?.trim() ?? "";
const byText = (className: string, text: string): HTMLElement | null =>
    Array.from(document.querySelectorAll<HTMLElement>(className)).find(
        (el) => el.textContent?.trim() === text,
    ) ?? null;

function click(el: Element): void {
    el.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true }));
}

function press(el: Element, key: string, extra: Partial<KeyboardEventInit> = {}): void {
    el.dispatchEvent(
        new KeyboardEvent("keydown", { key, bubbles: true, cancelable: true, ...extra }),
    );
}

function type(el: HTMLInputElement, value: string): void {
    el.value = value;
    el.dispatchEvent(new Event("input", { bubbles: true }));
}

function blur(el: HTMLElement): void {
    el.dispatchEvent(new FocusEvent("blur"));
}

/** Flush the microtask queue: `queueMicrotask` schedules focus/close work. */
async function flush(): Promise<void> {
    await Promise.resolve();
    await Promise.resolve();
}

async function open(): Promise<void> {
    click(trigger());
    await flush();
}

beforeEach(() => {
    document.body.replaceChildren();
    vi.useFakeTimers();
    vi.setSystemTime(TODAY);
});

afterEach(() => {
    vi.useRealTimers();
    document.body.replaceChildren();
});

// =====================================================================
// §7.1–§7.9 — pure arithmetic
// =====================================================================

describe("<date-time-picker> — civil-date arithmetic", () => {
    test("§7.1 parseIsoDate rejects impossible dates and accepts real ones", () => {
        expect(parseIsoDate("2026-02-31")).toBeNull();
        expect(parseIsoDate("2026-13-01")).toBeNull();
        expect(parseIsoDate("2026-00-10")).toBeNull();
        expect(parseIsoDate("nonsense")).toBeNull();
        expect(parseIsoDate("2026-02-28")).toEqual({ year: 2026, month: 2, day: 28 });
    });

    test("§7.1 daysInMonth handles leap years", () => {
        expect(daysInMonth(2024, 2)).toBe(29);
        expect(daysInMonth(2026, 2)).toBe(28);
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
        expect(weekdayOf("2026-03-15")).toBe(0);
        expect(weekdayOf("2026-03-16")).toBe(1);
        expect(weekdayOf("2026-03-21")).toBe(6);
    });

    test("§7.3 isoWeek matches ISO-8601 on the hard cases", () => {
        expect(isoWeek("2026-01-01")).toBe(1);
        expect(isoWeek("2021-01-03")).toBe(53);
        expect(isoWeek("2024-12-30")).toBe(1);
    });

    test("§7.4 toEpochDay and fromEpochDay round-trip", () => {
        const date = { year: 2026, month: 3, day: 15 };
        expect(fromEpochDay(toEpochDay(date))).toEqual(date);
        expect(toEpochDay({ year: 1970, month: 1, day: 1 })).toBe(0);
    });

    test("§7.5 splitValue and joinValue round-trip per mode", () => {
        expect(splitValue("2026-03-15", "date")).toEqual({ date: "2026-03-15", time: "" });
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
        expect(monthMatrix(2026, 2, 0)).toHaveLength(6);
    });

    test("§7.7 firstDayOfWeekFor follows the locale, defaulting to Monday", () => {
        expect(firstDayOfWeekFor("en-GB")).toBe(1);
        expect(firstDayOfWeekFor("en-US")).toBe(0);
        expect(firstDayOfWeekFor("cy-GB")).toBe(1);
        expect(firstDayOfWeekFor("xx-ZZ")).toBe(1);
        expect(firstDayOfWeekFor(undefined)).toBe(1);
    });

    test("§7.8 parseDateInput reads ISO, locale numerics, and written months", () => {
        expect(parseDateInput("2026-03-15", "en-GB")).toBe("2026-03-15");
        expect(parseDateInput("03/04/2026", "en-GB")).toBe("2026-04-03");
        expect(parseDateInput("03/04/2026", "en-US")).toBe("2026-03-04");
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

describe("<date-time-picker> — markup", () => {
    test("§7.10 trigger wires aria-haspopup, aria-expanded and aria-controls", () => {
        mount(base());
        const button = trigger();
        expect(button.getAttribute("aria-haspopup")).toBe("dialog");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        const controlled = document.getElementById(button.getAttribute("aria-controls") ?? "");
        expect(controlled?.getAttribute("role")).toBe("dialog");
        expect(controlled?.getAttribute("aria-modal")).toBe("true");
    });

    test("§7.10 the glyph is rendered and hidden from assistive technology", () => {
        mount(base());
        const icon = document.querySelector(".date-time-picker-icon");
        expect(icon).not.toBeNull();
        expect(icon?.getAttribute("aria-hidden")).toBe("true");
        // U+1F4C5 CALENDAR, with the text-presentation selector.
        expect(icon?.textContent).toBe(CALENDAR);
    });

    test("§7.11 aria-label names both the trigger and the dialog", () => {
        mount(base({ label: "Appointment date" }));
        expect(trigger().getAttribute("aria-label")).toBe("Appointment date");
        expect(dialog().getAttribute("aria-label")).toBe("Appointment date");
    });

    test("§7.12 the hidden input carries the ISO value, the field the display", () => {
        mount(base({ name: "appointment", value: "2026-03-15" }));
        expect(hidden().getAttribute("name")).toBe("appointment");
        expect(hidden().value).toBe("2026-03-15");
        // The visible field is localised and, critically, has no `name`:
        // posting a display string next to the ISO value is how a backend
        // ends up guessing.
        expect(field().value).toContain("2026");
        expect(field().hasAttribute("name")).toBe(false);
    });

    test("§7.13 the dialog is hidden until the trigger is activated", async () => {
        mount(base());
        expect(dialog().hasAttribute("hidden")).toBe(true);
        await open();
        expect(dialog().hasAttribute("hidden")).toBe(false);
        expect(trigger().getAttribute("aria-expanded")).toBe("true");
    });

    test("§7.14 the grid is 6 x 7 with data-outside on adjacent-month days", async () => {
        mount(base({ value: "2026-03-15" }));
        await open();
        expect(grid().querySelectorAll("tbody tr")).toHaveLength(6);
        expect(days()).toHaveLength(42);
        // March 2026 starts on a Sunday; with a Monday-first grid the six
        // preceding days come from February.
        expect(day("2026-02-23")?.hasAttribute("data-outside")).toBe(true);
        expect(day("2026-03-15")?.hasAttribute("data-outside")).toBe(false);
    });

    test("§7.15 exactly one day is tabbable (roving tabindex)", async () => {
        mount(base({ value: "2026-03-15" }));
        await open();
        const tabbable = days().filter((d) => d.getAttribute("tabindex") === "0");
        expect(tabbable).toHaveLength(1);
        expect(tabbable[0].dataset.date).toBe("2026-03-15");
    });

    test("§7.16 the class attribute lands on the rendered root and data-mode reflects mode", () => {
        mount(base({ class: "extra", mode: "datetime" }), { labels: TIME_LABELS });
        expect(root().className).toBe("date-time-picker extra");
        expect(root().getAttribute("data-mode")).toBe("datetime");
    });

    test("§7.17 today carries data-today and aria-current", async () => {
        mount(base());
        await open();
        const todayCell = day("2026-03-15");
        expect(todayCell.hasAttribute("data-today")).toBe(true);
        expect(todayCell.getAttribute("aria-current")).toBe("date");
    });
});

// =====================================================================
// §7.18–§7.23 — selection and commit
// =====================================================================

describe("<date-time-picker> — commit and discard", () => {
    test("§7.18 clicking a day in date mode commits, notifies and closes", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-03-15" }), { onChange });
        await open();
        click(day("2026-03-20"));
        await flush();
        expect(onChange).toHaveBeenCalledWith("2026-03-20");
        expect(hidden().value).toBe("2026-03-20");
        expect(dialog().hasAttribute("hidden")).toBe(true);
    });

    test("§7.19 with confirm-on-select false, only Confirm commits", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-03-15", "confirm-on-select": "false" }), { onChange });
        await open();
        click(day("2026-03-20"));
        await flush();
        expect(onChange).not.toHaveBeenCalled();
        expect(hidden().value).toBe("2026-03-15");

        click(byText(".date-time-picker-confirm", LABELS.confirm)!);
        await flush();
        expect(onChange).toHaveBeenCalledWith("2026-03-20");
        expect(hidden().value).toBe("2026-03-20");
    });

    test("§7.20 Cancel closes without changing the value", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-03-15", "confirm-on-select": "false" }), { onChange });
        await open();
        click(day("2026-03-20"));
        click(byText(".date-time-picker-cancel", LABELS.cancel)!);
        await flush();
        expect(onChange).not.toHaveBeenCalled();
        expect(hidden().value).toBe("2026-03-15");
        expect(dialog().hasAttribute("hidden")).toBe(true);
    });

    test("§7.21 Escape closes without changing the value", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-03-15", "confirm-on-select": "false" }), { onChange });
        await open();
        click(day("2026-03-20"));
        press(dialog(), "Escape");
        await flush();
        expect(onChange).not.toHaveBeenCalled();
        expect(hidden().value).toBe("2026-03-15");
        expect(dialog().hasAttribute("hidden")).toBe(true);
    });

    test("§7.22 the clear button renders only when labelled, and commits empty", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-03-15" }), { onChange });
        await open();
        expect(document.querySelector(".date-time-picker-clear")).toBeNull();
        document.body.replaceChildren();

        mount(base({ value: "2026-03-15" }), {
            labels: { ...LABELS, clear: "Wipe" },
            onChange,
        });
        await open();
        click(byText(".date-time-picker-clear", "Wipe")!);
        await flush();
        expect(onChange).toHaveBeenCalledWith("");
        expect(hidden().value).toBe("");
    });

    test("§7.23 onChange does not fire when the value is unchanged", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-03-15" }), { onChange });
        await open();
        click(day("2026-03-15"));
        await flush();
        expect(onChange).not.toHaveBeenCalled();
    });
});

// =====================================================================
// §7.24–§7.28 — keyboard
// =====================================================================

describe("<date-time-picker> — keyboard", () => {
    async function openAt(iso = "2026-03-15", extra: Record<string, string> = {}): Promise<void> {
        mount(base({ value: iso, ...extra }));
        await open();
    }

    test("§7.24 arrows move the cursor by a day and by a week", async () => {
        await openAt();
        press(grid(), "ArrowRight");
        await flush();
        expect(cursorDate()).toBe("2026-03-16");
        press(grid(), "ArrowLeft");
        await flush();
        expect(cursorDate()).toBe("2026-03-15");
        press(grid(), "ArrowDown");
        await flush();
        expect(cursorDate()).toBe("2026-03-22");
        press(grid(), "ArrowUp");
        await flush();
        expect(cursorDate()).toBe("2026-03-15");
    });

    test("§7.25 Home and End reach the ends of the week, per firstDayOfWeek", async () => {
        // 2026-03-18 is a Wednesday. Monday-first: Home → 16th, End → 22nd.
        await openAt("2026-03-18");
        press(grid(), "Home");
        await flush();
        expect(cursorDate()).toBe("2026-03-16");
        press(grid(), "End");
        await flush();
        expect(cursorDate()).toBe("2026-03-22");
    });

    test("§7.25 Home respects a Sunday-first week", async () => {
        await openAt("2026-03-18", { locale: "en-US" });
        press(grid(), "Home");
        await flush();
        expect(cursorDate()).toBe("2026-03-15");
    });

    test("§7.26 PageUp and PageDown page the month; Shift pages the year", async () => {
        await openAt();
        press(grid(), "PageDown");
        await flush();
        expect(cursorDate()).toBe("2026-04-15");
        press(grid(), "PageUp");
        await flush();
        expect(cursorDate()).toBe("2026-03-15");
        press(grid(), "PageDown", { shiftKey: true });
        await flush();
        expect(cursorDate()).toBe("2027-03-15");
        press(grid(), "PageUp", { shiftKey: true });
        await flush();
        expect(cursorDate()).toBe("2026-03-15");
    });

    test("§7.26 paging into a shorter month clamps the cursor day", async () => {
        await openAt("2026-01-31");
        press(grid(), "PageDown");
        await flush();
        expect(cursorDate()).toBe("2026-02-28");
    });

    test("§7.27 Enter on the grid selects the cursor's day", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-03-15" }), { onChange });
        await open();
        press(grid(), "ArrowRight");
        await flush();
        press(grid(), "Enter");
        await flush();
        expect(onChange).toHaveBeenCalledWith("2026-03-16");
    });

    test("§7.28 Alt+ArrowDown on the field opens the dialog", async () => {
        mount(base());
        expect(dialog().hasAttribute("hidden")).toBe(true);
        press(field(), "ArrowDown", { altKey: true });
        await flush();
        expect(dialog().hasAttribute("hidden")).toBe(false);
    });
});

// =====================================================================
// §7.29–§7.33 — range, vetoes, shortcuts
// =====================================================================

describe("<date-time-picker> — constraints and shortcuts", () => {
    test("§7.29 days outside min/max are aria-disabled, not disabled", async () => {
        mount(base({ value: "2026-03-15", min: "2026-03-10", max: "2026-03-20" }));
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
        mount(base({ value: "2026-03-16" }), { isDateDisabled });
        await open();
        expect(day("2026-03-21").getAttribute("aria-disabled")).toBe("true"); // Saturday
        expect(day("2026-03-22").getAttribute("aria-disabled")).toBe("true"); // Sunday
        expect(day("2026-03-23").hasAttribute("aria-disabled")).toBe(false); // Monday
    });

    test("§7.31 clicking a disabled day does not commit", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-03-15", max: "2026-03-16" }), { onChange });
        await open();
        click(day("2026-03-25"));
        await flush();
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.32 a shortcut moves the selection and reports its id", async () => {
        const onChange = vi.fn();
        const onShortcut = vi.fn();
        mount(base({ value: "2026-03-15" }), {
            shortcuts: [
                { id: "today", label: "Heddiw", days: 0 },
                { id: "two-weeks", label: "+2", days: 14 },
                { id: "next-month", label: "+1m", months: 1 },
            ],
            onChange,
            onShortcut,
        });
        await open();
        click(byText(".date-time-picker-shortcut", "+2")!);
        await flush();
        expect(onShortcut).toHaveBeenCalledWith("two-weeks", "2026-03-29");
        expect(onChange).toHaveBeenCalledWith("2026-03-29");
    });

    test("§7.32 a month shortcut uses calendar months, not 30 days", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-03-15" }), {
            shortcuts: [{ id: "m", label: "+1m", months: 1 }],
            onChange,
        });
        await open();
        click(byText(".date-time-picker-shortcut", "+1m")!);
        await flush();
        expect(onChange).toHaveBeenCalledWith("2026-04-15");
    });

    test("§7.33 a shortcut resolving to a blocked date does nothing", async () => {
        const onChange = vi.fn();
        const onShortcut = vi.fn();
        mount(base({ value: "2026-03-15", max: "2026-03-20" }), {
            shortcuts: [{ id: "far", label: "+4w", days: 28 }],
            onChange,
            onShortcut,
        });
        await open();
        click(byText(".date-time-picker-shortcut", "+4w")!);
        await flush();
        expect(onShortcut).not.toHaveBeenCalled();
        expect(onChange).not.toHaveBeenCalled();
    });
});

// =====================================================================
// §7.34–§7.39 — typed input
// =====================================================================

describe("<date-time-picker> — typed input", () => {
    test("§7.34 typing an ISO date and blurring commits it", async () => {
        const onChange = vi.fn();
        mount(base(), { onChange });
        type(field(), "2026-03-15");
        blur(field());
        await flush();
        expect(onChange).toHaveBeenCalledWith("2026-03-15");
        expect(hidden().value).toBe("2026-03-15");
    });

    test("§7.35 typing a locale-ordered numeric date commits the right day", async () => {
        const onChange = vi.fn();
        mount(base({ locale: "en-GB" }), { onChange });
        type(field(), "03/04/2026");
        press(field(), "Enter");
        await flush();
        expect(onChange).toHaveBeenCalledWith("2026-04-03");
    });

    test("§7.36 unparseable text marks the field invalid and does not commit", async () => {
        const onChange = vi.fn();
        const onInvalidInput = vi.fn();
        mount(base({ value: "2026-03-15" }), { onChange, onInvalidInput });
        type(field(), "sometime soon");
        blur(field());
        await flush();
        expect(onInvalidInput).toHaveBeenCalledWith("sometime soon");
        expect(onChange).not.toHaveBeenCalled();
        expect(field().getAttribute("aria-invalid")).toBe("true");
        // The text the user typed stays put: silently reverting it is how
        // someone submits a form still believing they changed the date.
        expect(field().value).toBe("sometime soon");
        expect(hidden().value).toBe("2026-03-15");
    });

    test("§7.37 text parsing to an out-of-range date is rejected the same way", async () => {
        const onChange = vi.fn();
        const onInvalidInput = vi.fn();
        mount(base({ value: "2026-03-15", max: "2026-03-20" }), { onChange, onInvalidInput });
        type(field(), "2026-12-25");
        blur(field());
        await flush();
        expect(onInvalidInput).toHaveBeenCalledWith("2026-12-25");
        expect(onChange).not.toHaveBeenCalled();
        expect(field().getAttribute("aria-invalid")).toBe("true");
    });

    test("§7.38 clearing the field commits an empty value", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-03-15" }), { onChange });
        type(field(), "");
        blur(field());
        await flush();
        expect(onChange).toHaveBeenCalledWith("");
        expect(hidden().value).toBe("");
    });

    test("§7.39 a parseInput prop overrides the built-in parser", async () => {
        const onChange = vi.fn();
        const parseInput = (text: string) => (text === "xmas" ? "2026-12-25" : null);
        mount(base(), { onChange, parseInput });
        type(field(), "xmas");
        blur(field());
        await flush();
        expect(onChange).toHaveBeenCalledWith("2026-12-25");
    });
});

// =====================================================================
// §7.40–§7.44 — time and datetime
// =====================================================================

describe("<date-time-picker> — time and datetime", () => {
    test("§7.40 time mode renders hour and minute selects and no grid", async () => {
        mount(base({ mode: "time", value: "09:30" }), { labels: TIME_LABELS });
        await open();
        expect(document.querySelector(".date-time-picker-calendar")).toBeNull();
        const hour = document.querySelector(".date-time-picker-hour") as HTMLSelectElement;
        const minute = document.querySelector(".date-time-picker-minute") as HTMLSelectElement;
        expect(hour.value).toBe("9");
        expect(minute.value).toBe("30");
    });

    test("§7.41 minuteStep controls the minute options", async () => {
        mount(base({ mode: "time", value: "09:30", "minute-step": "15" }), {
            labels: TIME_LABELS,
        });
        await open();
        const options = Array.from(
            document.querySelectorAll(".date-time-picker-minute option"),
        ).map((o) => o.textContent);
        expect(options).toEqual(["00", "15", "30", "45"]);
    });

    test("§7.42 datetime mode renders both the grid and the time selects", async () => {
        mount(base({ mode: "datetime", value: "2026-03-15T09:30" }), { labels: TIME_LABELS });
        await open();
        expect(document.querySelector(".date-time-picker-calendar")).not.toBeNull();
        expect(document.querySelector(".date-time-picker-hour")).not.toBeNull();
    });

    test("§7.43 datetime commits date and time together", async () => {
        const onChange = vi.fn();
        mount(base({ mode: "datetime", value: "2026-03-15T09:30" }), {
            labels: TIME_LABELS,
            onChange,
        });
        await open();
        // In datetime mode a day click is pending only — the user still has
        // a time to set.
        click(day("2026-03-20"));
        await flush();
        expect(onChange).not.toHaveBeenCalled();
        click(byText(".date-time-picker-confirm", TIME_LABELS.confirm)!);
        await flush();
        expect(onChange).toHaveBeenCalledWith("2026-03-20T09:30");
    });

    test("§7.44 hour12 renders a meridiem select labelled by the locale", async () => {
        mount(base({ mode: "time", value: "13:30", hour12: "true", locale: "en-US" }), {
            labels: TIME_LABELS,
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

describe("<date-time-picker> — locale", () => {
    test("§7.45 weekday headings start on Monday for en-GB, Sunday for en-US", async () => {
        mount(base({ locale: "en-GB", value: "2026-03-15" }));
        await open();
        const gb = Array.from(document.querySelectorAll(".date-time-picker-weekday")).map((th) =>
            th.getAttribute("abbr"),
        );
        expect(gb[0]).toBe("Monday");
        document.body.replaceChildren();

        mount(base({ locale: "en-US", value: "2026-03-15" }));
        await open();
        const us = Array.from(document.querySelectorAll(".date-time-picker-weekday")).map((th) =>
            th.getAttribute("abbr"),
        );
        expect(us[0]).toBe("Sunday");
    });

    test("§7.46 firstDayOfWeek overrides the locale", async () => {
        mount(base({ locale: "en-GB", "first-day-of-week": "0", value: "2026-03-15" }));
        await open();
        const first = document.querySelector(".date-time-picker-weekday")?.getAttribute("abbr");
        expect(first).toBe("Sunday");
    });

    test("§7.47 month names and day labels follow the locale", async () => {
        mount(base({ locale: "cy-GB", value: "2026-03-15" }));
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
        mount(base({ value: "2026-03-15", "show-week-numbers": "" }), {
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

describe("<date-time-picker> — assistive technology", () => {
    test("§7.49 the cursor can land on a vetoed day, which stays focusable and announces", async () => {
        const onChange = vi.fn();
        const isDateDisabled = (iso: string) => iso === "2026-03-16";
        mount(base({ value: "2026-03-15" }), { isDateDisabled, onChange });
        await open();
        press(grid(), "ArrowRight");
        await flush();
        // The roving tabindex is on the blocked day, and — because it is
        // aria-disabled rather than `disabled` — real focus is too, so a
        // screen reader announces the day instead of going silent.
        expect(cursorDate()).toBe("2026-03-16");
        expect(document.activeElement).toBe(day("2026-03-16"));
        // Enter refuses to select it.
        press(grid(), "Enter");
        await flush();
        expect(onChange).not.toHaveBeenCalled();
        // And the cursor can keep going, out the other side.
        press(grid(), "ArrowRight");
        await flush();
        expect(cursorDate()).toBe("2026-03-17");
    });

    test("§7.50 Escape in the field discards the pending edit without committing", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-03-15" }), { onChange });
        // Mark the field invalid first, so the revert has state to clean up.
        type(field(), "sometime soon");
        press(field(), "Enter");
        await flush();
        expect(field().getAttribute("aria-invalid")).toBe("true");

        press(field(), "Escape");
        await flush();
        // The committed value is back on display, the invalid state is
        // gone, and nothing was committed.
        expect(field().value).toContain("2026");
        expect(field().hasAttribute("aria-invalid")).toBe(false);
        expect(onChange).not.toHaveBeenCalled();
        expect(hidden().value).toBe("2026-03-15");
    });

    test("§7.51 labels.invalid renders a status live region wired to the field", async () => {
        mount(base());
        // Without the label, no region renders — the component would rather
        // stay silent than announce in a language it invented.
        expect(document.querySelector(".date-time-picker-status")).toBeNull();
        document.body.replaceChildren();

        mount(base({ "described-by": "hint" }), {
            labels: { ...LABELS, invalid: "DimDyddiad" },
        });
        const status = document.querySelector(".date-time-picker-status") as HTMLElement;
        // The region exists before it has content — a live region born with
        // its message is routinely not announced at all — and is empty
        // while the field is valid.
        expect(status.getAttribute("role")).toBe("status");
        expect(status.textContent?.trim()).toBe("");
        expect(field().getAttribute("aria-describedby")).toBe("hint");

        type(field(), "junk");
        blur(field());
        await flush();
        expect(status.textContent?.trim()).toBe("DimDyddiad");
        expect(field().getAttribute("aria-errormessage")).toBe(status.id);
        // Chained after the consumer's hint, for the assistive technologies
        // that read aria-describedby but not aria-errormessage.
        expect(field().getAttribute("aria-describedby")).toBe(`hint ${status.id}`);
    });

    test("§7.52 focus returns to whichever element opened the dialog", async () => {
        mount(base({ value: "2026-03-15" }));
        // Opened from the field with Alt+ArrowDown: Escape must return
        // focus to the field, not strand the user on the button.
        field().focus();
        press(field(), "ArrowDown", { altKey: true });
        await flush();
        press(dialog(), "Escape");
        await flush();
        expect(document.activeElement).toBe(field());
        document.body.replaceChildren();

        mount(base({ value: "2026-03-15" }));
        // Opened from the button: focus returns to the button.
        trigger().focus();
        await open();
        press(dialog(), "Escape");
        await flush();
        expect(document.activeElement).toBe(trigger());
    });

    test("§7.53 header paging keeps focus on the header button; grid paging follows the cursor", async () => {
        mount(base({ value: "2026-03-15" }));
        await open();

        // Header route: the user activating "next month" stays on "next
        // month", so they can page again — the cursor carries silently.
        const nextMonth = document.querySelector(
            ".date-time-picker-next-month",
        ) as HTMLButtonElement;
        nextMonth.focus();
        click(nextMonth);
        await flush();
        expect(document.activeElement).toBe(nextMonth);
        expect(cursorDate()).toBe("2026-04-15");

        // Grid route: focus is in the grid, and paging must carry it —
        // the cell it sat on no longer exists.
        day("2026-04-15").focus();
        press(grid(), "PageDown");
        await flush();
        expect(cursorDate()).toBe("2026-05-15");
        expect(document.activeElement).toBe(day("2026-05-15"));
    });

    test("§7.54 labels.instructions renders keyboard help described by the dialog", async () => {
        mount(base());
        expect(document.querySelector(".date-time-picker-instructions")).toBeNull();
        expect(dialog().hasAttribute("aria-describedby")).toBe(false);
        document.body.replaceChildren();

        mount(base(), { labels: { ...LABELS, instructions: "SaethauSymud" } });
        const help = document.querySelector(".date-time-picker-instructions") as HTMLElement;
        expect(help.textContent?.trim()).toBe("SaethauSymud");
        // First child of the dialog, so it is read before the controls.
        expect(dialog().firstElementChild).toBe(help);
        expect(dialog().getAttribute("aria-describedby")).toBe(help.id);
    });

    test("§7.55 clicking the text field while the dialog is open closes it", async () => {
        mount(base({ value: "2026-03-15" }));
        await open();
        expect(dialog().hasAttribute("hidden")).toBe(false);
        // The dialog is aria-modal: interacting with anything behind it —
        // including the component's own field — dismisses it.
        click(field());
        await flush();
        expect(dialog().hasAttribute("hidden")).toBe(true);
        expect(hidden().value).toBe("2026-03-15");
    });
});

// =====================================================================
// HTML custom-element surface — beyond §7
// =====================================================================

describe("<date-time-picker> — HTML custom-element surface", () => {
    test("nextDateTimePickerId-derived instance ids are stable and prefixed", () => {
        const el = mount(base());
        expect(el.dialogId).toMatch(/^date-time-picker-\d+-dialog$/);
    });

    test("attributes and properties mirror each other", async () => {
        const el = mount(base());
        el.label = "Choose a date";
        expect(el.getAttribute("label")).toBe("Choose a date");
        expect(trigger().getAttribute("aria-label")).toBe("Choose a date");

        el.value = "2026-05-01";
        expect(el.getAttribute("value")).toBe("2026-05-01");
        expect(hidden().value).toBe("2026-05-01");

        el.mode = "time";
        expect(el.getAttribute("mode")).toBe("time");
        expect(el.mode).toBe("time");
    });

    test("mode falls back to date for a missing or bogus attribute value", () => {
        const el = mount(base());
        expect(el.mode).toBe("date");
        el.setAttribute("mode", "nonsense");
        expect(el.mode).toBe("date");
    });

    test("labels and shortcuts are property-only", () => {
        const el = mount(base());
        expect(el.hasAttribute("labels")).toBe(false);
        expect(el.hasAttribute("shortcuts")).toBe(false);
        el.shortcuts = [{ id: "a", label: "A", days: 1 }];
        expect(el.shortcuts).toEqual([{ id: "a", label: "A", days: 1 }]);
    });

    test("shortcuts getter returns a copy, so callers cannot mutate internals", () => {
        const el = mount(base(), { shortcuts: [{ id: "a", label: "A", days: 1 }] });
        el.shortcuts.pop();
        expect(el.shortcuts.length).toBe(1);
    });

    test("hour12 falls back to the locale's own convention when unset", () => {
        const el = mount(base({ locale: "en-US" }));
        expect(el.hour12).toBe(true);
        el.hour12 = false;
        expect(el.getAttribute("hour12")).toBe("false");
        expect(el.hour12).toBe(false);
    });

    test("firstDayOfWeek falls back to the locale when unset", () => {
        const el = mount(base({ locale: "en-US" }));
        expect(el.firstDayOfWeek).toBe(0);
        el.firstDayOfWeek = 3;
        expect(el.firstDayOfWeek).toBe(3);
    });

    test("confirmOnSelect defaults to mode === date", () => {
        const el = mount(base({ mode: "datetime" }));
        expect(el.confirmOnSelect).toBe(false);
        el.mode = "date";
        expect(el.confirmOnSelect).toBe(true);
        el.confirmOnSelect = false;
        expect(el.confirmOnSelect).toBe(false);
    });

    test("a structural change (mode) closes the dialog rather than orphaning focus", async () => {
        const el = mount(base({ value: "2026-03-15" }));
        await open();
        expect(dialog().hasAttribute("hidden")).toBe(false);
        el.mode = "time";
        expect(el.open).toBe(false);
        expect(document.querySelector(".date-time-picker-calendar")).toBeNull();
    });

    test("a non-structural change (value) syncs in place without closing the dialog", async () => {
        const el = mount(base({ value: "2026-03-15" }));
        await open();
        expect(dialog().hasAttribute("hidden")).toBe(false);
        el.value = "2026-04-01";
        expect(dialog().hasAttribute("hidden")).toBe(false);
        expect(hidden().value).toBe("2026-04-01");
    });

    test("renderButtonContent can be overridden by a subclass, and re-runs on state sync", async () => {
        class CustomDateTimePicker extends DateTimePicker {
            renderButtonContent(): Node {
                const span = document.createElement("span");
                span.setAttribute("data-testid", "custom");
                span.setAttribute("data-open", String(this.open));
                span.textContent = "custom glyph";
                return span;
            }
        }
        if (!customElements.get("custom-date-time-picker")) {
            customElements.define("custom-date-time-picker", CustomDateTimePicker);
        }
        mount(base(), { tag: "custom-date-time-picker" });
        const custom = document.body.querySelector<HTMLElement>('[data-testid="custom"]')!;
        expect(document.body.querySelector(".date-time-picker-icon")).toBeNull();
        expect(custom.closest("button")).toBe(trigger());
        expect(custom.getAttribute("data-open")).toBe("false");
        // ...and the base class's aria wiring survived.
        expect(trigger().getAttribute("aria-label")).toBe("Pick a date");

        click(trigger());
        await flush();
        expect(
            document.body.querySelector('[data-testid="custom"]')!.getAttribute("data-open"),
        ).toBe("true");
    });

    test("the shortcut and invalidinput CustomEvents bubble with the documented detail", async () => {
        const shortcutSeen: DateTimePickerShortcutDetail[] = [];
        const invalidSeen: DateTimePickerInvalidDetail[] = [];
        const changeSeen: DateTimePickerChangeDetail[] = [];
        document.body.addEventListener("shortcut", (e) => {
            shortcutSeen.push((e as CustomEvent<DateTimePickerShortcutDetail>).detail);
        });
        document.body.addEventListener("invalidinput", (e) => {
            invalidSeen.push((e as CustomEvent<DateTimePickerInvalidDetail>).detail);
        });
        document.body.addEventListener("datetimechange", (e) => {
            changeSeen.push((e as CustomEvent<DateTimePickerChangeDetail>).detail);
        });

        mount(base({ value: "2026-03-15" }), {
            shortcuts: [{ id: "tomorrow", label: "Tomorrow", days: 1 }],
        });
        await open();
        click(byText(".date-time-picker-shortcut", "Tomorrow")!);
        await flush();
        expect(shortcutSeen.at(-1)).toEqual({ id: "tomorrow", isoDate: "2026-03-16" });
        expect(changeSeen.at(-1)).toEqual({ value: "2026-03-16" });

        type(field(), "not a date");
        blur(field());
        await flush();
        expect(invalidSeen.at(-1)).toEqual({ text: "not a date" });
    });

    test("nothing is written to localStorage", async () => {
        mount(base({ value: "2026-03-15" }));
        await open();
        click(day("2026-03-20"));
        await flush();
        // Unlike the three preference helpers, a date is data, not a
        // preference: no persistence.
        expect(localStorage.length).toBe(0);
        expect(document.documentElement.hasAttribute("data-date-time")).toBe(false);
    });

    test("disconnecting removes the document click listener", async () => {
        const el = mount(base({ value: "2026-03-15" }));
        await open();
        expect(el.open).toBe(true);
        el.remove();
        click(document.body);
        expect(el.open).toBe(true);
    });

    test("clicking outside the control closes the dialog without committing", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-03-15", "confirm-on-select": "false" }), { onChange });
        await open();
        click(day("2026-03-20"));
        click(document.body);
        await flush();
        expect(dialog().hasAttribute("hidden")).toBe(true);
        expect(onChange).not.toHaveBeenCalled();
    });

    test("module is import-safe under SSR", async () => {
        const original = (globalThis as any).customElements;
        delete (globalThis as any).customElements;
        try {
            const mod = await import("./index.js");
            expect(mod.DateTimePicker).toBeDefined();
            expect(mod.CALENDAR).toBe("📅︎");
        } finally {
            (globalThis as any).customElements = original;
        }
    });

    // --- P8-T12 (2026-09-04): week/day step buttons and the time-zone select.

    test("§7.56 the header renders eight step buttons, coarse to fine, each named only by its label", async () => {
        mount(base({ value: "2026-03-15" }));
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
        const onChange = vi.fn();
        mount(base({ value: "2026-03-15" }), { onChange });
        await open();
        const nextDay = document.querySelector(".date-time-picker-next-day") as HTMLButtonElement;
        nextDay.focus();
        click(nextDay);
        await flush();
        click(nextDay);
        await flush();
        expect(cursorDate()).toBe("2026-03-17");
        expect(day("2026-03-17").dataset.selected).toBeDefined();
        expect(document.activeElement).toBe(nextDay);
        expect(periodText()).toBe("March 2026");
        expect(hidden().value).toBe("2026-03-15");
        expect(onChange).not.toHaveBeenCalled();
        click(document.querySelector(".date-time-picker-previous-day") as HTMLButtonElement);
        await flush();
        click(byText(".date-time-picker-confirm", "Commit")!);
        await flush();
        expect(hidden().value).toBe("2026-03-16");
        expect(onChange).toHaveBeenCalledWith("2026-03-16");
    });

    test("§7.58 week steps move the pending day by ±7 civil days and page the grid only when leaving the shown month", async () => {
        mount(base({ value: "2026-03-25" }));
        await open();
        const nextWeek = document.querySelector(".date-time-picker-next-week") as HTMLButtonElement;
        click(nextWeek);
        await flush();
        expect(cursorDate()).toBe("2026-04-01");
        expect(periodText()).toBe("April 2026");
        click(document.querySelector(".date-time-picker-previous-week") as HTMLButtonElement);
        await flush();
        expect(cursorDate()).toBe("2026-03-25");
        expect(periodText()).toBe("March 2026");
        click(document.querySelector(".date-time-picker-previous-week") as HTMLButtonElement);
        await flush();
        expect(cursorDate()).toBe("2026-03-18");
        expect(periodText()).toBe("March 2026");
    });

    test("§7.59 a step past min/max is refused; a step onto a vetoed day moves the cursor but not the pending selection", async () => {
        mount(base({ value: "2026-03-15", max: "2026-03-16" }), {
            isDateDisabled: (iso: string) => iso === "2026-03-16",
        });
        await open();
        const nextDay = document.querySelector(".date-time-picker-next-day") as HTMLButtonElement;
        click(nextDay);
        await flush();
        expect(cursorDate()).toBe("2026-03-16");
        expect(day("2026-03-16").getAttribute("aria-disabled")).toBe("true");
        expect(day("2026-03-15").dataset.selected).toBeDefined();
        expect(day("2026-03-16").dataset.selected).toBeUndefined();
        click(nextDay);
        await flush();
        expect(cursorDate()).toBe("2026-03-16");
        click(document.querySelector(".date-time-picker-next-week") as HTMLButtonElement);
        await flush();
        expect(cursorDate()).toBe("2026-03-16");
    });

    test("§7.60 the time-zone select renders only with labels.timeZone, lists the runtime's zones by default, and honours timeZones/timeZoneLabels", async () => {
        mount(base());
        await open();
        expect(document.querySelector(".date-time-picker-time-zone")).toBeNull();
        expect(document.querySelector('input[name="date-time-time-zone"]')).toBeNull();
        document.body.replaceChildren();

        mount(base(), { labels: { ...LABELS, timeZone: "Zone" } });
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

    test("§7.61 choosing a zone rides {name}-time-zone, data-time-zone, and onTimeZoneChange — and leaves the value alone", async () => {
        const onTimeZoneChange = vi.fn();
        const onChange = vi.fn();
        const el = mount(base({ value: "2026-03-15", name: "when" }), {
            labels: { ...LABELS, timeZone: "Zone" },
            timeZones: ["Europe/London", "Asia/Tokyo"],
            timeZoneLabels: { "Asia/Tokyo": "Tokyo" },
            onTimeZoneChange,
            onChange,
        });
        el.timeZone = "Europe/London";
        await open();
        const select = document.querySelector(
            ".date-time-picker-time-zone-select",
        ) as HTMLSelectElement;
        const texts = Array.from(select.options).map((o) => [o.value, o.textContent]);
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
        select.dispatchEvent(new Event("change", { bubbles: true }));
        await flush();
        expect(zoneInput.value).toBe("Asia/Tokyo");
        expect(root().dataset.timeZone).toBe("Asia/Tokyo");
        expect(onTimeZoneChange).toHaveBeenCalledTimes(1);
        expect(onTimeZoneChange).toHaveBeenCalledWith("Asia/Tokyo");
        expect((document.querySelector('input[name="when"]') as HTMLInputElement).value).toBe(
            "2026-03-15",
        );
        expect(onChange).not.toHaveBeenCalled();
    });
});

describe("<date-time-picker> — tooltip (§7.62–§7.68)", () => {
    function setup() {
        mount(base());
        const btn = document.body.querySelector<HTMLButtonElement>(".date-time-picker-button")!;
        const tip = document.body.querySelector<HTMLElement>(".date-time-picker-tooltip")!;
        return { btn, tip };
    }
    const fire = (el: Element, type: string): void => {
        el.dispatchEvent(new MouseEvent(type, { bubbles: false }));
    };

    test("§7.62 renders a role=tooltip element holding label, hidden at rest, not aria-describedby-linked", () => {
        const { btn, tip } = setup();
        expect(tip.getAttribute("role")).toBe("tooltip");
        expect(tip.textContent).toBe(btn.getAttribute("aria-label"));
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(tip.id).toMatch(/-tooltip$/);
        expect(btn.hasAttribute("aria-describedby")).toBe(false);
        expect(btn.nextElementSibling).toBe(tip);
    });

    test("§7.62 the tooltip text follows a label change", () => {
        setup();
        const el = document.body.querySelector<HTMLElement>("date-time-picker")!;
        el.setAttribute("label", "Renamed");
        const t2 = document.body.querySelector<HTMLElement>(".date-time-picker-tooltip")!;
        expect(t2.textContent).toBe("Renamed");
    });

    test("§7.63 pointer over the button shows it; leaving hides it", () => {
        const { btn, tip } = setup();
        fire(btn, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        fire(btn, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.64 it stays visible while the pointer is over the tooltip itself", () => {
        const { btn, tip } = setup();
        fire(btn, "mouseenter");
        fire(btn, "mouseleave");
        fire(tip, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        fire(tip, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.65 keyboard focus shows it; blur hides it", () => {
        const { btn, tip } = setup();
        // jsdom has no input-modality tracking; stand in for the keyboard.
        vi.spyOn(btn, "matches").mockImplementation((q) => q === ":focus-visible");
        btn.focus();
        expect(tip.hasAttribute("hidden")).toBe(false);
        btn.blur();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.65 mouse-induced focus (not :focus-visible) does not show it", () => {
        const { btn, tip } = setup();
        vi.spyOn(btn, "matches").mockReturnValue(false);
        btn.focus();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.66 Escape dismisses it without moving focus; re-entering shows it again", () => {
        const { btn, tip } = setup();
        fire(btn, "mouseenter");
        btn.focus();
        btn.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(btn);
        fire(btn, "mouseleave");
        fire(btn, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
    });

    test("§7.67 it is never shown while the dialog is open", () => {
        const { btn, tip } = setup();
        fire(btn, "mouseenter");
        btn.dispatchEvent(
            new MouseEvent("click", { bubbles: true, cancelable: true, composed: true }),
        );
        expect(btn.getAttribute("aria-expanded")).toBe("true");
        expect(tip.hasAttribute("hidden")).toBe(true);
        fire(btn, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("§7.68 pointer hover alone shows it; Escape on document.body or another element dismisses it without moving focus", () => {
        const { btn, tip } = setup();
        const other = document.createElement("input");
        document.body.appendChild(other);
        other.focus();
        fire(btn, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        expect(document.activeElement).toBe(other);
        document.body.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(other);
        // Dismissal resets on re-entry; Escape from another element works too.
        fire(btn, "mouseleave");
        fire(btn, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        other.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        expect(tip.hasAttribute("hidden")).toBe(true);
        other.remove();
    });

    test("§7.68 the document Escape listener exists only while the tooltip is visible (no leak, no double-add)", () => {
        const { btn, tip } = setup();
        const add = vi.spyOn(document, "addEventListener");
        const remove = vi.spyOn(document, "removeEventListener");
        const keydownCalls = (spy: typeof add) => spy.mock.calls.filter((c) => c[0] === "keydown");
        fire(btn, "mouseenter");
        fire(tip, "mouseenter"); // a second show trigger must not add again
        expect(keydownCalls(add).length).toBe(1);
        fire(btn, "mouseleave");
        expect(keydownCalls(remove).length).toBe(0); // still hovering the tooltip
        fire(tip, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(keydownCalls(remove).length).toBe(1);
        expect(keydownCalls(remove)[0][1]).toBe(keydownCalls(add)[0][1]);
        // Showing again re-adds exactly once more; disconnecting removes it.
        fire(btn, "mouseenter");
        expect(keydownCalls(add).length).toBe(2);
        document.body.querySelector("date-time-picker")!.remove();
        expect(keydownCalls(remove).length).toBe(2);
        add.mockRestore();
        remove.mockRestore();
    });
});

describe("DateTimePicker — form reset", () => {
    function inForm(): { form: HTMLFormElement; el: DateTimePicker } {
        const form = document.createElement("form");
        document.body.appendChild(form);
        const el = document.createElement("date-time-picker") as DateTimePicker;
        for (const [k, v] of Object.entries(base({ name: "when", value: "2026-10-01" })))
            el.setAttribute(k, v);
        el.labels = LABELS;
        form.appendChild(el);
        type(field(), "09/10/2026");
        blur(field());
        return { form, el };
    }

    test.each(["", "Europe/London"])(
        "Cancel and Escape keep the chosen zone but form reset restores %j",
        async (initial) => {
            const changed = vi.fn();
            const dateChanged = vi.fn();
            const form = document.body.appendChild(document.createElement("form"));
            const el = document.createElement("date-time-picker") as DateTimePicker;
            for (const [key, value] of Object.entries(
                base({
                    name: "when",
                    value: "2026-03-15",
                    "time-zone": initial,
                    "confirm-on-select": "false",
                }),
            ))
                el.setAttribute(key, value);
            el.labels = { ...LABELS, timeZone: "Zone" };
            el.timeZones = ["Europe/London", "Asia/Tokyo"];
            el.onTimeZoneChange = changed;
            el.onChange = dateChanged;
            form.append(el);
            await open();
            const select = el.querySelector<HTMLSelectElement>(
                ".date-time-picker-time-zone-select",
            )!;
            const panel = el.querySelector<HTMLElement>(".date-time-picker-dialog")!;
            const choose = (zone: string) => {
                select.value = zone;
                select.dispatchEvent(new Event("change", { bubbles: true }));
            };
            const submitted = () => {
                const data = new FormData(form);
                return [data.get("when"), data.get("when-time-zone")];
            };
            el.querySelector<HTMLButtonElement>('[data-date="2026-03-20"]')!.click();
            choose("Asia/Tokyo");
            choose("Asia/Tokyo");
            el.querySelector<HTMLButtonElement>(".date-time-picker-cancel")!.click();
            expect(panel.hidden).toBe(true);
            expect(submitted()).toEqual(["2026-03-15", "Asia/Tokyo"]);
            el.querySelector<HTMLButtonElement>(".date-time-picker-button")!.click();
            choose("");
            panel.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
            expect(panel.hidden).toBe(true);
            expect(submitted()).toEqual(["2026-03-15", ""]);
            el.querySelector<HTMLButtonElement>(".date-time-picker-button")!.click();
            choose("Asia/Tokyo");
            form.addEventListener("reset", (event) => event.preventDefault(), { once: true });
            form.reset();
            await vi.advanceTimersByTimeAsync(1);
            expect(panel.hidden).toBe(false);
            expect(submitted()).toEqual(["2026-03-15", "Asia/Tokyo"]);
            form.reset();
            await vi.advanceTimersByTimeAsync(1);
            expect(panel.hidden).toBe(true);
            expect(submitted()).toEqual(["2026-03-15", initial]);
            expect(select.value).toBe(initial);
            expect(
                el.querySelector(".date-time-picker")?.getAttribute("data-time-zone") ??
                    el.getAttribute("data-time-zone"),
            ).toBe(initial || null);
            expect(changed.mock.calls).toEqual([["Asia/Tokyo"], [""], ["Asia/Tokyo"]]);
            expect(dateChanged).not.toHaveBeenCalled();
            el.remove();
        },
    );

    test.each(["rebuild", "disconnect"])(
        "retired controls cannot update the live picker after %s",
        async (mode) => {
            const onChange = vi.fn();
            const onTimeZoneChange = vi.fn();
            const el = mount(
                base({ value: "2026-03-15", name: "when", "time-zone": "Europe/London" }),
                {
                    labels: { ...LABELS, timeZone: "Zone" },
                    timeZones: ["Europe/London", "Asia/Tokyo"],
                    onChange,
                    onTimeZoneChange,
                },
            );
            await open();
            const oldDay = day("2026-03-20");
            const oldField = field();
            const oldZone = el.querySelector<HTMLSelectElement>(
                ".date-time-picker-time-zone-select",
            )!;
            const oldTrigger = trigger();
            if (mode === "rebuild") el.toggleAttribute("show-week-numbers", true);
            else el.remove();
            oldZone.value = "Asia/Tokyo";
            oldZone.dispatchEvent(new Event("change", { bubbles: true }));
            oldDay.click();
            type(oldField, "24/03/2026");
            blur(oldField);
            oldTrigger.click();
            if (mode === "disconnect") document.body.append(el);
            await flush();
            expect(onTimeZoneChange).not.toHaveBeenCalled();
            expect(onChange).not.toHaveBeenCalled();
            expect(el.timeZone).toBe("Europe/London");
            expect(el.value).toBe("2026-03-15");
            expect(el.open).toBe(false);
            await open();
            day("2026-03-25").click();
            expect(onChange).toHaveBeenCalledExactlyOnceWith("2026-03-25");
        },
    );

    test("a form reset restores the initial date in the field, the element and the form", async () => {
        const { form, el } = inForm();
        expect(new FormData(form).get("when")).toBe("2026-10-09");
        form.reset();
        await vi.advanceTimersByTimeAsync(1);
        expect(el.value).toBe("2026-10-01");
        expect(new FormData(form).get("when")).toBe("2026-10-01");
        expect(field().value).toBe("01 Oct 2026");
    });

    test("a newer edit in a rebuilt field survives the pending reset tick", async () => {
        const { form, el } = inForm();
        const previous = field();
        el.toggleAttribute("show-week-numbers", true);
        expect(field()).not.toBe(previous);
        form.reset();
        field().value = "12/10/2026";
        field().dispatchEvent(new Event("input", { bubbles: true }));
        await vi.advanceTimersByTimeAsync(1);
        expect(field().value).toBe("12/10/2026");
        expect(new FormData(form).get("when")).toBe("2026-10-12");
    });

    test.each([1, 2])(
        "paired resets restore the original date when reset %i is cancelled",
        async (cancelled) => {
            const { form, el } = inForm();
            expect(new FormData(form).get("when")).toBe("2026-10-09");
            let attempt = 0;
            form.addEventListener("reset", (event) => {
                if (++attempt === cancelled) event.preventDefault();
            });
            form.reset();
            form.reset();
            await vi.advanceTimersByTimeAsync(1);
            expect(el.value).toBe("2026-10-01");
            expect(new FormData(form).get("when")).toBe("2026-10-01");
            expect(field().value).toBe("01 Oct 2026");
        },
    );

    test("a cancelled reset changes nothing", async () => {
        const { form } = inForm();
        form.addEventListener("reset", (event) => event.preventDefault());
        form.reset();
        await vi.advanceTimersByTimeAsync(1);
        expect(new FormData(form).get("when")).toBe("2026-10-09");
    });
});

describe("<date-time-picker> — worldwide equity (P17-T1 to T3)", () => {
    test("§7.90 the heading names the Gregorian month the grid shows, in any locale's own calendar", async () => {
        for (const locale of ["fa-IR", "th-TH", "ja-JP-u-ca-japanese", "ar-SA"]) {
            document.body.replaceChildren();
            mount(base({ locale, value: "2026-03-15" }));
            await open();
            // 2026 in ASCII or in the locale's numbering system, never 2569 (Buddhist), 1404 (Solar Hijri), 1447 (Hijri) or 令和8.
            const digits = new Intl.NumberFormat(locale, { useGrouping: false }).format(2026);
            expect(periodText(), locale).toContain(digits);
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
        const el = mount(base({ value: "2026-03-15" }));
        host.appendChild(el);
        await open();
        press(grid(), "ArrowLeft");
        await flush();
        expect(cursorDate()).toBe("2026-03-16");
        press(grid(), "ArrowRight");
        await flush();
        expect(cursorDate()).toBe("2026-03-15");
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

    test("read-only keeps focus on the field and refuses a late day selection", async () => {
        const onChange = vi.fn();
        const el = mount(base({ value: "2026-12-07" }), { onChange });
        await open();
        day("2026-12-15").focus();
        el.readonly = true;
        expect(document.activeElement).toBe(field());
        click(day("2026-12-15"));
        await flush();
        expect(onChange).not.toHaveBeenCalled();
        expect(el.value).toBe("2026-12-07");
    });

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
            const el = mount(
                base({
                    value: options.value,
                    "time-zone": options.timeZone,
                    "confirm-on-select": "false",
                }),
                { labels, onChange },
            );
            await open();
            const panel = document.querySelector<HTMLElement>(".date-time-picker-dialog")!;
            const clickDate = panel.querySelector<HTMLButtonElement>('[data-date="2026-12-15"]')!;
            const confirm = panel.querySelector<HTMLButtonElement>(".date-time-picker-confirm")!;
            const clear = panel.querySelector<HTMLButtonElement>(".date-time-picker-clear")!;
            click(clickDate);
            await flush();
            expect(panel.hidden).toBe(false);
            expect(submitted()).toEqual(both);
            el.toggleAttribute(lock, true);
            await flush();
            expect(panel.hidden).toBe(true);
            click(confirm);
            await flush();
            click(clear);
            await flush();
            expect(onChange).not.toHaveBeenCalled();
            expect(submitted()).toEqual(lock === "disabled" ? [] : both);
            el.toggleAttribute(lock, false);
            await flush();
            expect(submitted()).toEqual(both);
            await open();
            click(confirm);
            await flush();
            expect(onChange).not.toHaveBeenCalled();
            expect(submitted()).toEqual(both);
        },
    );

    test("§7.94 a disabled picker submits nothing, neither its date nor its time zone; read-only still submits", async () => {
        const el = mount(base({ value: "2026-12-07", "time-zone": "Europe/London" }), {
            labels: { ...LABELS, timeZone: "Zone" },
        });
        await flush();
        expect(submitted()).toEqual(both);
        el.setAttribute("disabled", "");
        await flush();
        expect(submitted()).toEqual([]);
        el.removeAttribute("disabled");
        await flush();
        expect(submitted()).toEqual(both);
        el.setAttribute("readonly", "");
        await flush();
        expect(submitted()).toEqual(both);
    });
});

describe("P72-T1", () => {
    test("§7.95 a rejected typed edit fails native validation until Escape or a correction clears it", async () => {
        mount(base({ value: "2026-12-07", locale: "en-GB" }));
        await flush();
        const valid = () => field().validity.valid;
        expect(valid()).toBe(true);
        type(field(), "31/02/2026");
        blur(field());
        await flush();
        expect(valid()).toBe(false);
        expect(field().validationMessage).not.toBe("");
        press(field(), "Escape");
        await flush();
        expect(valid()).toBe(true);
        type(field(), "32/01/2026");
        blur(field());
        await flush();
        expect(valid()).toBe(false);
        type(field(), "08/12/2026");
        blur(field());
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
        const picker = mount(
            base({ value: "2026-03-01", max: wide, "time-zone": "Europe/London" }),
            { labels: { ...LABELS, timeZone: "Time zone" }, onChange },
        );
        await flush();
        const limit = (max: string) => picker.setAttribute("max", max);
        type(field(), text);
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
        blur(field());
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

    test("§7.110 changing the parser, veto, locale or mode keeps the draft and rechecks it", async () => {
        const picker = mount(base({ value: "2026-03-01", "time-zone": "Europe/London" }), {
            labels: { ...LABELS, timeZone: "Time zone" },
        });
        await flush();
        const text = "04/05/2026";
        type(field(), text);
        expect(sent()).toEqual(["2026-05-04", "Europe/London"]);
        picker.parseInput = () => null;
        expect(field().checkValidity()).toBe(false);
        expect(sent()).toEqual([null, null]);
        picker.parseInput = () => "2026-04-09";
        expect(sent()).toEqual(["2026-04-09", "Europe/London"]);
        picker.isDateDisabled = (day) => day === "2026-04-09";
        expect(sent()).toEqual([null, null]);
        picker.parseInput = undefined;
        picker.locale = "en-US";
        expect(field().value).toBe(text);
        expect(sent()).toEqual(["2026-04-05", "Europe/London"]);
        picker.mode = "time";
        expect(field().value).toBe(text);
        expect(field().checkValidity()).toBe(false);
        expect(sent()).toEqual([null, null]);
        picker.mode = "date";
        expect(field().checkValidity()).toBe(true);
        expect(sent()).toEqual(["2026-04-05", "Europe/London"]);
    });

    test("§7.110 a form gets a date as it is typed, and nothing for one that is refused", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-12-07", "time-zone": "Europe/London" }), {
            labels: { ...LABELS, timeZone: "Time zone" },
            onChange,
        });
        await flush();
        expect(sent()).toEqual(["2026-12-07", "Europe/London"]);
        type(field(), "08/12/2026");
        expect(sent()).toEqual(["2026-12-08", "Europe/London"]);
        type(field(), "31/02/2026");
        expect(sent()).toEqual([null, null]);
        expect(field().validity.valid).toBe(false);
        // Not marked yet: the person is still typing.
        expect(field().getAttribute("aria-invalid")).toBeNull();
        type(field(), "");
        expect(sent()).toEqual(["", "Europe/London"]);
        expect(field().validity.valid).toBe(true);
        type(field(), "31/02/2026");
        press(field(), "Escape");
        expect(sent()).toEqual(["2026-12-07", "Europe/London"]);
        expect(field().validity.valid).toBe(true);
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.111 with every day blocked, Confirm says so and commits nothing", async () => {
        const onChange = vi.fn();
        mount(base({}), { onChange, isDateDisabled: () => true });
        await flush();
        await open();
        expect(cursorDate()).toBe("2026-03-15");
        expect(confirm().getAttribute("aria-disabled")).toBe("true");
        click(confirm());
        await flush();
        expect(onChange).not.toHaveBeenCalled();
        expect(sent()[0]).toBe("");
        expect(dialog().hidden).toBe(false);
    });

    test("§7.111 a first day more than a year ahead is the day offered", async () => {
        const onChange = vi.fn();
        mount(base({ min: "2028-01-10" }), { onChange });
        await flush();
        await open();
        expect(cursorDate()).toBe("2028-01-10");
        expect(confirm().getAttribute("aria-disabled")).toBeNull();
        click(confirm());
        await flush();
        expect(onChange).toHaveBeenCalledExactlyOnceWith("2028-01-10");
    });

    test("§7.111 a day blocked since it was chosen is refused, and the value already committed stays", async () => {
        const onChange = vi.fn();
        let blocked = false;
        mount(base({ value: "2026-03-10", "confirm-on-select": "false" }), {
            onChange,
            isDateDisabled: () => blocked,
        });
        await flush();
        await open();
        click(day("2026-03-12"));
        await flush();
        blocked = true;
        click(confirm());
        await flush();
        expect(dialog().hidden).toBe(false);
        expect(sent()[0]).toBe("2026-03-10");
        press(dialog(), "Escape");
        await open();
        expect(confirm().getAttribute("aria-disabled")).toBeNull();
        click(confirm());
        await flush();
        expect(dialog().hidden).toBe(true);
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.111 a blocked day does not stop a time", async () => {
        const onChange = vi.fn();
        mount(base({ mode: "time" }), {
            labels: TIME_LABELS,
            onChange,
            isDateDisabled: () => true,
        });
        await flush();
        await open();
        click(confirm());
        await flush();
        expect(onChange).toHaveBeenCalledExactlyOnceWith("10:30");
    });

    test("§7.112 keys pressed while an input method composes are left to it", async () => {
        const onChange = vi.fn();
        mount(base({ value: "2026-12-07" }), { onChange });
        await flush();
        type(field(), "08/12/2026");
        press(field(), "Enter", { isComposing: true });
        press(field(), "Escape", { keyCode: 229 });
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
        press(field(), "Enter");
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
        const onChange = vi.fn();
        mount(base({ locale: "en-US", value: "2026-12-07" }), { onChange });
        expect(field().value).toBe("Dec 07, 2026");
        type(field(), "Dec 08, 2026");
        press(field(), "Enter");
        await flush();
        expect(onChange).toHaveBeenCalledWith("2026-12-08");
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
    // Each clause below gives its props the way the other catalogs do; here they become attributes or properties.
    const build = (props: Record<string, unknown>) => {
        const { labels, shortcuts, onChange, ...rest } = props;
        const attrs = Object.fromEntries(
            Object.entries(rest).map(([name, value]) => [
                name.replace(/[A-Z]/g, (c) => `-${c.toLowerCase()}`),
                value === true ? "" : String(value),
            ]),
        );
        const el = mount(base(attrs), { labels, shortcuts, onChange } as MountOptions);
        return { unmount: () => el.remove() };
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
        mount(base({ value: "2026-03-18T09:00", mode: "datetime" }), { labels: TIME_LABELS });
        await open();
        await settled();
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

// =====================================================================
// A press on the icon inside the trigger (§7.108, tasks.md P97-T11)
// =====================================================================

describe("P97-T11: a press on the icon", () => {
    test("§7.108 opens the dialog and leaves it open, as a press on the rest of the button does", async () => {
        const picker = document.createElement("date-time-picker") as DateTimePicker;
        picker.label = "Appointment date";
        picker.labels = LABELS;
        document.body.append(picker);
        const trigger = () => picker.querySelector<HTMLButtonElement>(".date-time-picker-button")!;
        const pressIcon = async () => {
            picker
                .querySelector(".date-time-picker-icon")!
                .dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
            await Promise.resolve();
        };
        await pressIcon();
        expect(trigger().getAttribute("aria-expanded")).toBe("true");
        await pressIcon();
        expect(trigger().getAttribute("aria-expanded")).toBe("false");
        picker.remove();
    });
});

test("hour, minute and meridiem changes are drafts until confirmed", () => {
    const onChange = vi.fn();
    const el = mount(base({ mode: "time", value: "01:30", locale: "en-US" }), {
        labels: TIME_LABELS,
        onChange,
    });
    el.hour12 = true;
    el.minuteStep = 15;
    el.confirmOnSelect = false;
    const openTime = () => el.openDialog();
    const current = () => el.value;
    const panel = dialog();
    const select = (unit: string, value: string) => {
        const control = panel.querySelector<HTMLSelectElement>(".date-time-picker-" + unit)!;
        control.value = value;
        expect(control.value).toBe(value);
        control.dispatchEvent(new Event("change", { bubbles: true }));
    };
    openTime();
    select("hour", "11");
    select("minute", "45");
    select("meridiem", "pm");
    expect(current()).toBe("01:30");
    panel.querySelector<HTMLButtonElement>(".date-time-picker-cancel")!.click();
    openTime();
    expect(panel.querySelector<HTMLSelectElement>(".date-time-picker-minute")!.value).toBe("30");
    expect(onChange).not.toHaveBeenCalled();
    select("hour", "0");
    select("minute", "15");
    select("meridiem", "pm");
    panel.querySelector<HTMLButtonElement>(".date-time-picker-confirm")!.click();
    expect(current()).toBe("12:15");
    expect(onChange).toHaveBeenCalledExactlyOnceWith("12:15");
    el.hour12 = undefined;
    el.confirmOnSelect = undefined;
    expect(el.hour12).toBe(true);
    expect(el.confirmOnSelect).toBe(false);
});

test("live input identifiers keep the external label attached without replacing a typed field", () => {
    const el = mount(base({ value: "2026-03-15" }));
    const input = field();
    const original = el.fieldId;
    const label = document.body.appendChild(document.createElement("label"));
    label.htmlFor = "appointment";
    input.focus();
    type(input, "20/03");
    el.inputId = label.htmlFor;
    el.describedBy = "hint";
    el.placeholder = "DD/MM/YYYY";
    el.required = true;
    expect(el.fieldId).toBe(label.htmlFor);
    expect(label.control).toBe(input);
    expect(input.getAttribute("aria-describedby")).toBe("hint");
    expect(input.placeholder).toBe("DD/MM/YYYY");
    expect(input.required).toBe(true);
    expect(document.activeElement).toBe(input);
    expect(input.value).toBe("20/03");
    el.inputId = "";
    el.describedBy = undefined;
    el.placeholder = undefined;
    el.required = false;
    expect(input.id).toBe(original);
    expect(label.control).toBeNull();
    expect(input.hasAttribute("aria-describedby")).toBe(false);
    expect(input.placeholder).toBe("");
    expect(input.required).toBe(false);
});

test("live constraints, names and time zone options keep the form in sync", () => {
    const el = mount(base({ value: "2026-03-15" }), { labels: { ...LABELS, timeZone: "Zone" } });
    const form = document.body.appendChild(document.createElement("form"));
    form.append(el);
    el.name = "slot";
    el.today = "2026-03-18";
    el.min = "2026-03-12";
    el.max = "2026-03-20";
    el.firstDayOfWeek = 7;
    el.showWeekNumbers = true;
    el.confirmOnSelect = true;
    el.timeZone = "Asia/Tokyo";
    const zones = ["Asia/Tokyo"];
    const names = { "Asia/Tokyo": "Tokyo" };
    el.timeZones = zones;
    el.timeZoneLabels = names;
    zones.length = 0;
    names["Asia/Tokyo"] = "changed";
    el.timeZones!.pop();
    el.timeZoneLabels["Asia/Tokyo"] = "changed again";
    el.openDialog();
    expect(el.firstDayOfWeek).toBe(0);
    expect(el.confirmOnSelect).toBe(true);
    expect(day("2026-03-18").hasAttribute("data-today")).toBe(true);
    expect(day("2026-03-21").getAttribute("aria-disabled")).toBe("true");
    expect(day("2026-03-11").getAttribute("aria-disabled")).toBe("true");
    expect(el.timeZones).toEqual(["Asia/Tokyo"]);
    expect(
        el.querySelector("select.date-time-picker-time-zone-select option:checked")?.textContent,
    ).toBe("Tokyo");
    el.closeDialog(false);
    el.readonly = true;
    el.openDialog();
    expect(el.open).toBe(false);
    expect(new FormData(form).get("slot-time-zone")).toBe("Asia/Tokyo");
    el.readonly = false;
    el.disabled = true;
    expect([...new FormData(form).keys()]).toEqual([]);
    el.disabled = false;
    el.min = undefined;
    el.max = undefined;
    el.today = undefined;
    el.firstDayOfWeek = undefined;
    el.showWeekNumbers = false;
    el.name = "";
    el.timeZones = undefined;
    el.timeZoneLabels = undefined;
    expect(el.timeZones).toBeUndefined();
    expect(el.timeZoneLabels).toEqual({});
    expect(new FormData(form).get("date-time")).toBe("2026-03-15");
    el.openDialog();
    expect(day("2026-03-21").hasAttribute("data-disabled")).toBe(false);
    expect(day("2026-03-11").hasAttribute("data-disabled")).toBe(false);
});
