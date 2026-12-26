// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, test, vi } from "vitest";
import nunjucks from "nunjucks";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

import {
    CALENDAR,
    addDays,
    addMonths,
    autoInit,
    dayLabel,
    daysInMonth,
    defaultFormatValue,
    firstDayOfWeekFor,
    formatIsoDate,
    formatIsoTime,
    fromEpochDay,
    initDateTimePicker,
    isoWeek,
    joinValue,
    localeUsesHour12,
    monthMatrix,
    monthNames,
    nextDateTimePickerId,
    normalizeDigits,
    numericFieldOrder,
    pad,
    parseDateInput,
    parseDateTimeInput,
    gregorian,
    parseIsoDate,
    parseIsoTime,
    parseTimeInput,
    splitValue,
    toEpochDay,
    weekdayOf,
    withinRange,
} from "./date-time-picker.client.js";

// ---------------------------------------------------------------------
// Nunjucks env that can resolve `./date-time-picker.njk` from this dir.
// ---------------------------------------------------------------------

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const env = nunjucks.configure(__dirname, {
    autoescape: true,
    throwOnUndefined: false,
    trimBlocks: true,
    lstripBlocks: true,
});

const LABELS = {
    previousYear: "Previous year",
    previousMonth: "Previous month",
    previousWeek: "Previous week",
    previousDay: "Previous day",
    nextDay: "Next day",
    nextWeek: "Next week",
    nextMonth: "Next month",
    nextYear: "Next year",
    confirm: "Confirm",
    cancel: "Cancel",
    hour: "Hour",
    minute: "Minute",
    meridiem: "Time of day",
    week: "Wk",
    clear: "Clear",
};

function renderMacro(opts: Record<string, unknown>): string {
    const src =
        `{% from "./date-time-picker.njk" import dateTimePicker %}` + `{{ dateTimePicker(opts) }}`;
    return env.renderString(src, { opts });
}

function renderMacroWithCaller(opts: Record<string, unknown>, body: string): string {
    const src =
        `{% from "./date-time-picker.njk" import dateTimePicker %}` +
        `{% call dateTimePicker(opts) %}${body}{% endcall %}`;
    return env.renderString(src, { opts });
}

function mountIntoBody(html: string): HTMLElement {
    document.body.innerHTML = html;
    return document.body.querySelector("[data-lily-date-time-picker-root]") as HTMLElement;
}

type Parts = {
    root: HTMLElement;
    input: HTMLInputElement;
    button: HTMLButtonElement;
    dialog: HTMLElement;
    hiddenInput: HTMLInputElement;
    api: ReturnType<typeof initDateTimePicker>;
};

/** Render + mount + init in one step, returning the DOM parts. */
function setup(opts: Record<string, unknown> = {}, initOpts: Record<string, unknown> = {}): Parts {
    const root = mountIntoBody(renderMacro({ label: "Appointment date", labels: LABELS, ...opts }));
    const api = initDateTimePicker(root, { locale: "en-GB", ...initOpts });
    return {
        root,
        input: root.querySelector(".date-time-picker-input") as HTMLInputElement,
        button: root.querySelector(".date-time-picker-button") as HTMLButtonElement,
        dialog: root.querySelector(".date-time-picker-dialog") as HTMLElement,
        hiddenInput: root.querySelector('input[type="hidden"]') as HTMLInputElement,
        api,
    };
}

function click(el: Element): void {
    el.dispatchEvent(new window.MouseEvent("click", { bubbles: true }));
}

function keydown(el: Element, key: string, extra: Record<string, unknown> = {}): void {
    el.dispatchEvent(
        new window.KeyboardEvent("keydown", {
            key,
            bubbles: true,
            cancelable: true,
            ...extra,
        }),
    );
}

function dayButtons(dialog: HTMLElement): HTMLButtonElement[] {
    return Array.from(dialog.querySelectorAll(".date-time-picker-day"));
}

function dayButton(dialog: HTMLElement, iso: string): HTMLButtonElement {
    return dialog.querySelector(`.date-time-picker-day[data-date="${iso}"]`) as HTMLButtonElement;
}

function cursorDate(dialog: HTMLElement): string {
    return dayButtons(dialog).find((d) => d.getAttribute("tabindex") === "0")?.dataset.date ?? "";
}

function periodText(dialog: HTMLElement): string {
    return dialog.querySelector(".date-time-picker-period")?.textContent?.trim() ?? "";
}

beforeEach(() => {
    document.body.innerHTML = "";
});

afterEach(() => {
    document.body.innerHTML = "";
});

// =====================================================================
// Pure arithmetic (mirrors §3, §4.4) -- §7.1-§7.9
// =====================================================================

describe("DateTimePicker -- pure arithmetic (§7.1-§7.9)", () => {
    test("§7.1 parseIsoDate rejects impossible dates and accepts real ones", () => {
        expect(parseIsoDate("2026-02-31")).toBeNull();
        expect(parseIsoDate("2026-03-01")).toEqual({ year: 2026, month: 3, day: 1 });
        expect(parseIsoDate("not-a-date")).toBeNull();
    });

    test("§7.1 daysInMonth handles leap years", () => {
        expect(daysInMonth(2024, 2)).toBe(29);
        expect(daysInMonth(2100, 2)).toBe(28);
        expect(daysInMonth(2026, 4)).toBe(30);
    });

    test("§7.2 addDays crosses month and year boundaries, forwards and backwards", () => {
        expect(addDays("2026-01-31", 1)).toBe("2026-02-01");
        expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
        expect(addDays("2026-01-01", -1)).toBe("2025-12-31");
    });

    test("§7.2 addMonths clamps rather than rolling over", () => {
        expect(addMonths("2026-01-31", 1)).toBe("2026-02-28");
        expect(addMonths("2024-01-31", 1)).toBe("2024-02-29");
    });

    test("§7.2 addMonths with a negative delta crosses the year boundary correctly", () => {
        expect(addMonths("2026-01-15", -1)).toBe("2025-12-15");
        expect(addMonths("2026-01-15", -13)).toBe("2024-12-15");
    });

    test("§7.3 weekdayOf returns 0 for Sunday", () => {
        // 2026-03-01 is a Sunday.
        expect(weekdayOf("2026-03-01")).toBe(0);
    });

    test("§7.3 isoWeek matches the ISO-8601 definition on the known-hard cases", () => {
        expect(isoWeek("2026-01-01")).toBe(1);
        expect(isoWeek("2021-01-03")).toBe(53);
    });

    test("§7.4 toEpochDay / fromEpochDay round-trip", () => {
        const date = { year: 2026, month: 7, day: 28 };
        expect(fromEpochDay(toEpochDay(date))).toEqual(date);
    });

    test("§7.5 splitValue / joinValue round-trip per mode, and refuse a half datetime", () => {
        expect(splitValue("2026-03-01", "date")).toEqual({ date: "2026-03-01", time: "" });
        expect(splitValue("09:30", "time")).toEqual({ date: "", time: "09:30" });
        expect(splitValue("2026-03-01T09:30", "datetime")).toEqual({
            date: "2026-03-01",
            time: "09:30",
        });
        expect(joinValue("2026-03-01", "09:30", "datetime")).toBe("2026-03-01T09:30");
        expect(joinValue("2026-03-01", "", "datetime")).toBe("");
        expect(joinValue("", "09:30", "datetime")).toBe("");
    });

    test("§7.6 monthMatrix always returns 6 x 7 and starts on firstDayOfWeek", () => {
        const weeks = monthMatrix(2026, 3, 1);
        expect(weeks.length).toBe(6);
        for (const week of weeks) expect(week.length).toBe(7);
        // Monday first: 2026-03-01 is a Sunday, so the grid should start the
        // Monday before it.
        expect(weekdayOf(weeks[0][0])).toBe(1);
    });

    test("§7.7 firstDayOfWeekFor gives Monday for en-GB, Sunday for en-US, Monday for an unknown tag", () => {
        expect(firstDayOfWeekFor("en-GB")).toBe(1);
        expect(firstDayOfWeekFor("en-US")).toBe(0);
        expect(firstDayOfWeekFor("xx-ZZ")).toBe(1);
    });

    test("§7.8 parseDateInput reads ISO, locale-ordered numerics, and written months", () => {
        expect(parseDateInput("2026-03-04", "en-GB")).toBe("2026-03-04");
        expect(parseDateInput("03/04/2026", "en-GB")).toBe("2026-04-03");
        expect(parseDateInput("03/04/2026", "en-US")).toBe("2026-03-04");
        expect(parseDateInput("27-Jun-2025", "en-GB")).toBe("2025-06-27");
    });

    test("§7.8 parseDateInput returns null for junk and for impossible dates", () => {
        expect(parseDateInput("not a date", "en-GB")).toBeNull();
        expect(parseDateInput("31/02/2026", "en-GB")).toBeNull();
    });

    test("§7.9 parseTimeInput reads 9:30, 0930, 9.30, 1:30pm, and rejects 25:00", () => {
        expect(parseTimeInput("9:30")).toBe("09:30");
        expect(parseTimeInput("0930")).toBe("09:30");
        expect(parseTimeInput("9.30")).toBe("09:30");
        expect(parseTimeInput("1:30pm")).toBe("13:30");
        expect(parseTimeInput("25:00")).toBeNull();
    });
});

// =====================================================================
// Markup contract (mirrors §4.3) -- §7.10-§7.17
// =====================================================================

describe("DateTimePicker -- markup contract (§7.10-§7.17)", () => {
    test("§7.10 renders the trigger with aria-haspopup=dialog, aria-expanded=false, and aria-controls pointing at the dialog", () => {
        const { button, dialog } = setup();
        expect(button.getAttribute("aria-haspopup")).toBe("dialog");
        expect(button.getAttribute("aria-expanded")).toBe("false");
        expect(button.getAttribute("aria-controls")).toBe(dialog.id);
        expect(dialog.getAttribute("role")).toBe("dialog");
    });

    test("§7.10 the glyph renders inside .date-time-picker-icon with aria-hidden=true", () => {
        const { root } = setup();
        const icon = root.querySelector(".date-time-picker-icon") as HTMLElement;
        expect(icon.textContent).toBe(CALENDAR);
        expect(CALENDAR.codePointAt(0)).toBe(0x1f4c5);
        expect(icon.getAttribute("aria-hidden")).toBe("true");
    });

    test("§7.11 aria-label names both the trigger and the dialog", () => {
        const { button, dialog } = setup({ label: "Appointment date" });
        expect(button.getAttribute("aria-label")).toBe("Appointment date");
        expect(dialog.getAttribute("aria-label")).toBe("Appointment date");
    });

    test("§7.12 the hidden input carries name and the ISO value; the visible field carries the raw value pre-hydration and the formatted value after", () => {
        const html = renderMacro({
            label: "Appointment date",
            labels: LABELS,
            value: "2026-03-01",
            name: "appointment",
        });
        const bare = mountIntoBody(html);
        const hidden = bare.querySelector('input[type="hidden"]') as HTMLInputElement;
        expect(hidden.name).toBe("appointment");
        expect(hidden.value).toBe("2026-03-01");
        // Pre-hydration the visible field shows the raw ISO string -- the
        // macro cannot call Intl. See spec/index.md §5.7.
        const field = bare.querySelector(".date-time-picker-input") as HTMLInputElement;
        expect(field.value).toBe("2026-03-01");

        const { input } = setup({ value: "2026-03-01" });
        expect(input.value).not.toBe("2026-03-01");
        expect(input.value).toContain("2026");
    });

    test("§7.13 the dialog is hidden until the trigger is activated", () => {
        const { button, dialog } = setup();
        expect(dialog.hasAttribute("hidden")).toBe(true);
        click(button);
        expect(dialog.hasAttribute("hidden")).toBe(false);
        expect(button.getAttribute("aria-expanded")).toBe("true");
    });

    test("§7.14 the grid renders 6 rows x 7 day cells, with data-outside on adjacent-month days", () => {
        const { button, dialog } = setup({ value: "2026-03-15" });
        click(button);
        const rows = dialog.querySelectorAll(".date-time-picker-calendar tbody tr");
        expect(rows.length).toBe(6);
        for (const row of Array.from(rows)) {
            expect(row.querySelectorAll(".date-time-picker-day").length).toBe(7);
        }
        const outside = dayButtons(dialog).filter((b) => b.hasAttribute("data-outside"));
        expect(outside.length).toBeGreaterThan(0);
    });

    test("§7.15 exactly one day carries tabindex=0", () => {
        const { button, dialog } = setup({ value: "2026-03-15" });
        click(button);
        const tabbable = dayButtons(dialog).filter((b) => b.getAttribute("tabindex") === "0");
        expect(tabbable.length).toBe(1);
        expect(tabbable[0].getAttribute("data-date")).toBe("2026-03-15");
    });

    test("§7.16 extra attributes spread onto the root; data-mode reflects mode", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Appointment date",
                labels: LABELS,
                mode: "datetime",
                attributes: { "data-analytics": "booking-widget" },
            }),
        );
        expect(root.getAttribute("data-mode")).toBe("datetime");
        expect(root.getAttribute("data-analytics")).toBe("booking-widget");
    });

    test("§7.17 a {% call %} body replaces the glyph", () => {
        const root = mountIntoBody(
            renderMacroWithCaller(
                { label: "Appointment date", labels: LABELS },
                '<svg data-testid="custom" aria-hidden="true"></svg>',
            ),
        );
        const custom = root.querySelector("[data-testid='custom']")!;
        expect(custom.closest("button")?.className).toBe("date-time-picker-button");
        expect(root.querySelector(".date-time-picker-icon")).toBeNull();
    });
});

// =====================================================================
// Selection and commit (mirrors §5.3) -- §7.18-§7.23
// =====================================================================

describe("DateTimePicker -- selection and commit (§7.18-§7.23)", () => {
    test("§7.18 clicking a day in date mode commits, fires onChange, and closes", () => {
        const onChange = vi.fn();
        const { button, dialog, hiddenInput } = setup({ value: "2026-03-01" }, { onChange });
        click(button);
        click(dayButton(dialog, "2026-03-15"));
        expect(hiddenInput.value).toBe("2026-03-15");
        expect(onChange).toHaveBeenCalledWith("2026-03-15");
        expect(dialog.hasAttribute("hidden")).toBe(true);
    });

    test("§7.19 with confirmOnSelect false, clicking a day does not commit; Confirm does", () => {
        const { button, dialog, hiddenInput } = setup({
            value: "2026-03-01",
            confirmOnSelect: false,
        });
        click(button);
        click(dayButton(dialog, "2026-03-15"));
        expect(hiddenInput.value).toBe("2026-03-01");
        expect(dialog.hasAttribute("hidden")).toBe(false);
        click(dialog.querySelector(".date-time-picker-confirm")!);
        expect(hiddenInput.value).toBe("2026-03-15");
        expect(dialog.hasAttribute("hidden")).toBe(true);
    });

    test("§7.20 Cancel closes without changing value", () => {
        const { button, dialog, hiddenInput } = setup({ value: "2026-03-01" });
        click(button);
        click(dayButton(dialog, "2026-03-15"));
        // Re-open and cancel; commit-on-select already closed the dialog, so
        // reopen for this case with confirmOnSelect off instead.
        const {
            button: b2,
            dialog: d2,
            hiddenInput: h2,
        } = setup({ value: "2026-03-01", confirmOnSelect: false, name: "cancel-case" });
        click(b2);
        click(dayButton(d2, "2026-03-20"));
        click(d2.querySelector(".date-time-picker-cancel")!);
        expect(h2.value).toBe("2026-03-01");
        expect(d2.hasAttribute("hidden")).toBe(true);
    });

    test("§7.21 Escape closes without changing value", () => {
        const { button, dialog, hiddenInput } = setup({
            value: "2026-03-01",
            confirmOnSelect: false,
        });
        click(button);
        click(dayButton(dialog, "2026-03-20"));
        keydown(dialog, "Escape");
        expect(hiddenInput.value).toBe("2026-03-01");
        expect(dialog.hasAttribute("hidden")).toBe(true);
    });

    test("§7.22 the clear button renders only when labels.clear is set, and commits ''", () => {
        const withoutClear = setup({ labels: { ...LABELS, clear: undefined } });
        expect(withoutClear.dialog.querySelector(".date-time-picker-clear")).toBeNull();

        const { button, dialog, hiddenInput } = setup({
            value: "2026-03-01",
            name: "with-clear",
        });
        click(button);
        const clearButton = dialog.querySelector(".date-time-picker-clear")!;
        expect(clearButton).not.toBeNull();
        click(clearButton);
        expect(hiddenInput.value).toBe("");
    });

    test("§7.23 onChange does not fire when the committed value is unchanged", () => {
        const onChange = vi.fn();
        const { button, dialog } = setup({ value: "2026-03-01" }, { onChange });
        click(button);
        click(dayButton(dialog, "2026-03-01"));
        expect(onChange).not.toHaveBeenCalled();
    });
});

// =====================================================================
// Keyboard (mirrors §6.2) -- §7.24-§7.28
// =====================================================================

describe("DateTimePicker -- keyboard (§7.24-§7.28)", () => {
    test("§7.24 arrow keys move the cursor by a day and by a week", () => {
        const { button, dialog } = setup({ value: "2026-03-15", confirmOnSelect: false });
        click(button);
        const grid = dialog.querySelector(".date-time-picker-calendar")!;
        keydown(grid, "ArrowRight");
        expect(dayButton(dialog, "2026-03-16").getAttribute("tabindex")).toBe("0");
        keydown(grid, "ArrowDown");
        expect(dayButton(dialog, "2026-03-23").getAttribute("tabindex")).toBe("0");
        keydown(grid, "ArrowLeft");
        expect(dayButton(dialog, "2026-03-22").getAttribute("tabindex")).toBe("0");
        keydown(grid, "ArrowUp");
        expect(dayButton(dialog, "2026-03-15").getAttribute("tabindex")).toBe("0");
    });

    test("§7.25 Home / End reach the ends of the week, respecting firstDayOfWeek", () => {
        const { button, dialog } = setup({ value: "2026-03-18" }); // en-GB, Monday first
        click(button);
        const grid = dialog.querySelector(".date-time-picker-calendar")!;
        keydown(grid, "Home");
        expect(dayButton(dialog, "2026-03-16").getAttribute("tabindex")).toBe("0");
        keydown(grid, "End");
        expect(dayButton(dialog, "2026-03-22").getAttribute("tabindex")).toBe("0");
    });

    test("§7.26 PageUp / PageDown page the month; Shift pages the year", () => {
        const { button, dialog } = setup({ value: "2026-03-15" });
        click(button);
        const grid = dialog.querySelector(".date-time-picker-calendar")!;
        const period = dialog.querySelector(".date-time-picker-period")!;
        keydown(grid, "PageDown");
        expect(period.textContent).toContain("2026");
        expect(period.textContent?.toLowerCase()).toContain("april");
        keydown(grid, "PageUp", { shiftKey: true });
        // Shift pages the YEAR only -- April 2026 minus one year is April
        // 2025, not a reversion to March.
        expect(period.textContent?.toLowerCase()).toContain("april");
        expect(period.textContent).toContain("2025");
    });

    test("§7.27 Enter on the grid selects the cursor's day", () => {
        const { button, dialog, hiddenInput } = setup({ value: "2026-03-15" });
        click(button);
        const grid = dialog.querySelector(".date-time-picker-calendar")!;
        keydown(grid, "ArrowRight");
        keydown(grid, "Enter");
        expect(hiddenInput.value).toBe("2026-03-16");
        expect(dialog.hasAttribute("hidden")).toBe(true);
    });

    test("§7.28 Alt+ArrowDown on the field opens the dialog", () => {
        const { input, dialog } = setup();
        expect(dialog.hasAttribute("hidden")).toBe(true);
        keydown(input, "ArrowDown", { altKey: true });
        expect(dialog.hasAttribute("hidden")).toBe(false);
    });
});

// =====================================================================
// Range, vetoes, shortcuts (mirrors §5.5) -- §7.29-§7.33
// =====================================================================

describe("DateTimePicker -- range, vetoes, shortcuts (§7.29-§7.33)", () => {
    test("§7.29 days outside min / max are aria-disabled, not disabled", () => {
        const { button, dialog } = setup({
            value: "2026-03-15",
            min: "2026-03-10",
            max: "2026-03-20",
        });
        click(button);
        expect(dayButton(dialog, "2026-03-05").getAttribute("aria-disabled")).toBe("true");
        expect(dayButton(dialog, "2026-03-15").hasAttribute("aria-disabled")).toBe(false);
        expect(dayButton(dialog, "2026-03-25").getAttribute("aria-disabled")).toBe("true");
        // aria-disabled, not the `disabled` attribute: a vetoed day must
        // stay focusable so the roving cursor can land on it and a screen
        // reader can announce it as unavailable.
        expect(dayButton(dialog, "2026-03-05").hasAttribute("disabled")).toBe(false);
        // And the consumer's CSS hook rides along.
        expect(dayButton(dialog, "2026-03-05").hasAttribute("data-disabled")).toBe(true);
        expect(dayButton(dialog, "2026-03-15").hasAttribute("data-disabled")).toBe(false);
    });

    test("§7.30 disabledDates (the isDateDisabled macro substitute) marks individual days aria-disabled", () => {
        const { button, dialog } = setup({
            value: "2026-03-15",
            disabledDates: ["2026-03-16", "2026-03-17"],
        });
        click(button);
        expect(dayButton(dialog, "2026-03-16").getAttribute("aria-disabled")).toBe("true");
        expect(dayButton(dialog, "2026-03-17").getAttribute("aria-disabled")).toBe("true");
        expect(dayButton(dialog, "2026-03-18").hasAttribute("aria-disabled")).toBe(false);
    });

    test("§7.30 a real isDateDisabled function at init time overrides the disabledDates baseline", () => {
        const isDateDisabled = (iso: string) => iso.endsWith("-16");
        const root = mountIntoBody(
            renderMacro({
                label: "Appointment date",
                labels: LABELS,
                value: "2026-03-15",
                disabledDates: ["2026-03-20"],
            }),
        );
        const api = initDateTimePicker(root, { locale: "en-GB", isDateDisabled });
        api.open();
        const dialog = root.querySelector<HTMLElement>(".date-time-picker-dialog")!;
        expect(dayButton(dialog, "2026-03-16").getAttribute("aria-disabled")).toBe("true");
        // The function form REPLACES the list-based baseline rather than
        // union-ing with it.
        expect(dayButton(dialog, "2026-03-20").hasAttribute("aria-disabled")).toBe(false);
    });

    test("§7.31 clicking a disabled day does not commit", () => {
        const { button, dialog, hiddenInput } = setup({
            value: "2026-03-15",
            disabledDates: ["2026-03-16"],
        });
        click(button);
        click(dayButton(dialog, "2026-03-16"));
        expect(hiddenInput.value).toBe("2026-03-15");
        expect(dialog.hasAttribute("hidden")).toBe(false);
    });

    test("§7.32 a shortcut moves the pending selection and fires onShortcut", () => {
        const onShortcut = vi.fn();
        const { button, dialog, hiddenInput } = setup(
            {
                value: "2026-03-01",
                confirmOnSelect: false,
                shortcuts: [{ id: "plus-week", label: "+1 week", days: 7 }],
            },
            { onShortcut },
        );
        click(button);
        click(dialog.querySelector('[data-shortcut-id="plus-week"]')!);
        expect(onShortcut).toHaveBeenCalled();
        // Pending only -- not committed yet.
        expect(hiddenInput.value).toBe("2026-03-01");
        click(dialog.querySelector(".date-time-picker-confirm")!);
        const [, isoDate] = onShortcut.mock.calls[0];
        expect(hiddenInput.value).toBe(isoDate);
    });

    test("§7.33 a shortcut resolving to a blocked date does nothing", () => {
        const onShortcut = vi.fn();
        const { button, dialog } = setup(
            {
                value: "2026-03-01",
                confirmOnSelect: false,
                disabledDates: [addDaysFromToday(4)],
                shortcuts: [{ id: "plus-4", label: "+4 days", days: 4 }],
            },
            { onShortcut },
        );
        click(button);
        click(dialog.querySelector('[data-shortcut-id="plus-4"]')!);
        expect(onShortcut).not.toHaveBeenCalled();
    });
});

function addDaysFromToday(days: number): string {
    const now = new Date();
    return addDays(
        formatIsoDate({ year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate() }),
        days,
    );
}

// =====================================================================
// Typed input (mirrors §5.4) -- §7.34-§7.39
// =====================================================================

describe("DateTimePicker -- typed input (§7.34-§7.39)", () => {
    test("§7.34 typing an ISO date and blurring commits it", () => {
        const { input, hiddenInput } = setup();
        input.value = "2026-03-15";
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
        input.dispatchEvent(new window.FocusEvent("blur"));
        expect(hiddenInput.value).toBe("2026-03-15");
    });

    test("§7.35 typing a locale-ordered numeric date commits the right day", () => {
        const { input, hiddenInput } = setup(); // en-GB
        input.value = "03/04/2026";
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
        input.dispatchEvent(new window.FocusEvent("blur"));
        expect(hiddenInput.value).toBe("2026-04-03");
    });

    test("§7.36 unparseable text sets aria-invalid and fires onInvalidInput without changing value", () => {
        const onInvalidInput = vi.fn();
        const { input, hiddenInput } = setup({ value: "2026-03-01" }, { onInvalidInput });
        input.value = "nonsense";
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
        input.dispatchEvent(new window.FocusEvent("blur"));
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(onInvalidInput).toHaveBeenCalledWith("nonsense");
        expect(hiddenInput.value).toBe("2026-03-01");
    });

    test("§7.37 text parsing to an out-of-range date is rejected the same way", () => {
        const onInvalidInput = vi.fn();
        const { input, hiddenInput } = setup(
            { value: "2026-03-15", min: "2026-03-10", max: "2026-03-20" },
            { onInvalidInput },
        );
        input.value = "2026-03-25";
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
        input.dispatchEvent(new window.FocusEvent("blur"));
        expect(input.getAttribute("aria-invalid")).toBe("true");
        expect(onInvalidInput).toHaveBeenCalledWith("2026-03-25");
        expect(hiddenInput.value).toBe("2026-03-15");
    });

    test("§7.38 clearing the field commits ''", () => {
        const { input, hiddenInput } = setup({ value: "2026-03-01" });
        input.value = "";
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
        input.dispatchEvent(new window.FocusEvent("blur"));
        expect(hiddenInput.value).toBe("");
    });

    test("§7.39 a parseInput opt overrides the built-in parser", () => {
        const parseInput = vi.fn(() => "2026-01-01");
        const { input, hiddenInput } = setup({}, { parseInput });
        input.value = "anything at all";
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
        input.dispatchEvent(new window.FocusEvent("blur"));
        expect(parseInput).toHaveBeenCalledWith("anything at all");
        expect(hiddenInput.value).toBe("2026-01-01");
    });
});

// =====================================================================
// Time and datetime (mirrors §5.1) -- §7.40-§7.44
// =====================================================================

describe("DateTimePicker -- time and datetime (§7.40-§7.44)", () => {
    test("§7.40 time mode renders hour and minute selects and no grid", () => {
        const { button, dialog } = setup({ mode: "time" });
        click(button);
        expect(dialog.querySelector(".date-time-picker-calendar")).toBeNull();
        expect(dialog.querySelector(".date-time-picker-hour")).not.toBeNull();
        expect(dialog.querySelector(".date-time-picker-minute")).not.toBeNull();
    });

    test("§7.41 minuteStep controls the minute options", () => {
        const { button, dialog } = setup({ mode: "time", minuteStep: 15 });
        click(button);
        const options = Array.from(
            dialog.querySelectorAll<HTMLOptionElement>(".date-time-picker-minute option"),
        ).map((o) => o.value);
        expect(options).toEqual(["0", "15", "30", "45"]);
    });

    test("§7.42 datetime mode renders both the grid and the time selects", () => {
        const { button, dialog } = setup({ mode: "datetime" });
        click(button);
        expect(dialog.querySelector(".date-time-picker-calendar")).not.toBeNull();
        expect(dialog.querySelector(".date-time-picker-hour")).not.toBeNull();
    });

    test("§7.43 datetime does not commit a date with no time set to empty", () => {
        // joinValue is the pure function this guarantee rests on: an
        // incomplete datetime is refused rather than half-committed.
        expect(joinValue("2026-03-01", "", "datetime")).toBe("");
        expect(joinValue("", "09:30", "datetime")).toBe("");
        expect(joinValue("2026-03-01", "09:30", "datetime")).toBe("2026-03-01T09:30");
    });

    test("§7.44 hour12 renders a meridiem select whose labels come from the locale", () => {
        const { button, dialog } = setup({ mode: "time", hour12: true }, { locale: "en-US" });
        click(button);
        const meridiem = dialog.querySelector(".date-time-picker-meridiem") as HTMLSelectElement;
        expect(meridiem).not.toBeNull();
        const options = Array.from(meridiem.options).map((o) => o.textContent);
        expect(options).toEqual(["AM", "PM"]);
        const label = dialog.querySelector(`label[for="${meridiem.id}"]`) as HTMLLabelElement;
        expect(label.textContent).toBe(LABELS.meridiem);
    });
});

// =====================================================================
// Locale (mirrors §5.6) -- §7.45-§7.48
// =====================================================================

describe("DateTimePicker -- locale (§7.45-§7.48)", () => {
    test("§7.45 weekday headings start on Monday for en-GB and Sunday for en-US", () => {
        const gb = setup({ value: "2026-03-15", name: "gb" }, { locale: "en-GB" });
        click(gb.button);
        const gbFirst = gb.dialog.querySelectorAll(".date-time-picker-weekday")[0];
        expect(gbFirst.getAttribute("abbr")).toBe("Monday");

        const us = setup({ value: "2026-03-15", name: "us" }, { locale: "en-US" });
        click(us.button);
        const usFirst = us.dialog.querySelectorAll(".date-time-picker-weekday")[0];
        expect(usFirst.getAttribute("abbr")).toBe("Sunday");
    });

    test("§7.46 firstDayOfWeek overrides the locale", () => {
        const { button, dialog } = setup(
            { value: "2026-03-15" },
            { locale: "en-US", firstDayOfWeek: 1 },
        );
        click(button);
        const first = dialog.querySelectorAll(".date-time-picker-weekday")[0];
        expect(first.getAttribute("abbr")).toBe("Monday");
    });

    test("§7.47 month names and day aria-labels follow locale", () => {
        const { button, dialog } = setup({ value: "2026-03-15" }, { locale: "fr-FR" });
        click(button);
        const period = dialog.querySelector(".date-time-picker-period")!;
        expect(period.textContent?.toLowerCase()).toContain("mars");
        const day = dayButton(dialog, "2026-03-15");
        expect(day.getAttribute("aria-label")).toBe(dayLabel("2026-03-15", "fr-FR"));
    });

    test("§7.48 showWeekNumbers renders a week column with ISO week numbers", () => {
        const { button, dialog } = setup({ value: "2026-03-15", showWeekNumbers: true });
        click(button);
        const weekHeading = dialog.querySelector(".date-time-picker-week-heading");
        expect(weekHeading?.textContent).toBe(LABELS.week);
        const weekCells = dialog.querySelectorAll(".date-time-picker-week");
        expect(weekCells.length).toBe(6);
        expect(Number(weekCells[0].textContent)).toBe(isoWeek(monthMatrix(2026, 3, 1)[0][0]));
    });
});

describe("DateTimePicker -- worldwide equity (P17-T1 to T3)", () => {
    test("§7.90 the heading names the Gregorian month the grid shows, in any locale's own calendar", () => {
        for (const locale of ["fa-IR", "th-TH", "ja-JP-u-ca-japanese", "ar-SA"]) {
            const { button, dialog } = setup({ value: "2026-03-15" }, { locale });
            click(button);
            // 2026 in ASCII or in the locale's numbering system, never 2569, 1404, 1447 or the era year.
            const digits = new Intl.NumberFormat(locale, { useGrouping: false }).format(2026);
            expect(periodText(dialog), locale).toContain(digits);
            document.body.innerHTML = "";
        }
    });

    test("§7.91 typed dates accept native digits", () => {
        expect(normalizeDigits("٢٠٢٦")).toBe("2026");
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

    test("§7.93 in a right-to-left layout the grid's ArrowLeft and ArrowRight swap", () => {
        document.documentElement.setAttribute("dir", "rtl");
        try {
            const { button, dialog } = setup({ value: "2026-03-15" });
            click(button);
            keydown(dialog.querySelector(".date-time-picker-day[tabindex='0']")!, "ArrowLeft");
            expect(cursorDate(dialog)).toBe("2026-03-16");
            keydown(dialog.querySelector(".date-time-picker-day[tabindex='0']")!, "ArrowRight");
            expect(cursorDate(dialog)).toBe("2026-03-15");
        } finally {
            document.documentElement.removeAttribute("dir");
        }
    });
});

// =====================================================================
// Assistive technology (mirrors §4.3, §5.3, §5.4, §6.2) -- §7.49-§7.55
// =====================================================================

describe("DateTimePicker -- assistive technology (§7.49-§7.55)", () => {
    test("§7.49 the cursor can land on a vetoed day, which stays focusable and announces", () => {
        const onChange = vi.fn();
        const { button, dialog } = setup(
            { value: "2026-03-15", disabledDates: ["2026-03-16"] },
            { onChange },
        );
        click(button);
        const grid = dialog.querySelector(".date-time-picker-calendar")!;
        keydown(grid, "ArrowRight");
        // The roving tabindex is on the blocked day, and -- because it is
        // aria-disabled rather than `disabled` -- real focus is too, so a
        // screen reader announces the day instead of going silent.
        const blocked = dayButton(dialog, "2026-03-16");
        expect(blocked.getAttribute("tabindex")).toBe("0");
        expect(blocked.getAttribute("aria-disabled")).toBe("true");
        expect(document.activeElement).toBe(blocked);
        // Enter refuses to select it.
        keydown(grid, "Enter");
        expect(onChange).not.toHaveBeenCalled();
        // And the cursor can keep going, out the other side.
        keydown(grid, "ArrowRight");
        expect(dayButton(dialog, "2026-03-17").getAttribute("tabindex")).toBe("0");
    });

    test("§7.50 Escape in the field discards the pending edit without committing", () => {
        const onChange = vi.fn();
        const { input, hiddenInput } = setup({ value: "2026-03-15" }, { onChange });
        // Mark the field invalid first, so the revert has state to clean up.
        input.value = "sometime soon";
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
        keydown(input, "Enter");
        expect(input.getAttribute("aria-invalid")).toBe("true");

        keydown(input, "Escape");
        // The committed value is back on display, the invalid state is
        // gone, and nothing was committed.
        expect(input.value).toContain("2026");
        expect(input.hasAttribute("aria-invalid")).toBe(false);
        expect(onChange).not.toHaveBeenCalled();
        expect(hiddenInput.value).toBe("2026-03-15");
    });

    test("§7.51 labels.invalid renders a status live region wired to the field", () => {
        // Without the label, no region renders -- the component would rather
        // stay silent than announce in a language it invented.
        setup();
        expect(document.querySelector(".date-time-picker-status")).toBeNull();

        const { input } = setup({
            describedBy: "hint",
            labels: { ...LABELS, invalid: "DimDyddiad" },
            name: "with-status",
        });
        const status = document.querySelector(".date-time-picker-status") as HTMLElement;
        // The region exists before it has content -- a live region born with
        // its message is routinely not announced at all -- and is empty
        // while the field is valid.
        expect(status.getAttribute("role")).toBe("status");
        expect(status.textContent?.trim()).toBe("");
        expect(input.getAttribute("aria-describedby")).toBe("hint");

        input.value = "junk";
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
        input.dispatchEvent(new window.FocusEvent("blur"));
        expect(status.textContent?.trim()).toBe("DimDyddiad");
        expect(input.getAttribute("aria-errormessage")).toBe(status.id);
        // Chained after the consumer's hint, for the assistive technologies
        // that read aria-describedby but not aria-errormessage.
        expect(input.getAttribute("aria-describedby")).toBe(`hint ${status.id}`);
    });

    test("§7.52 focus returns to whichever element opened the dialog", () => {
        // Opened from the field with Alt+ArrowDown: Escape must return
        // focus to the field, not strand the user on the button.
        const fromField = setup({ value: "2026-03-15" });
        fromField.input.focus();
        keydown(fromField.input, "ArrowDown", { altKey: true });
        keydown(fromField.dialog, "Escape");
        expect(document.activeElement).toBe(fromField.input);

        // Opened from the button: focus returns to the button.
        const fromButton = setup({ value: "2026-03-15", name: "from-button" });
        fromButton.button.focus();
        click(fromButton.button);
        keydown(fromButton.dialog, "Escape");
        expect(document.activeElement).toBe(fromButton.button);
    });

    test("§7.53 header paging keeps focus on the header button; grid paging follows the cursor", () => {
        const { button, dialog } = setup({ value: "2026-03-15" });
        click(button);

        // Header route: the user activating "next month" stays on "next
        // month", so they can page again -- the cursor carries silently.
        const nextMonth = dialog.querySelector(".date-time-picker-next-month") as HTMLButtonElement;
        nextMonth.focus();
        click(nextMonth);
        expect(document.activeElement).toBe(nextMonth);
        expect(dayButton(dialog, "2026-04-15").getAttribute("tabindex")).toBe("0");

        // Grid route: focus is in the grid, and paging must carry it --
        // the cell it sat on no longer exists.
        dayButton(dialog, "2026-04-15").focus();
        const grid = dialog.querySelector(".date-time-picker-calendar")!;
        keydown(grid, "PageDown");
        expect(dayButton(dialog, "2026-05-15").getAttribute("tabindex")).toBe("0");
        expect(document.activeElement).toBe(dayButton(dialog, "2026-05-15"));
    });

    test("§7.54 labels.instructions renders keyboard help described by the dialog", () => {
        const bare = setup();
        expect(document.querySelector(".date-time-picker-instructions")).toBeNull();
        expect(bare.dialog.hasAttribute("aria-describedby")).toBe(false);

        const { dialog } = setup({
            labels: { ...LABELS, instructions: "SaethauSymud" },
            name: "with-instructions",
        });
        const help = dialog.querySelector(".date-time-picker-instructions") as HTMLElement;
        expect(help.textContent?.trim()).toBe("SaethauSymud");
        expect(dialog.getAttribute("aria-describedby")).toBe(help.id);
        // The macro renders it as the dialog's first child, so it is spoken
        // before the grid is reached.
        expect(dialog.firstElementChild).toBe(help);
    });

    test("§7.55 clicking the text field while the dialog is open closes it", () => {
        const { button, input, dialog, hiddenInput } = setup({ value: "2026-03-15" });
        click(button);
        expect(dialog.hasAttribute("hidden")).toBe(false);
        // The dialog is aria-modal: interacting with anything behind it --
        // including the component's own field -- dismisses it.
        click(input);
        expect(dialog.hasAttribute("hidden")).toBe(true);
        expect(hiddenInput.value).toBe("2026-03-15");
    });
});

// =====================================================================
// Nunjucks-specific surface -- deviations, ids, macro purity
// =====================================================================

describe("DateTimePicker -- Nunjucks surface and deviations", () => {
    test("ids are deterministic, derived from name, and no-JS-safe", () => {
        const html1 = renderMacro({ label: "Appointment date", labels: LABELS, name: "arrival" });
        const html2 = renderMacro({ label: "Appointment date", labels: LABELS, name: "arrival" });
        expect(html1).toBe(html2);
        const root = mountIntoBody(html1);
        const dialog = root.querySelector(".date-time-picker-dialog")!;
        expect(dialog.id).toBe("date-time-picker-arrival-dialog");
        const button = root.querySelector(".date-time-picker-button")!;
        expect(button.getAttribute("aria-controls")).toBe(dialog.id);
    });

    test("an explicit id opt overrides the name-derived prefix", () => {
        const root = mountIntoBody(
            renderMacro({ label: "Appointment date", labels: LABELS, id: "custom-prefix" }),
        );
        expect(root.querySelector(".date-time-picker-dialog")!.id).toBe("custom-prefix-dialog");
    });

    test("classes and attributes land on the root", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Appointment date",
                labels: LABELS,
                classes: "my-picker",
                attributes: { "data-testid": "picker" },
            }),
        );
        expect(root.className).toBe("date-time-picker my-picker");
        expect(root.getAttribute("data-testid")).toBe("picker");
    });

    test("the macro is pure: no document, Intl-driven content, or storage access at render time", () => {
        const before = document.documentElement.outerHTML;
        const html = renderMacro({
            label: "Appointment date",
            labels: LABELS,
            value: "2026-03-01",
        });
        expect(document.documentElement.outerHTML).toBe(before);
        // Nothing is persisted -- like share-picker, this helper owns a
        // form value, not a preference.
        expect(html).not.toMatch(/localStorage|data-theme|data-text-size/);
        // The grid/weekday/period content genuinely is not there yet --
        // it is Intl-dependent and only the client can produce it.
        expect(html).toContain("data-lily-date-time-picker-grid");
        const bare = mountIntoBody(html);
        expect(bare.querySelectorAll(".date-time-picker-day").length).toBe(0);
    });

    test("shortcuts are rendered as real buttons by the macro, with no function involved", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Appointment date",
                labels: LABELS,
                shortcuts: [
                    { id: "today", label: "Today", days: 0 },
                    { id: "plus-week", label: "+1 week", days: 7 },
                ],
            }),
        );
        const buttons = Array.from(root.querySelectorAll(".date-time-picker-shortcut"));
        expect(buttons.length).toBe(2);
        expect(buttons[0].getAttribute("data-shortcut-id")).toBe("today");
        expect(buttons[0].getAttribute("data-days")).toBe("0");
        expect(buttons[1].textContent).toBe("+1 week");
    });

    test("initDateTimePicker shortcuts opt rebuilds the container, taking over from the macro-rendered buttons", () => {
        const root = mountIntoBody(
            renderMacro({
                label: "Appointment date",
                labels: LABELS,
                shortcuts: [{ id: "stale", label: "Stale", days: 1 }],
            }),
        );
        initDateTimePicker(root, {
            locale: "en-GB",
            shortcuts: [{ id: "fresh", label: "Fresh", days: 2 }],
        });
        const buttons = Array.from(root.querySelectorAll(".date-time-picker-shortcut"));
        expect(buttons.length).toBe(1);
        expect(buttons[0].getAttribute("data-shortcut-id")).toBe("fresh");
    });

    test("init-time labels.invalid / labels.instructions build the elements the macro did not render", () => {
        // The macro rendered neither optional element (its labels carried
        // neither key); the client builds both, the same way it builds the
        // meridiem select -- so a consumer wiring labels purely in
        // JavaScript still gets the announcements.
        const root = mountIntoBody(renderMacro({ label: "Appointment date", labels: LABELS }));
        initDateTimePicker(root, {
            locale: "en-GB",
            labels: {
                invalid: "DimDyddiad",
                instructions: "SaethauSymud",
            },
        });
        const status = root.querySelector(".date-time-picker-status") as HTMLElement;
        expect(status.getAttribute("role")).toBe("status");
        expect(status.textContent).toBe("");
        // Placed after the field div, before the dialog.
        expect(status.previousElementSibling?.className).toBe("date-time-picker-field");
        const dialog = root.querySelector(".date-time-picker-dialog")!;
        const help = dialog.querySelector(".date-time-picker-instructions") as HTMLElement;
        expect(help.textContent).toBe("SaethauSymud");
        expect(dialog.firstElementChild).toBe(help);
        expect(dialog.getAttribute("aria-describedby")).toBe(help.id);

        // And the built region is live-wired: refusing typed text fills it.
        const input = root.querySelector(".date-time-picker-input") as HTMLInputElement;
        input.value = "junk";
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
        input.dispatchEvent(new window.FocusEvent("blur"));
        expect(status.textContent).toBe("DimDyddiad");
        expect(input.getAttribute("aria-errormessage")).toBe(status.id);
    });

    test("nextDateTimePickerId mints stable, incrementing, SSR-safe ids", () => {
        const a = nextDateTimePickerId();
        const b = nextDateTimePickerId();
        expect(a).toMatch(/^date-time-picker-\d+$/);
        expect(b).not.toBe(a);
    });

    test("autoInit wires every root on the page", () => {
        document.body.innerHTML =
            renderMacro({ label: "A", labels: LABELS, name: "a" }) +
            renderMacro({ label: "B", labels: LABELS, name: "b" });
        const apis = autoInit({ locale: "en-GB" });
        expect(apis.length).toBe(2);
        const buttons = Array.from(
            document.querySelectorAll<HTMLButtonElement>(".date-time-picker-button"),
        );
        click(buttons[1]);
        const dialogs = Array.from(
            document.querySelectorAll<HTMLElement>(".date-time-picker-dialog"),
        );
        expect(dialogs[0].hasAttribute("hidden")).toBe(true);
        expect(dialogs[1].hasAttribute("hidden")).toBe(false);
    });

    test("initDateTimePicker is inert on a missing or foreign root", () => {
        expect(() => initDateTimePicker(null as any)).not.toThrow();
        document.body.innerHTML = "<div></div>";
        const api = initDateTimePicker(document.body.firstElementChild as HTMLElement);
        expect(() => api.open()).not.toThrow();
        expect(() => api.destroy()).not.toThrow();
    });

    test("the focus trap cycles Tab within the dialog", () => {
        const { button, dialog } = setup({ value: "2026-03-15" });
        click(button);
        const focusables = Array.from(
            dialog.querySelectorAll(
                'button:not([disabled]):not([tabindex="-1"]), select:not([disabled])',
            ),
        ) as HTMLElement[];
        const last = focusables[focusables.length - 1];
        last.focus();
        keydown(dialog, "Tab");
        expect(document.activeElement).toBe(focusables[0]);
        keydown(dialog, "Tab", { shiftKey: true });
        expect(document.activeElement).toBe(last);
    });

    test("clicking outside the root closes the dialog without committing", () => {
        const { button, dialog, hiddenInput } = setup({
            value: "2026-03-01",
            confirmOnSelect: false,
        });
        click(button);
        click(dayButton(dialog, "2026-03-20"));
        click(document.body);
        expect(dialog.hasAttribute("hidden")).toBe(true);
        expect(hiddenInput.value).toBe("2026-03-01");
    });

    test("dayLabel names the date in words, in the Gregorian calendar by default", () => {
        const label = dayLabel("2026-03-01", "en-GB");
        expect(label).toContain("March");
        expect(label).not.toContain("2026-03-01");
    });

    test("dayLabel names the date in the calendar it is given", () => {
        expect(dayLabel("2026-03-21", "en-GB", "persian")).toContain("Farvardin");
    });

    test("defaultFormatValue and dayLabel are exported for consumers composing their own formatValue", () => {
        expect(defaultFormatValue("2026-03-01", "date", "en-GB", false)).toContain("2026");
        expect(dayLabel("2026-03-01", "en-GB")).toContain("2026");
    });

    test("glyph escapes: CALENDAR is a unicode escape, never a bare character in source", () => {
        expect(CALENDAR).toBe("📅︎");
        expect(CALENDAR.length).toBe(3); // surrogate pair + variation selector
    });

    // --- P8-T12 (2026-09-04): week/day step buttons and the time-zone select.

    test("§7.56 the header renders eight step buttons, coarse to fine, each named only by its label", () => {
        const { button, dialog } = setup({ value: "2026-03-15" });
        click(button);
        const header = dialog.querySelector(".date-time-picker-header") as HTMLElement;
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
            "Previous year",
            "Previous month",
            "Previous week",
            "Previous day",
            "Next day",
            "Next week",
            "Next month",
            "Next year",
        ]);
        const period = header.querySelector(".date-time-picker-period") as HTMLElement;
        expect(
            Array.from(header.children).indexOf(buttons[3]) <
                Array.from(header.children).indexOf(period),
        ).toBe(true);
    });

    test("§7.57 day steps move the pending day by ±1 civil day, keep the grid on the shown month, and keep focus on the button", () => {
        const onChange = vi.fn();
        const { button, dialog, hiddenInput } = setup({ value: "2026-03-15" }, { onChange });
        click(button);
        const nextDay = dialog.querySelector(".date-time-picker-next-day") as HTMLButtonElement;
        nextDay.focus();
        click(nextDay);
        click(nextDay);
        expect(cursorDate(dialog)).toBe("2026-03-17");
        expect(dayButton(dialog, "2026-03-17").dataset.selected).toBeDefined();
        expect(document.activeElement).toBe(nextDay);
        expect(periodText(dialog)).toBe("March 2026");
        expect(hiddenInput.value).toBe("2026-03-15");
        expect(onChange).not.toHaveBeenCalled();
        click(dialog.querySelector(".date-time-picker-previous-day") as HTMLButtonElement);
        click(dialog.querySelector(".date-time-picker-confirm") as HTMLButtonElement);
        expect(hiddenInput.value).toBe("2026-03-16");
        expect(onChange).toHaveBeenCalledWith("2026-03-16");
    });

    test("§7.58 week steps move the pending day by ±7 civil days and page the grid only when leaving the shown month", () => {
        const { button, dialog } = setup({ value: "2026-03-25" });
        click(button);
        const nextWeek = dialog.querySelector(".date-time-picker-next-week") as HTMLButtonElement;
        click(nextWeek);
        expect(cursorDate(dialog)).toBe("2026-04-01");
        expect(periodText(dialog)).toBe("April 2026");
        click(dialog.querySelector(".date-time-picker-previous-week") as HTMLButtonElement);
        expect(cursorDate(dialog)).toBe("2026-03-25");
        expect(periodText(dialog)).toBe("March 2026");
        click(dialog.querySelector(".date-time-picker-previous-week") as HTMLButtonElement);
        expect(cursorDate(dialog)).toBe("2026-03-18");
        expect(periodText(dialog)).toBe("March 2026");
    });

    test("§7.59 a step past min/max is refused; a step onto a vetoed day moves the cursor but not the pending selection", () => {
        const { button, dialog } = setup(
            { value: "2026-03-15", max: "2026-03-16" },
            { isDateDisabled: (iso: string) => iso === "2026-03-16" },
        );
        click(button);
        const nextDay = dialog.querySelector(".date-time-picker-next-day") as HTMLButtonElement;
        click(nextDay);
        expect(cursorDate(dialog)).toBe("2026-03-16");
        expect(dayButton(dialog, "2026-03-16").getAttribute("aria-disabled")).toBe("true");
        expect(dayButton(dialog, "2026-03-15").dataset.selected).toBeDefined();
        expect(dayButton(dialog, "2026-03-16").dataset.selected).toBeUndefined();
        click(nextDay);
        expect(cursorDate(dialog)).toBe("2026-03-16");
        click(dialog.querySelector(".date-time-picker-next-week") as HTMLButtonElement);
        expect(cursorDate(dialog)).toBe("2026-03-16");
    });

    test("§7.60 the time-zone select renders only with labels.timeZone, lists the runtime's zones by default, and honours timeZones/timeZoneLabels", () => {
        const bare = setup();
        click(bare.button);
        expect(document.querySelector(".date-time-picker-time-zone")).toBeNull();
        expect(document.querySelector('input[name="date-time-time-zone"]')).toBeNull();

        const { button, dialog } = setup({ labels: { ...LABELS, timeZone: "Zone" } });
        click(button);
        const select = dialog.querySelector(
            ".date-time-picker-time-zone-select",
        ) as HTMLSelectElement;
        const label = dialog.querySelector(".date-time-picker-time-zone-label") as HTMLLabelElement;
        expect(label.textContent?.trim()).toBe("Zone");
        expect(label.htmlFor).toBe(select.id);
        const all = Intl.supportedValuesOf("timeZone");
        expect(all.length).toBeGreaterThan(300);
        const offered = Array.from(select.options).map((o) => o.value);
        expect(offered[0]).toBe("");
        expect(offered.slice(1)).toEqual(all);
        expect(select.value).toBe("");
        expect(
            (dialog.closest("[data-lily-date-time-picker-root]") as HTMLElement).dataset.timeZone,
        ).toBeUndefined();
        const grid = dialog.querySelector(".date-time-picker-calendar")!;
        expect(
            dialog.compareDocumentPosition(grid) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
        expect(
            select.compareDocumentPosition(grid) & Node.DOCUMENT_POSITION_FOLLOWING,
        ).toBeTruthy();
    });

    test("§7.61 choosing a zone rides {name}-time-zone, data-time-zone, and onTimeZoneChange -- and leaves the value alone", () => {
        const onTimeZoneChange = vi.fn();
        const onChange = vi.fn();
        const { root, button, dialog, hiddenInput } = setup(
            {
                value: "2026-03-15",
                name: "when",
                labels: { ...LABELS, timeZone: "Zone" },
                timeZone: "Europe/London",
            },
            {
                timeZones: ["Europe/London", "Asia/Tokyo"],
                timeZoneLabels: { "Asia/Tokyo": "Tokyo" },
                onTimeZoneChange,
                onChange,
            },
        );
        click(button);
        const select = dialog.querySelector(
            ".date-time-picker-time-zone-select",
        ) as HTMLSelectElement;
        const texts = Array.from(select.options).map((o) => [o.value, o.textContent]);
        expect(texts).toEqual([
            ["", ""],
            ["Europe/London", "Europe/London"],
            ["Asia/Tokyo", "Tokyo"],
        ]);
        const zoneInput = root.querySelector('input[name="when-time-zone"]') as HTMLInputElement;
        expect(select.value).toBe("Europe/London");
        expect(zoneInput.value).toBe("Europe/London");
        expect(root.dataset.timeZone).toBe("Europe/London");
        expect(hiddenInput.value).toBe("2026-03-15");

        select.value = "Asia/Tokyo";
        select.dispatchEvent(new window.Event("change", { bubbles: true }));
        expect(zoneInput.value).toBe("Asia/Tokyo");
        expect(root.dataset.timeZone).toBe("Asia/Tokyo");
        expect(onTimeZoneChange).toHaveBeenCalledTimes(1);
        expect(onTimeZoneChange).toHaveBeenCalledWith("Asia/Tokyo");
        expect(hiddenInput.value).toBe("2026-03-15");
        expect(onChange).not.toHaveBeenCalled();
    });
});

// =====================================================================
// Tooltip (Tooltip 1–8): purely visual, hoverable, never over the popup
// =====================================================================

describe("DateTimePicker — tooltip (Tooltip 1–8)", () => {
    function tooltipSetup() {
        const { root } = setup();
        const button = root.querySelector(".date-time-picker-button") as HTMLButtonElement;
        const tip = root.querySelector(".date-time-picker-tooltip") as HTMLElement;
        return { root, button, tip };
    }
    const mouse = (el: Element, type: string) =>
        el.dispatchEvent(new window.MouseEvent(type, { bubbles: false }));
    const flushObservers = () => new Promise<void>((r) => setTimeout(r, 0));

    test("Tooltip 1: renders a role=tooltip sibling right after the button holding the label, hidden at rest, not aria-describedby-linked", () => {
        const { root, button, tip } = tooltipSetup();
        expect(tip.getAttribute("role")).toBe("tooltip");
        expect(tip.tagName).toBe("DIV");
        expect(tip.textContent).toBe(button.getAttribute("aria-label"));
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(tip.id).toBeTruthy();
        expect(root.querySelectorAll("#" + tip.id)).toHaveLength(1);
        expect(button.nextElementSibling).toBe(tip);
        expect(button.hasAttribute("aria-describedby")).toBe(false);
    });

    test("Tooltip 2: pointer over the button shows it; leaving hides it", () => {
        const { button, tip } = tooltipSetup();
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        mouse(button, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("Tooltip 3: it stays visible while the pointer is over the tooltip itself", () => {
        const { button, tip } = tooltipSetup();
        mouse(button, "mouseenter");
        mouse(button, "mouseleave");
        mouse(tip, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        mouse(tip, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("Tooltip 4: keyboard focus shows it; blur hides it", () => {
        const { button, tip } = tooltipSetup();
        // jsdom has no input-modality tracking; stand in for the keyboard.
        vi.spyOn(button, "matches").mockImplementation((q) => q === ":focus-visible");
        button.focus();
        expect(tip.hasAttribute("hidden")).toBe(false);
        button.blur();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("Tooltip 4: mouse-induced focus (not :focus-visible) does not show it", () => {
        const { button, tip } = tooltipSetup();
        vi.spyOn(button, "matches").mockReturnValue(false);
        button.focus();
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("Tooltip 5: Escape dismisses it without moving focus; re-entering shows it again", () => {
        const { button, tip } = tooltipSetup();
        button.focus();
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        button.dispatchEvent(
            new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }),
        );
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(button);
        mouse(button, "mouseleave");
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
    });

    test("Tooltip 6: it is never shown while the dialog is open", async () => {
        const { button, tip } = tooltipSetup();
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        button.dispatchEvent(new window.MouseEvent("click", { bubbles: true, cancelable: true }));
        await flushObservers();
        expect(button.getAttribute("aria-expanded")).toBe("true");
        expect(tip.hasAttribute("hidden")).toBe(true);
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(true);
    });

    test("Tooltip 7: initialising twice does not double-wire the tooltip", () => {
        const { root, button, tip } = tooltipSetup();
        const add = vi.spyOn(button, "addEventListener");
        const remove = vi.spyOn(button, "removeEventListener");
        // A second init of the same root replaces, not adds to, the first
        // tooltip wiring: the old listeners come off as the new ones go on.
        initDateTimePicker(root, { locale: "en-GB" });
        const count = (spy: typeof add) =>
            spy.mock.calls.filter((c) => c[0] === "mouseenter").length;
        expect(count(add)).toBe(1);
        expect(count(remove)).toBe(1);
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        mouse(button, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
        add.mockRestore();
        remove.mockRestore();
    });

    test("Tooltip 8 pointer hover shows the tooltip with focus elsewhere; Escape on document.body dismisses it", () => {
        const { button, tip } = tooltipSetup();
        const other = document.createElement("div");
        other.tabIndex = -1;
        document.body.appendChild(other);
        other.focus();
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        expect(document.activeElement).not.toBe(button);
        const esc = () =>
            new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true });
        const ev = esc();
        document.body.dispatchEvent(ev);
        expect(ev.defaultPrevented).toBe(false);
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(document.activeElement).toBe(other);
        // Dismissal resets on re-entry, and Escape on another element works too.
        mouse(button, "mouseleave");
        mouse(button, "mouseenter");
        expect(tip.hasAttribute("hidden")).toBe(false);
        other.dispatchEvent(esc());
        expect(tip.hasAttribute("hidden")).toBe(true);
        other.remove();
    });

    test("Tooltip 8 the document keydown listener exists only while the tooltip is visible and is gone after hide and re-init", () => {
        const { root, button, tip } = tooltipSetup();
        const add = vi.spyOn(document, "addEventListener");
        const remove = vi.spyOn(document, "removeEventListener");
        const keydowns = (spy: typeof add) =>
            spy.mock.calls.filter((c) => c[0] === "keydown").length;
        expect(keydowns(add)).toBe(0);
        mouse(button, "mouseenter");
        expect(keydowns(add)).toBe(1);
        mouse(tip, "mouseenter"); // still visible: no second listener
        expect(keydowns(add)).toBe(1);
        mouse(button, "mouseleave");
        mouse(tip, "mouseleave");
        expect(tip.hasAttribute("hidden")).toBe(true);
        expect(keydowns(remove)).toBe(1);
        // Escape while hidden does nothing harmful.
        document.body.dispatchEvent(
            new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }),
        );
        expect(tip.hasAttribute("hidden")).toBe(true);
        // Re-initialising while visible removes the old listener.
        mouse(button, "mouseenter");
        expect(keydowns(add)).toBe(2);
        initDateTimePicker(root, { locale: "en-GB" });
        expect(keydowns(remove)).toBe(2);
        add.mockRestore();
        remove.mockRestore();
    });
});

describe("DateTimePicker — form reset", () => {
    function inForm() {
        document.body.innerHTML = `<form>${renderMacro({ label: "Appointment date", labels: LABELS, name: "when", value: "2026-10-01" })}</form>`;
        const form = document.body.querySelector("form") as HTMLFormElement;
        const root = form.querySelector("[data-lily-date-time-picker-root]") as HTMLElement;
        const api = initDateTimePicker(root, { locale: "en-GB" });
        const field = root.querySelector(".date-time-picker-input") as HTMLInputElement;
        field.value = "09/10/2026";
        field.dispatchEvent(new window.Event("input", { bubbles: true }));
        field.dispatchEvent(new window.Event("blur", { bubbles: true }));
        return { form, field, api };
    }
    const afterReset = () => new Promise((resolve) => setTimeout(resolve, 0));

    test.each(["", "Europe/London"])(
        "Cancel and Escape keep the chosen zone but form reset restores %j",
        async (initial) => {
            const changed = vi.fn();
            const dateChanged = vi.fn();
            document.body.innerHTML = `<form>${renderMacro({ label: "Appointment date", labels: { ...LABELS, timeZone: "Zone" }, name: "when", value: "2026-03-15", timeZone: initial, confirmOnSelect: false })}</form>`;
            const form = document.querySelector("form")!;
            const el = form.querySelector<HTMLElement>("[data-lily-date-time-picker-root]")!;
            const api = initDateTimePicker(el, {
                locale: "en-GB",
                timeZones: ["Europe/London", "Asia/Tokyo"],
                onTimeZoneChange: changed,
                onChange: dateChanged,
            });
            api.open();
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
            await afterReset();
            expect(panel.hidden).toBe(false);
            expect(submitted()).toEqual(["2026-03-15", "Asia/Tokyo"]);
            form.reset();
            await afterReset();
            expect(panel.hidden).toBe(true);
            expect(submitted()).toEqual(["2026-03-15", initial]);
            expect(select.value).toBe(initial);
            expect(
                el.querySelector(".date-time-picker")?.getAttribute("data-time-zone") ??
                    el.getAttribute("data-time-zone"),
            ).toBe(initial || null);
            expect(changed.mock.calls).toEqual([["Asia/Tokyo"], [""], ["Asia/Tokyo"]]);
            expect(dateChanged).not.toHaveBeenCalled();
            api.destroy();
        },
    );

    test.each(["destroy", "reinitialise"])(
        "retires every controller and its callbacks on %s",
        (mode) => {
            const oldChange = vi.fn();
            const oldZone = vi.fn();
            const oldShortcut = vi.fn();
            const options = { locale: "en-GB", timeZones: ["Europe/London", "Asia/Tokyo"] };
            const { root, api, dialog, button } = setup(
                {
                    name: "when",
                    value: "2026-03-15",
                    timeZone: "Europe/London",
                    labels: { ...LABELS, timeZone: "Zone", clear: "Clear" },
                    shortcuts: [{ id: "next", label: "Next", date: "2026-03-24" }],
                },
                {
                    ...options,
                    onChange: oldChange,
                    onTimeZoneChange: oldZone,
                    onShortcut: oldShortcut,
                },
            );
            api.open();
            const oldDay = dayButton(dialog, "2026-03-20");
            const oldSelect = dialog.querySelector<HTMLSelectElement>(
                ".date-time-picker-time-zone-select",
            )!;
            const oldShortcutButton = dialog.querySelector<HTMLButtonElement>(
                ".date-time-picker-shortcut",
            )!;
            if (mode === "destroy") {
                api.destroy();
                oldSelect.value = "Asia/Tokyo";
                oldSelect.dispatchEvent(new Event("change"));
                oldShortcutButton.click();
                button.click();
                expect(dialog.hidden).toBe(true);
            }
            const changed = vi.fn();
            const zone = vi.fn();
            const shortcut = vi.fn();
            const live = initDateTimePicker(root, {
                ...options,
                onChange: changed,
                onTimeZoneChange: zone,
                onShortcut: shortcut,
            });
            api.destroy();
            api.open();
            api.clear();
            expect(dialog.hidden).toBe(true);
            button.click();
            expect(dialog.hidden).toBe(false);
            oldDay.click();
            expect(changed).not.toHaveBeenCalled();
            oldSelect.value = "Asia/Tokyo";
            oldSelect.dispatchEvent(new Event("change"));
            expect(zone).toHaveBeenCalledExactlyOnceWith("Asia/Tokyo");
            oldShortcutButton.click();
            expect(shortcut).toHaveBeenCalledExactlyOnceWith("next", "2026-03-24");
            expect(changed).toHaveBeenCalledExactlyOnceWith("2026-03-24");
            expect(oldChange).not.toHaveBeenCalled();
            expect(oldZone).not.toHaveBeenCalled();
            expect(oldShortcut).not.toHaveBeenCalled();
            live.destroy();
        },
    );

    test("a form reset restores the initial date in the field, the controller and the form", async () => {
        const { form, field, api } = inForm();
        expect(new window.FormData(form).get("when")).toBe("2026-10-09");
        form.reset();
        await afterReset();
        expect(api.getValue()).toBe("2026-10-01");
        expect(new window.FormData(form).get("when")).toBe("2026-10-01");
        expect(field.value).toBe("01 Oct 2026");
        api.destroy();
    });

    test.each([1, 2])(
        "paired resets restore the original date when reset %i is cancelled",
        async (cancelled) => {
            const { form, field, api } = inForm();
            expect(new window.FormData(form).get("when")).toBe("2026-10-09");
            let attempt = 0;
            form.addEventListener("reset", (event) => {
                if (++attempt === cancelled) event.preventDefault();
            });
            form.reset();
            form.reset();
            await afterReset();
            expect(api.getValue()).toBe("2026-10-01");
            expect(new window.FormData(form).get("when")).toBe("2026-10-01");
            expect(field.value).toBe("01 Oct 2026");
            api.destroy();
        },
    );

    test("a cancelled reset changes nothing", async () => {
        const { form, api } = inForm();
        form.addEventListener("reset", (event) => event.preventDefault());
        form.reset();
        await afterReset();
        expect(new window.FormData(form).get("when")).toBe("2026-10-09");
        api.destroy();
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

    test("the controller refuses edits even before the lock observer has run", async () => {
        const onChange = vi.fn();
        const { api, input } = setup({ value: "2026-12-07" }, { onChange });
        api.open();
        input.readOnly = true;
        click(document.querySelector<HTMLButtonElement>('[data-date="2026-12-15"]')!);
        api.clear();
        expect(api.getValue()).toBe("2026-12-07");
        expect(onChange).not.toHaveBeenCalled();
        await Promise.resolve();
        api.destroy();
        input.readOnly = false;
        await Promise.resolve();
        expect(
            document.querySelector<HTMLButtonElement>(".date-time-picker-button")!.disabled,
        ).toBe(true);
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
            const { api, input } = setup(options, { onChange });
            api.open();
            const panel = document.querySelector<HTMLElement>(".date-time-picker-dialog")!;
            const clickDate = panel.querySelector<HTMLButtonElement>('[data-date="2026-12-15"]')!;
            const confirm = panel.querySelector<HTMLButtonElement>(".date-time-picker-confirm")!;
            const clear = panel.querySelector<HTMLButtonElement>(".date-time-picker-clear")!;
            click(clickDate);
            expect(panel.hidden).toBe(false);
            expect(submitted()).toEqual(both);
            input[lock === "readonly" ? "readOnly" : "disabled"] = true;
            await Promise.resolve();
            expect(panel.hidden).toBe(true);
            click(confirm);
            click(clear);
            expect(onChange).not.toHaveBeenCalled();
            expect(submitted()).toEqual(lock === "disabled" ? [] : both);
            input[lock === "readonly" ? "readOnly" : "disabled"] = false;
            await Promise.resolve();
            expect(submitted()).toEqual(both);
            api.open();
            click(confirm);
            expect(onChange).not.toHaveBeenCalled();
            expect(submitted()).toEqual(both);
            api.destroy();
        },
    );

    test("§7.94 a disabled picker submits nothing, neither its date nor its time zone; read-only still submits", () => {
        const opts = {
            value: "2026-12-07",
            timeZone: "Europe/London",
            labels: { ...LABELS, timeZone: "Zone" },
        };
        setup(opts);
        expect(submitted()).toEqual(both);
        document.body.replaceChildren();
        setup({ ...opts, disabled: true });
        expect(submitted()).toEqual([]);
        document.body.replaceChildren();
        setup({ ...opts, readonly: true });
        expect(submitted()).toEqual(both);
    });
});

describe("P72-T1", () => {
    test("§7.95 a rejected typed edit fails native validation until Escape or a correction clears it", async () => {
        const { input } = setup({ value: "2026-12-07" });
        const field = () => input;
        const valid = () => field().validity.valid;
        expect(valid()).toBe(true);
        input.value = "31/02/2026";
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
        input.dispatchEvent(new window.FocusEvent("blur"));
        expect(valid()).toBe(false);
        expect(field().validationMessage).not.toBe("");
        input.dispatchEvent(new window.KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
        expect(valid()).toBe(true);
        input.value = "32/01/2026";
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
        input.dispatchEvent(new window.FocusEvent("blur"));
        expect(valid()).toBe(false);
        input.value = "08/12/2026";
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
        input.dispatchEvent(new window.FocusEvent("blur"));
        expect(valid()).toBe(true);
    });
});

// A form gets what the field says, and Confirm never commits a refused day (tasks.md P98-T2, P98-T3, P98-T12).
describe("P98 form safety", () => {
    let at: Parts;
    const confirm = () => document.querySelector(".date-time-picker-confirm") as HTMLButtonElement;
    /** What a form would send for the picker now, in name order: the date, then the time zone. */
    const sent = () => {
        const form = document.createElement("form");
        form.append(at.root.cloneNode(true));
        const data = new FormData(form);
        const name = at.hiddenInput.name;
        return [data.get(name), data.get(`${name}-time-zone`)];
    };

    test("§7.110 a veto that changes before blur also blocks the date and zone", () => {
        let refused = false;
        const onChange = vi.fn();
        at = setup(
            {
                value: "2026-03-01",
                timeZone: "Europe/London",
                labels: { ...LABELS, timeZone: "Time zone" },
            },
            { onChange, isDateDisabled: (date: string) => refused && date === "2026-03-15" },
        );
        at.input.value = "15/03/2026";
        at.input.dispatchEvent(new window.Event("input", { bubbles: true }));
        expect(sent()).toEqual(["2026-03-15", "Europe/London"]);
        refused = true;
        at.input.dispatchEvent(new window.Event("blur"));
        expect(at.input.getAttribute("aria-invalid")).toBe("true");
        expect(at.input.checkValidity()).toBe(false);
        expect(sent()).toEqual([null, null]);
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.110 a form gets a date as it is typed, and nothing for one that is refused", () => {
        const onChange = vi.fn();
        at = setup(
            {
                value: "2026-12-07",
                timeZone: "Europe/London",
                labels: { ...LABELS, timeZone: "Time zone" },
            },
            { onChange, today: "2026-03-15" },
        );
        expect(sent()).toEqual(["2026-12-07", "Europe/London"]);
        at.input.value = "08/12/2026";
        at.input.dispatchEvent(new window.Event("input", { bubbles: true }));
        expect(sent()).toEqual(["2026-12-08", "Europe/London"]);
        at.input.value = "31/02/2026";
        at.input.dispatchEvent(new window.Event("input", { bubbles: true }));
        expect(sent()).toEqual([null, null]);
        expect(at.input.validity.valid).toBe(false);
        // Not marked yet: the person is still typing.
        expect(at.input.getAttribute("aria-invalid")).toBeNull();
        at.input.value = "";
        at.input.dispatchEvent(new window.Event("input", { bubbles: true }));
        expect(sent()).toEqual(["", "Europe/London"]);
        expect(at.input.validity.valid).toBe(true);
        at.input.value = "31/02/2026";
        at.input.dispatchEvent(new window.Event("input", { bubbles: true }));
        keydown(at.input, "Escape");
        expect(sent()).toEqual(["2026-12-07", "Europe/London"]);
        expect(at.input.validity.valid).toBe(true);
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.111 with every day blocked, Confirm says so and commits nothing", () => {
        const onChange = vi.fn();
        at = setup({}, { onChange, today: "2026-03-15", isDateDisabled: () => true });
        click(at.button);
        expect(cursorDate(at.dialog)).toBe("2026-03-15");
        expect(confirm().getAttribute("aria-disabled")).toBe("true");
        click(confirm());
        expect(onChange).not.toHaveBeenCalled();
        expect(sent()[0]).toBe("");
        expect(at.dialog.hidden).toBe(false);
    });

    test("§7.111 a first day more than a year ahead is the day offered", () => {
        const onChange = vi.fn();
        at = setup({ min: "2028-01-10" }, { onChange, today: "2026-03-15" });
        click(at.button);
        expect(cursorDate(at.dialog)).toBe("2028-01-10");
        expect(confirm().getAttribute("aria-disabled")).toBeNull();
        click(confirm());
        expect(onChange).toHaveBeenCalledExactlyOnceWith("2028-01-10");
    });

    test("§7.111 a day blocked since it was chosen is refused, and the value already committed stays", () => {
        const onChange = vi.fn();
        let blocked = false;
        at = setup(
            { value: "2026-03-10", confirmOnSelect: false },
            { onChange, today: "2026-03-15", isDateDisabled: () => blocked },
        );
        click(at.button);
        click(dayButton(at.dialog, "2026-03-12"));
        blocked = true;
        click(confirm());
        expect(at.dialog.hidden).toBe(false);
        expect(sent()[0]).toBe("2026-03-10");
        keydown(at.dialog, "Escape");
        click(at.button);
        expect(confirm().getAttribute("aria-disabled")).toBeNull();
        click(confirm());
        expect(at.dialog.hidden).toBe(true);
        expect(onChange).not.toHaveBeenCalled();
    });

    test("§7.111 a blocked day does not stop a time", () => {
        const onChange = vi.fn();
        at = setup(
            { mode: "time", labels: LABELS },
            { onChange, today: "2026-03-15", isDateDisabled: () => true },
        );
        click(at.button);
        click(confirm());
        expect(onChange).toHaveBeenCalledExactlyOnceWith(expect.stringMatching(/^\d\d:\d\d$/));
    });

    test("§7.112 keys pressed while an input method composes are left to it", () => {
        const onChange = vi.fn();
        at = setup({ value: "2026-12-07" }, { onChange, today: "2026-03-15" });
        at.input.value = "08/12/2026";
        at.input.dispatchEvent(new window.Event("input", { bubbles: true }));
        keydown(at.input, "Enter", { isComposing: true });
        keydown(at.input, "Escape", { keyCode: 229 });
        const editor = at.input;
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
        expect(at.input.value).toBe("08/12/2026");
        keydown(at.input, "Enter");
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

    test("§7.97 the picker reads back its own display text: Dec 08, 2026 in en-US commits", () => {
        const { input, hiddenInput } = setup({ value: "2026-12-07" }, { locale: "en-US" });
        expect(input.value).toBe("Dec 07, 2026");
        input.value = "Dec 08, 2026";
        input.dispatchEvent(new window.Event("input", { bubbles: true }));
        input.dispatchEvent(new window.FocusEvent("blur"));
        expect(hiddenInput.value).toBe("2026-12-08");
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
    // Data goes through the macro and functions through the client's options, as in an app.
    let parts: Parts;
    const build = ({ labels = LABELS, onChange, ...opts }: Record<string, unknown>) => {
        parts = setup({ labels, ...opts }, { labels, onChange });
        return {
            unmount: () => {
                parts.api.destroy();
                parts.root.remove();
            },
        };
    };
    const trigger = () => parts.button;
    const dialog = () => parts.dialog;
    const days = () => dayButtons(parts.dialog);
    const day = (iso: string) => dayButton(parts.dialog, iso);
    const settled = () => Promise.resolve();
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
            expect([focused(), periodText(parts.dialog), limit()]).toEqual([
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
        expect([periodText(parts.dialog), cursorDate(parts.dialog), limit()]).toEqual([
            "March 2026",
            "2026-03-18",
            "max 2026-03-25",
        ]);
        // A year back goes as far as the first allowed date, and no further.
        step("previous-year").focus();
        step("previous-year").click();
        await settled();
        expect([periodText(parts.dialog), cursorDate(parts.dialog)]).toEqual([
            "February 2026",
            "2026-02-10",
        ]);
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
        expect(periodText(parts.dialog)).toBe("April 2026");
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
        expect([periodText(parts.dialog), cursorDate(parts.dialog)]).toEqual([
            "February 1954",
            "1954-02-28",
        ]);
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
        expect([periodText(parts.dialog), cursorDate(parts.dialog), limit()]).toEqual([
            "March 2026",
            "2026-03-25",
            "max 2026-03-25",
        ]);
        const open2026 = [...select("Month").options].filter((o) => !o.disabled);
        expect(open2026.map((o) => o.text)).toEqual(["January", "February", "March"]);
    });

    test("§7.109 each Tab goes to the next control, passing one that cannot take focus, whichever the browser would skip", async () => {
        build({
            value: "2026-03-18T09:00",
            mode: "datetime",
            labels: { ...LABELS, hour: "Hr", minute: "Min" },
        });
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

    test("§7.104 the client builds the selects and the limit line when only its options name them", async () => {
        parts = setup({ value: "2026-03-18" }, { labels: JUMP, max: "2026-03-25" });
        await openPicker();
        expect(select("Month").selectedOptions[0].text).toBe("March");
        expect(options("Year").at(-1)).toBe("2026");
        expect(
            [...dialog().children]
                .map((el) => el.className)
                .filter((c) => /month-year|calendar|limit/.test(c)),
        ).toEqual([
            "date-time-picker-month-year",
            "date-time-picker-calendar",
            "date-time-picker-limit",
        ]);
        await key("PageDown");
        expect([focused(), limit()]).toEqual(["2026-03-25", "max 2026-03-25"]);
    });
});

test("hour, minute and meridiem changes are drafts until confirmed", () => {
    const onChange = vi.fn();
    const { api, dialog: panel } = setup(
        { mode: "time", value: "01:30", hour12: true, minuteStep: 15 },
        { locale: "en-US", onChange },
    );
    const openTime = api.open;
    const current = api.getValue;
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
    api.destroy();
});

test("a replaced day cannot submit after paging, and locking the field refuses stale zone changes", async () => {
    const onChange = vi.fn();
    const onTimeZoneChange = vi.fn();
    const { input, button, dialog, api } = setup(
        { value: "2026-03-15", timeZone: "Europe/London", labels: { ...LABELS, timeZone: "Zone" } },
        {
            label: "Reschedule",
            onChange,
            onTimeZoneChange,
            timeZones: ["Europe/London", "Asia/Tokyo"],
        },
    );
    expect(button.getAttribute("aria-label")).toBe("Reschedule");
    expect(dialog.getAttribute("aria-label")).toBe("Reschedule");
    api.open();
    const stale = dayButton(dialog, "2026-03-20");
    keydown(stale, "PageDown");
    click(stale);
    expect(onChange).not.toHaveBeenCalled();
    expect(cursorDate(dialog)).toBe("2026-04-15");
    const zone = dialog.querySelector<HTMLSelectElement>(".date-time-picker-time-zone-select")!;
    input.readOnly = true;
    zone.value = "Asia/Tokyo";
    zone.dispatchEvent(new Event("change"));
    expect(zone.value).toBe("Europe/London");
    expect(onTimeZoneChange).not.toHaveBeenCalled();
    await Promise.resolve();
    api.open();
    expect(dialog.hidden).toBe(true);
    api.destroy();
});
