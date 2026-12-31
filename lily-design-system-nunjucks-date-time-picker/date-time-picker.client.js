// DateTimePicker client-side runtime.
//
// Pairs with date-time-picker.njk. The macro renders every piece of
// markup whose text is FIXED at render time — the trigger, the hidden
// input, the header nav buttons, the hour/minute <label>s, the footer,
// and any shortcut buttons — and leaves a deliberately empty interior
// for this module to fill in: the weekday <th> row, the <tbody> of day
// cells, the "March 2026" period heading, the hour/minute <option>
// lists, and (when the clock turns out to be 12-hour) the meridiem
// <label>+<select> themselves. None of that can be produced by a
// template at all: it needs Intl.DateTimeFormat and civil-date
// arithmetic, which Nunjucks has no access to. This is the one place in
// the catalog where the client does not just wire behaviour onto
// pre-rendered markup — it owns a slice of the markup outright. See
// spec/index.md §3.4 for the full account.
//
// This module also owns everything interactive, exactly like every
// other helper's client.js:
//
// A. Opening/closing the dialog, the focus trap, and the full grid
//    keyboard contract (arrows, Home/End, PageUp/Down, Shift+PageUp/Down,
//    Enter/Space).
// B. Typed-input parsing on blur/Enter, with the same parse cascade as
//    the canonical Svelte helper.
// C. Committing / cancelling / clearing — the pending-vs-committed
//    split from spec/index.md §3.
// D. Re-resolving `disabledDates` (the macro-side isDateDisabled
//    substitute — see the deviation note in date-time-picker.njk) with
//    an optional real `isDateDisabled` predicate supplied here.
//
// Unlike the *-select helpers, this module applies NOTHING to the
// document root and persists NOTHING to localStorage — a date in a
// form is data, not a preference. See spec/index.md §2.
//
// See spec/index.md §4.3 (client.js exports), §4.4 (deviations), §5
// (behaviour).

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

/** How far the year select goes either side of the year shown, where `min` or `max` does not say. */
const YEARS_EACH_WAY = 100;
import { isRtl, logicalKey } from "./direction";
import { afterFormReset } from "./after-form-reset";
import { pickerKeyAvailable } from "./date-time-keys";
import {
    addDays,
    addMonths,
    firstDayOfWeekFor,
    formatIsoDate,
    formatIsoTime,
    gregorian,
    isoWeek,
    joinValue,
    pad,
    parseDateInput,
    parseDateTimeInput,
    parseIsoDate,
    parseIsoTime,
    parseTimeInput,
    splitValue,
    weekdayOf,
    withinRange,
} from "./civil-date";

export {
    pad,
    daysInMonth,
    formatIsoDate,
    parseIsoDate,
    toEpochDay,
    fromEpochDay,
    addDays,
    addMonths,
    weekdayOf,
    isoWeek,
    parseIsoTime,
    formatIsoTime,
    splitValue,
    joinValue,
    withinRange,
    firstDayOfWeekFor,
    monthMatrix,
    monthNames,
    numericFieldOrder,
    parseDateInput,
    parseDisplayDate,
    gregorian,
    normalizeDigits,
    parseDateTimeInput,
    parseTimeInput,
} from "./civil-date";

/**
 * Default button glyph: U+1F4C5 CALENDAR, followed by U+FE0E VARIATION
 * SELECTOR-15 to request text (monochrome) presentation.
 *
 * Same construction as the other helpers' glyphs. Written as an escape,
 * never as a bare character: a variation selector has no visual form at
 * all, so a bare one is invisible in an editor and trivially lost to a
 * careless edit.
 */
export const CALENDAR = "📅︎";

const NUMBERING_SYSTEMS =
    "adlm ahom arab arabext bali beng bhks brah cakm cham deva fullwide gong gonm gujr guru hanidec hmng hmnp java kali kawi khmr knda lana lanatham laoo lepc limb mathbold mathdbl mathmono mathsanb mathsans mlym modi mong mroo mtei mymr mymrshan mymrtlng nagm newa nkoo olck orya osma rohg saur segment shrd sind sinh sora sund takr talu tamldec telu thai tibt tirh tnsa vaii wara wcho".split(
        " ",
    );

// ---------------------------------------------------------------------
// Locale-driven formatting -- every visible string comes from Intl or
// from a caller-supplied override, never from a baked-in table. See
// spec/index.md §5.6.
// ---------------------------------------------------------------------

/** Does this locale write times on a 12-hour clock? */
export function localeUsesHour12(locale) {
    try {
        const parts = new Intl.DateTimeFormat(locale, {
            hour: "numeric",
            timeZone: "UTC",
        }).formatToParts(new Date(Date.UTC(2021, 0, 1, 13)));
        return parts.some((p) => p.type === "dayPeriod");
    } catch (_e) {
        return false;
    }
}

/** The locale's own AM / PM strings, so neither is hardcoded. */
export function dayPeriodName(locale, pm) {
    try {
        const parts = new Intl.DateTimeFormat(gregorian(locale), {
            hour: "numeric",
            hour12: true,
            timeZone: "UTC",
        }).formatToParts(new Date(Date.UTC(2021, 0, 1, pm ? 13 : 1)));
        const found = parts.find((p) => p.type === "dayPeriod")?.value;
        if (found) return found;
    } catch (_e) {
        // Fall through.
    }
    return pm ? "PM" : "AM";
}

/** Accessible name for one day cell, e.g. "Sunday 1 March 2026". */
export function dayLabel(isoDate, locale, calendar = "gregory") {
    const parsed = parseIsoDate(isoDate);
    if (!parsed) return isoDate;
    try {
        return new Intl.DateTimeFormat(calendarLocale(locale, calendar), {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC",
        }).format(new Date(new Date(0).setUTCFullYear(parsed.year, parsed.month - 1, parsed.day)));
    } catch (_e) {
        return isoDate;
    }
}

function formatTimeForDisplay(isoTime, locale, hour12) {
    const parsed = parseIsoTime(isoTime);
    if (!parsed) return isoTime;
    try {
        return new Intl.DateTimeFormat(gregorian(locale), {
            hour: "2-digit",
            minute: "2-digit",
            hour12,
            timeZone: "UTC",
        }).format(new Date(Date.UTC(2021, 0, 1, parsed.hour, parsed.minute)));
    } catch (_e) {
        return isoTime;
    }
}

/** Render an ISO value the way this locale writes it. The default `formatValue`. */
export function defaultFormatValue(isoValue, mode, locale, hour12) {
    if (!isoValue) return "";
    const { date, time } = splitValue(isoValue, mode);
    const chunks = [];
    const parsed = date ? parseIsoDate(date) : null;
    if (parsed) {
        try {
            chunks.push(
                new Intl.DateTimeFormat(gregorian(locale), {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    timeZone: "UTC",
                }).format(
                    new Date(new Date(0).setUTCFullYear(parsed.year, parsed.month - 1, parsed.day)),
                ),
            );
        } catch (_e) {
            chunks.push(date);
        }
    }
    if (time) chunks.push(formatTimeForDisplay(time, locale, hour12));
    return chunks.join(" ");
}

let uid = 0;
/** Stable, incrementing, SSR-safe id prefix for a JS-built root (no Math.random / Date.now). */
export function nextDateTimePickerId() {
    uid += 1;
    return `date-time-picker-${uid}`;
}

// ---------------------------------------------------------------------
// Hydration
// ---------------------------------------------------------------------

// ---------------------------------------------------------------------
// Tooltip (purely visual; the same text is already the button's
// aria-label, so it is NOT linked with aria-describedby). Visible iff the
// popup is closed, it has not been dismissed with Escape, and the pointer
// is over the button or the tooltip (hoverable, WCAG 1.4.13) or the
// button has KEYBOARD focus (:focus-visible; a mouse click's focus does
// not count). Never interferes with the picker's own keys or closing.
// Reinitializing a picker retires the previous controller, including this tooltip.
// ---------------------------------------------------------------------

const pickerWirings = new WeakMap();

function wireTooltip(root, button, selector, popup) {
    const tooltip = root.querySelector(selector);
    if (!tooltip || !button || !popup) return () => {};

    let hoverButton = false;
    let hoverTooltip = false;
    let focusButton = false;
    let dismissed = false;

    // WCAG 1.4.13 "dismissable": Escape must work wherever focus is while
    // the tooltip is visible (pointer hover alone leaves focus elsewhere).
    // The document listener exists only while visible; never preventDefault
    // or stopPropagation, never move focus.
    let docListening = false;
    const onDocumentKeydown = (event) => {
        if (event.key === "Escape" && pickerKeyAvailable(event)) {
            dismissed = true;
            update();
        }
    };
    function syncDocumentListener() {
        const want = !tooltip.hidden;
        if (want && !docListening) {
            document.addEventListener("keydown", onDocumentKeydown);
            docListening = true;
        } else if (!want && docListening) {
            document.removeEventListener("keydown", onDocumentKeydown);
            docListening = false;
        }
    }

    function update() {
        tooltip.hidden = !(
            popup.hidden &&
            !dismissed &&
            (hoverButton || hoverTooltip || focusButton)
        );
        syncDocumentListener();
    }

    const onButtonEnter = () => {
        hoverButton = true;
        dismissed = false;
        update();
    };
    const onButtonLeave = () => {
        hoverButton = false;
        update();
    };
    const onTooltipEnter = () => {
        hoverTooltip = true;
        update();
    };
    const onTooltipLeave = () => {
        hoverTooltip = false;
        update();
    };
    const onButtonFocus = () => {
        try {
            focusButton = button.matches(":focus-visible");
        } catch {
            focusButton = true; // engine without :focus-visible
        }
        update();
    };
    const onButtonBlur = () => {
        focusButton = false;
        dismissed = false;
        update();
    };
    const onButtonKeydown = (event) => {
        if (event.key === "Escape" && pickerKeyAvailable(event) && !tooltip.hidden)
            dismissed = true;
        update();
    };
    const onButtonClick = () => {
        hoverButton = false;
        update();
    };

    button.addEventListener("mouseenter", onButtonEnter);
    button.addEventListener("mouseleave", onButtonLeave);
    button.addEventListener("focus", onButtonFocus);
    button.addEventListener("blur", onButtonBlur);
    button.addEventListener("keydown", onButtonKeydown);
    button.addEventListener("click", onButtonClick);
    tooltip.addEventListener("mouseenter", onTooltipEnter);
    tooltip.addEventListener("mouseleave", onTooltipLeave);

    // The popup's own open/close (including the programmatic API) flips its
    // `hidden` attribute; follow it so the tooltip never shows over it.
    const observer = typeof MutationObserver === "function" ? new MutationObserver(update) : null;
    if (observer) observer.observe(popup, { attributes: true, attributeFilter: ["hidden"] });

    update();

    const destroy = () => {
        button.removeEventListener("mouseenter", onButtonEnter);
        button.removeEventListener("mouseleave", onButtonLeave);
        button.removeEventListener("focus", onButtonFocus);
        button.removeEventListener("blur", onButtonBlur);
        button.removeEventListener("keydown", onButtonKeydown);
        button.removeEventListener("click", onButtonClick);
        tooltip.removeEventListener("mouseenter", onTooltipEnter);
        tooltip.removeEventListener("mouseleave", onTooltipLeave);
        if (observer) observer.disconnect();
        if (docListening) {
            document.removeEventListener("keydown", onDocumentKeydown);
            docListening = false;
        }
    };
    return destroy;
}

/**
 * Wire one rendered DateTimePicker root.
 *
 * @param {HTMLElement} root - The `[data-lily-date-time-picker-root]`.
 * @param {{
 *   label?: string,
 *   labels?: object,
 *   locale?: string,
 *   min?: string,
 *   max?: string,
 *   isDateDisabled?: (isoDate: string) => boolean,
 *   today?: string,
 *   firstDayOfWeek?: number,
 *   minuteStep?: number,
 *   hour12?: boolean,
 *   showWeekNumbers?: boolean,
 *   shortcuts?: Array<{id: string, label: string, days?: number, months?: number, date?: string}>,
 *   timeZones?: string[],
 *   timeZoneLabels?: Record<string, string>,
 *   onTimeZoneChange?: (timeZone: string) => void,
 *   confirmOnSelect?: boolean,
 *   formatValue?: (value: string) => string,
 *   parseInput?: (text: string) => string | null,
 *   onChange?: (value: string) => void,
 *   onShortcut?: (id: string, isoDate: string) => void,
 *   onInvalidInput?: (text: string) => void,
 * }=} opts
 * @returns {{open: () => void, close: () => void, commit: () => void, clear: () => void, getValue: () => string, destroy: () => void}}
 */
export function initDateTimePicker(root, opts = {}) {
    const noop = {
        open: () => {},
        close: () => {},
        commit: () => {},
        clear: () => {},
        getValue: () => "",
        destroy: () => {},
    };
    if (typeof document === "undefined" || !root) return noop;

    pickerWirings.get(root)?.();
    const input = root.querySelector("[data-lily-date-time-picker-input]");
    const button = root.querySelector("[data-lily-date-time-picker-button]");
    const dialog = root.querySelector("[data-lily-date-time-picker-dialog]");
    const hiddenInput = root.querySelector("[data-lily-date-time-picker-hidden-input]");
    if (!input || !button || !dialog || !hiddenInput) return noop;

    const controller = new input.ownerDocument.defaultView.AbortController();
    const { signal } = controller;
    const dataAttr = (suffix) => root.getAttribute(`data-lily-date-time-picker-${suffix}`) || "";

    const mode = root.getAttribute("data-mode") || "date";
    const usesDate = mode !== "time";
    const usesTime = mode !== "date";

    const locale = opts.locale || dataAttr("locale") || undefined;
    const calendar = opts.calendar || dataAttr("calendar") || "gregory";
    const min = opts.min || dataAttr("min") || undefined;
    const max = opts.max || dataAttr("max") || undefined;
    // Today as the service has it, when that can differ from the device's date.
    const givenToday = opts.today || dataAttr("today") || "";

    const firstDayOfWeekAttr = dataAttr("first-day-of-week");
    // 0 to 6 in here; a consumer's 7 (ISO 8601's Sunday) is the same day as 0.
    const firstDayOfWeek =
        (opts.firstDayOfWeek !== undefined
            ? opts.firstDayOfWeek
            : firstDayOfWeekAttr !== ""
              ? Number(firstDayOfWeekAttr)
              : firstDayOfWeekFor(locale)) % 7;

    const minuteStepAttr = dataAttr("minute-step");
    const minuteStep =
        opts.minuteStep !== undefined
            ? opts.minuteStep
            : minuteStepAttr !== ""
              ? Number(minuteStepAttr)
              : 1;

    const hour12Attr = dataAttr("hour12");
    const hour12 =
        opts.hour12 !== undefined
            ? opts.hour12
            : hour12Attr !== ""
              ? hour12Attr === "true"
              : localeUsesHour12(locale);

    const showWeekNumbers =
        opts.showWeekNumbers !== undefined
            ? opts.showWeekNumbers
            : dataAttr("show-week-numbers") === "true";

    const confirmOnSelectAttr = dataAttr("confirm-on-select");
    const confirmOnSelect =
        opts.confirmOnSelect !== undefined
            ? opts.confirmOnSelect
            : confirmOnSelectAttr !== ""
              ? confirmOnSelectAttr === "true"
              : mode === "date";

    // --- isDateDisabled (§3.4 deviation): a JSON list from the macro,
    // layered under an optional real predicate supplied here.
    let disabledDates = new Set();
    const disabledDatesAttr = dataAttr("disabled-dates");
    if (disabledDatesAttr) {
        try {
            const parsed = JSON.parse(disabledDatesAttr);
            if (Array.isArray(parsed)) disabledDates = new Set(parsed);
        } catch (_e) {
            disabledDates = new Set();
        }
    }
    const isDateDisabledFn = typeof opts.isDateDisabled === "function" ? opts.isDateDisabled : null;

    function dayDisabled(isoDate) {
        if (!withinRange(isoDate, min, max)) return true;
        if (isDateDisabledFn) return isDateDisabledFn(isoDate) === true;
        return disabledDates.has(isoDate);
    }

    // --- Elements the macro always renders.
    const previousYearButton = root.querySelector("[data-lily-date-time-picker-previous-year]");
    const previousMonthButton = root.querySelector("[data-lily-date-time-picker-previous-month]");
    const previousWeekButton = root.querySelector("[data-lily-date-time-picker-previous-week]");
    const previousDayButton = root.querySelector("[data-lily-date-time-picker-previous-day]");
    const nextDayButton = root.querySelector("[data-lily-date-time-picker-next-day]");
    const nextWeekButton = root.querySelector("[data-lily-date-time-picker-next-week]");
    const nextMonthButton = root.querySelector("[data-lily-date-time-picker-next-month]");
    const nextYearButton = root.querySelector("[data-lily-date-time-picker-next-year]");
    const periodEl = root.querySelector("[data-lily-date-time-picker-period]");
    const calendarTable = root.querySelector("[data-lily-date-time-picker-calendar]");
    const weekdaysRow = root.querySelector("[data-lily-date-time-picker-weekdays]");
    const gridBody = root.querySelector("[data-lily-date-time-picker-grid]");
    const timeContainer = root.querySelector("[data-lily-date-time-picker-time]");
    const hourSelect = root.querySelector("[data-lily-date-time-picker-hour]");
    const minuteSelect = root.querySelector("[data-lily-date-time-picker-minute]");
    const zoneSelect = root.querySelector("[data-lily-date-time-picker-time-zone]");
    const hiddenZoneInput = root.querySelector("[data-lily-date-time-picker-hidden-time-zone]");
    const shortcutsContainer = root.querySelector("[data-lily-date-time-picker-shortcuts]");
    const clearButton = root.querySelector("[data-lily-date-time-picker-clear]");
    const cancelButton = root.querySelector("[data-lily-date-time-picker-cancel]");
    const confirmButton = root.querySelector("[data-lily-date-time-picker-confirm]");

    const baseId = dialog.id ? dialog.id.replace(/-dialog$/, "") : nextDateTimePickerId();

    // --- The meridiem select (§3.4 deviation 3): the macro cannot decide
    // whether the clock is 12-hour, so it never renders this. Built here,
    // once, only when needed.
    let meridiemSelect = null;
    if (usesTime && hour12 && timeContainer) {
        const meridiemLabelText =
            (opts.labels && opts.labels.meridiem) || dataAttr("meridiem-label") || "";
        const meridiemLabel = document.createElement("label");
        meridiemLabel.className = "date-time-picker-time-label";
        meridiemLabel.setAttribute("for", `${baseId}-meridiem`);
        meridiemLabel.textContent = meridiemLabelText;
        meridiemSelect = document.createElement("select");
        meridiemSelect.className = "date-time-picker-meridiem";
        meridiemSelect.id = `${baseId}-meridiem`;
        timeContainer.appendChild(meridiemLabel);
        timeContainer.appendChild(meridiemSelect);
    }

    // --- The invalid-input live region (labels.invalid, optional): a
    // role="status" span after the field, present-but-EMPTY while the
    // field is valid — a live region born together with its message is
    // routinely not announced at all. Without the label, no region and no
    // announcement: the component never invents English. The macro
    // renders the span when its render-time labels carried `invalid`
    // (message text riding in the data attribute); when only the init
    // opts carry it, it is built here, same as the meridiem select.
    const invalidLabel = (opts.labels && opts.labels.invalid) || dataAttr("invalid-label") || "";
    let statusEl = root.querySelector("[data-lily-date-time-picker-status]");
    if (invalidLabel && !statusEl) {
        statusEl = document.createElement("span");
        statusEl.className = "date-time-picker-status";
        statusEl.id = `${baseId}-status`;
        statusEl.setAttribute("role", "status");
        statusEl.setAttribute("data-lily-date-time-picker-status", "");
        const fieldDiv = root.querySelector(".date-time-picker-field");
        if (fieldDiv) fieldDiv.after(statusEl);
        else root.appendChild(statusEl);
    }
    // The consumer's own hint, captured before anything is appended to it:
    // while invalid, the status id is chained AFTER it, for the assistive
    // technologies that read aria-describedby but not aria-errormessage.
    const consumerDescribedBy = input.getAttribute("aria-describedby") || "";

    // --- The dialog keyboard help (labels.instructions, optional):
    // rendered as the dialog's first child and referenced by its
    // aria-describedby, so a screen reader speaks it once on open — the
    // APG date-picker dialog ships exactly this affordance. Macro-rendered
    // when the render-time labels carried it; built here when only the
    // init opts do. Init opts win over the rendered text.
    const instructionsLabel = (opts.labels && opts.labels.instructions) || "";
    let instructionsEl = dialog.querySelector("[data-lily-date-time-picker-instructions]");
    if (instructionsLabel) {
        if (!instructionsEl) {
            instructionsEl = document.createElement("p");
            instructionsEl.className = "date-time-picker-instructions";
            instructionsEl.id = `${baseId}-instructions`;
            instructionsEl.setAttribute("data-lily-date-time-picker-instructions", "");
            dialog.insertBefore(instructionsEl, dialog.firstChild);
        }
        instructionsEl.textContent = instructionsLabel;
        dialog.setAttribute("aria-describedby", instructionsEl.id);
    }

    // --- The month and year selects and the limit line (labels.month,
    // labels.year and labels.rangeLimit, all optional). The macro renders
    // the selects, empty, when its labels name them; what only the init
    // opts name is built here, same as the meridiem select. The limit line
    // is in the DOM before it has text, so the first limit is announced,
    // and inside the dialog, because a screen reader does not hear what is
    // outside a modal one.
    const rangeLimit = opts.labels && opts.labels.rangeLimit;
    const weekNumberName = opts.labels && opts.labels.weekNumber;
    let monthYearWrap = root.querySelector("[data-lily-date-time-picker-month-year]");
    function jumpSelect(unit) {
        const existing = root.querySelector(`[data-lily-date-time-picker-${unit}]`);
        const text = opts.labels && opts.labels[unit];
        if (existing || !text || !calendarTable) return existing;
        if (!monthYearWrap) {
            monthYearWrap = document.createElement("div");
            monthYearWrap.className = "date-time-picker-month-year";
            monthYearWrap.setAttribute("data-lily-date-time-picker-month-year", "");
            calendarTable.before(monthYearWrap);
        }
        const label = document.createElement("label");
        label.className = "date-time-picker-month-year-label";
        label.setAttribute("for", `${baseId}-${unit}`);
        label.textContent = text;
        const select = document.createElement("select");
        select.className = `date-time-picker-${unit}-select`;
        select.id = `${baseId}-${unit}`;
        select.setAttribute(`data-lily-date-time-picker-${unit}`, "");
        monthYearWrap.append(label, select);
        return select;
    }
    const monthSelect = jumpSelect("month");
    const yearSelect = jumpSelect("year");
    let limitEl = root.querySelector("[data-lily-date-time-picker-limit]");
    if (rangeLimit && calendarTable && !limitEl) {
        limitEl = document.createElement("p");
        limitEl.className = "date-time-picker-limit";
        limitEl.setAttribute("role", "status");
        limitEl.setAttribute("data-lily-date-time-picker-limit", "");
        calendarTable.after(limitEl);
    }

    // --- Init opts win over the rendered labels, matching the sibling
    // helpers' convention: a consumer already reaching for JavaScript can
    // override what the template baked in without re-rendering.
    if (opts.label) {
        button.setAttribute("aria-label", opts.label);
        dialog.setAttribute("aria-label", opts.label);
    }
    if (opts.labels) {
        const setLabel = (el, text) => {
            if (el && text) el.setAttribute("aria-label", text);
        };
        setLabel(previousYearButton, opts.labels.previousYear);
        setLabel(previousMonthButton, opts.labels.previousMonth);
        setLabel(nextMonthButton, opts.labels.nextMonth);
        setLabel(nextYearButton, opts.labels.nextYear);
        if (confirmButton && opts.labels.confirm) confirmButton.textContent = opts.labels.confirm;
        if (cancelButton && opts.labels.cancel) cancelButton.textContent = opts.labels.cancel;
        if (clearButton && opts.labels.clear) clearButton.textContent = opts.labels.clear;
    }

    /**
     * All mutable state for this instance, in one place. Kept as a plain
     * object (not framework reactivity) because there is no framework
     * here -- every state change is followed by an explicit render call.
     */
    const state = {
        open: false,
        invalid: false,
        /** Text typed but not yet resolved. null = "show the formatted value". */
        typed: null,
        pendingDate: "",
        pendingTime: "",
        viewStart: calendarMonthStart(new Date().toISOString().slice(0, 10), calendar),
        cursor: "",
        today: "",
        /** The limit last reached, in the consumer's words; emptied by the next move that stays inside. */
        limitMessage: "",
        value: hiddenInput.value || "",
        timeZone: hiddenZoneInput ? hiddenZoneInput.value || "" : "",
    };

    function committed() {
        return splitValue(state.value, mode);
    }

    function todayIso() {
        if (givenToday) return givenToday;
        const now = new Date();
        return formatIsoDate({
            year: now.getFullYear(),
            month: now.getMonth() + 1,
            day: now.getDate(),
        });
    }

    /** `isoDate`, or the limit it is past. */
    function clampDay(isoDate) {
        const limit = min && isoDate < min ? min : max && isoDate > max ? max : isoDate;
        return parseIsoDate(limit) ? limit : isoDate;
    }

    /**
     * The selectable day nearest to `isoDate`, or `""` when there is none within a year of it. No day is offered then:
     * Confirm must never commit one the calendar refuses (tasks.md P98-T3).
     */
    function nearestSelectable(isoDate) {
        const from = clampDay(isoDate);
        // Bounded: an unbounded search would hang on a predicate that disables everything.
        for (let delta = 0; delta <= 366; delta++) {
            const after = addDays(from, delta);
            if (!dayDisabled(after)) return after;
            const before = addDays(from, -delta);
            if (!dayDisabled(before)) return before;
        }
        return "";
    }

    /** Where an unset time starts: now, snapped down to the step. */
    function defaultTime() {
        if (!usesTime) return "";
        const now = new Date();
        const step = Math.max(1, minuteStep);
        return formatIsoTime({
            hour: now.getHours(),
            minute: Math.floor(now.getMinutes() / step) * step,
        });
    }

    function formatForDisplay(isoValue) {
        if (typeof opts.formatValue === "function") return opts.formatValue(isoValue);
        return defaultFormatValue(isoValue, mode, locale, hour12);
    }

    /**
     * What the form submits: the committed value, or the text being typed as it reads now. `null` when that text is refused:
     * nothing is submitted then, so a form that skips native validation cannot send the last committed date behind it
     * (tasks.md P98-T2).
     */
    function submitted() {
        return state.typed === null ? state.value : readTyped(state.typed);
    }

    /** Writes what the form submits, and the field's native validity. */
    function syncSubmitted() {
        const next = submitted();
        // A refused edit fails native constraint validation, so the form will not submit without it (tasks.md P72-T1).
        // The message is labels.invalid, else the refused text.
        input.setCustomValidity(next === null ? invalidLabel || state.typed : "");
        hiddenInput.value = next ?? state.value;
        hiddenInput.disabled = input.disabled || next === null;
        if (hiddenZoneInput) hiddenZoneInput.disabled = hiddenInput.disabled;
    }

    /** aria-disabled, not `disabled`, so the button keeps focus when the veto changes under it. */
    function syncConfirm() {
        if (!confirmButton) return;
        if (state.open && !confirmable(state.pendingDate, state.pendingTime))
            confirmButton.setAttribute("aria-disabled", "true");
        else confirmButton.removeAttribute("aria-disabled");
    }

    function refreshField() {
        input.value = state.typed !== null ? state.typed : formatForDisplay(state.value);
        if (state.invalid) input.setAttribute("aria-invalid", "true");
        else input.removeAttribute("aria-invalid");
        syncSubmitted();
        // The announcement (labels.invalid only): fill the status region
        // while invalid, wire the field to it via aria-errormessage, and
        // chain its id after the consumer's own aria-describedby. Empty and
        // unwired while valid. Without the label there is no region and
        // aria-invalid flips silently — announcing in a language the
        // component invented would be worse.
        if (statusEl && invalidLabel) {
            if (state.invalid) {
                statusEl.textContent = invalidLabel;
                input.setAttribute("aria-errormessage", statusEl.id);
                input.setAttribute(
                    "aria-describedby",
                    [consumerDescribedBy, statusEl.id].filter(Boolean).join(" "),
                );
            } else {
                statusEl.textContent = "";
                input.removeAttribute("aria-errormessage");
                if (consumerDescribedBy)
                    input.setAttribute("aria-describedby", consumerDescribedBy);
                else input.removeAttribute("aria-describedby");
            }
        }
    }

    // -------------------------------------------------------------
    // Weekday header -- built once; depends only on locale + firstDayOfWeek.
    // -------------------------------------------------------------

    function renderWeekdayHeader() {
        if (!weekdaysRow) return;
        Array.from(weekdaysRow.querySelectorAll(".date-time-picker-weekday")).forEach((el) =>
            el.remove(),
        );
        for (let i = 0; i < 7; i++) {
            // 2021-08-01 was a Sunday, so this walks the week from whichever
            // day the locale starts on.
            const d = new Date(Date.UTC(2021, 7, 1 + ((firstDayOfWeek + i) % 7)));
            let short = "";
            let long = "";
            try {
                short = new Intl.DateTimeFormat(gregorian(locale), {
                    weekday: "short",
                    timeZone: "UTC",
                }).format(d);
                long = new Intl.DateTimeFormat(gregorian(locale), {
                    weekday: "long",
                    timeZone: "UTC",
                }).format(d);
            } catch (_e) {
                // Leave blank rather than throw.
            }
            const th = document.createElement("th");
            th.className = "date-time-picker-weekday";
            th.setAttribute("scope", "col");
            // `abbr` carries the full weekday name, so a screen reader
            // announcing the column says "Monday" where the eye reads "Mo".
            th.setAttribute("abbr", long);
            th.textContent = short;
            weekdaysRow.appendChild(th);
        }
    }

    function periodText(viewStart) {
        try {
            return new Intl.DateTimeFormat(calendarLocale(locale, calendar), {
                month: "long",
                year: "numeric",
                timeZone: "UTC",
            }).format(new Date(`${viewStart}T00:00:00Z`));
        } catch (_e) {
            return viewStart.slice(0, 7);
        }
    }

    // -------------------------------------------------------------
    // Grid
    // -------------------------------------------------------------

    function renderGrid() {
        syncConfirm();
        if (!usesDate || !gridBody) return;
        gridBody.innerHTML = "";
        const weeks = calendarMonthMatrix(state.viewStart, firstDayOfWeek, calendar);
        for (const week of weeks) {
            const tr = document.createElement("tr");
            if (showWeekNumbers) {
                const th = document.createElement("th");
                th.className = "date-time-picker-week";
                th.setAttribute("scope", "row");
                // The row's Thursday decides: a row that starts on Sunday starts in the week before.
                const number = isoWeek(week.find((d) => weekdayOf(d) === 4) ?? week[0]);
                th.textContent = String(number);
                const name = weekNumberName && weekNumberName(number);
                if (name) th.setAttribute("aria-label", name);
                tr.appendChild(th);
            }
            for (const isoDate of week) {
                const parsed = parseIsoDate(isoDate);
                const isToday = isoDate === state.today;
                const isSelected = isoDate === state.pendingDate;
                const isOutside =
                    !parsed ||
                    isoDate < state.viewStart ||
                    isoDate >= calendarAddMonths(state.viewStart, 1, calendar);
                const td = document.createElement("td");
                td.setAttribute("role", "gridcell");
                td.setAttribute("aria-selected", isSelected ? "true" : "false");
                const dayButton = document.createElement("button");
                dayButton.type = "button";
                dayButton.className = "date-time-picker-day";
                dayButton.setAttribute("data-date", isoDate);
                if (isOutside) dayButton.setAttribute("data-outside", "");
                if (isToday) dayButton.setAttribute("data-today", "");
                if (isSelected) dayButton.setAttribute("data-selected", "");
                dayButton.setAttribute("tabindex", isoDate === state.cursor ? "0" : "-1");
                dayButton.setAttribute("aria-label", dayLabel(isoDate, locale, calendar));
                if (isToday) dayButton.setAttribute("aria-current", "date");
                // aria-disabled, not the `disabled` attribute: a vetoed day must
                // stay focusable so the roving cursor can land on it and a screen
                // reader can announce it as unavailable. A `disabled` button
                // refuses focus, so arrowing across a blocked week goes silent
                // while the visible focus stays behind — and the "exactly one
                // tabbable day" invariant breaks whenever the cursor sits on a
                // vetoed day. Activation is refused in `selectDay` instead.
                if (dayDisabled(isoDate)) {
                    dayButton.setAttribute("aria-disabled", "true");
                    dayButton.setAttribute("data-disabled", "");
                }
                dayButton.textContent = parsed ? String(calendarDay(isoDate, calendar)) : "";
                td.appendChild(dayButton);
                tr.appendChild(td);
            }
            gridBody.appendChild(tr);
        }
        if (periodEl) periodEl.textContent = periodText(state.viewStart);
        for (const [stepButton, limit, unit] of stepButtons) {
            if (!stepButton) continue;
            if (atLimit(limit, unit)) stepButton.setAttribute("aria-disabled", "true");
            else stepButton.removeAttribute("aria-disabled");
        }
        renderLimit();
        renderMonthYear();
    }

    // -------------------------------------------------------------
    // The limits
    // -------------------------------------------------------------

    const stepButtons = [
        [previousYearButton, "min", "month"],
        [previousMonthButton, "min", "month"],
        [previousWeekButton, "min", "day"],
        [previousDayButton, "min", "day"],
        [nextDayButton, "max", "day"],
        [nextWeekButton, "max", "day"],
        [nextMonthButton, "max", "month"],
        [nextYearButton, "max", "month"],
    ];

    /** Whether the step buttons of `unit` can go no further that way. They stay focusable (aria-disabled). */
    function atLimit(limit, unit) {
        if (limit === "min") {
            const from = unit === "month" ? state.viewStart : state.cursor;
            return !!min && !!from && from <= min;
        }
        if (!max) return false;
        return unit === "month"
            ? calendarAddMonths(state.viewStart, 1, calendar) > max
            : !!state.cursor && state.cursor >= max;
    }

    function setLimitMessage(limit) {
        const date = limit === "min" ? min : max;
        state.limitMessage = (date && rangeLimit && rangeLimit(limit, date)) || "";
    }

    /** Written only when it changes, so the live region speaks once. */
    function renderLimit() {
        if (limitEl && limitEl.textContent !== state.limitMessage)
            limitEl.textContent = state.limitMessage;
    }

    /** `isoDate`, or the limit it is past, announcing that limit. */
    function landOn(isoDate) {
        state.limitMessage = "";
        if (min && isoDate < min) {
            setLimitMessage("min");
            return min;
        }
        if (max && isoDate > max) {
            setLimitMessage("max");
            return max;
        }
        return isoDate;
    }

    // -------------------------------------------------------------
    // The month and year selects, in the picker's own calendar, limited
    // by `min` and `max`. Nothing is worked out until the dialog is open.
    // -------------------------------------------------------------

    function calendarText(isoDate, options) {
        return new Intl.DateTimeFormat(calendarLocale(locale, calendar), {
            ...options,
            timeZone: "UTC",
        }).format(new Date(`${isoDate}T00:00:00Z`));
    }

    const monthName = (start) => calendarText(start, { month: "long" });

    function yearStarts(yearStart) {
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
        return years;
    }

    // What the year options were last built from: two hundred years are not worked out on every key press.
    let yearOptionsFor = "";

    function renderMonthYear() {
        if (!state.open || (!monthSelect && !yearSelect)) return;
        const yearStart = calendarYearStart(state.viewStart, calendar);
        const option = (value, text) => {
            const el = document.createElement("option");
            el.value = value;
            el.textContent = text;
            return el;
        };
        if (monthSelect) {
            monthSelect.replaceChildren(
                ...calendarYearMonths(yearStart, calendar).map((start) => {
                    const el = option(start, monthName(start));
                    el.disabled =
                        (!!max && start > max) ||
                        (!!min && calendarAddMonths(start, 1, calendar) <= min);
                    return el;
                }),
            );
            monthSelect.value = state.viewStart;
        }
        if (yearSelect) {
            if (yearOptionsFor !== yearStart) {
                yearOptionsFor = yearStart;
                yearSelect.replaceChildren(
                    ...yearStarts(yearStart).map((start) =>
                        option(start, calendarText(start, { year: "numeric" })),
                    ),
                );
            }
            yearSelect.value = yearStart;
        }
    }

    /** The same month in another year: by name, because a leap year moves the numbers; by place when it has no such month. */
    function chooseYear(start) {
        const months = calendarYearMonths(start, calendar);
        const shown = calendarYearStart(state.viewStart, calendar);
        const place = calendarYearMonths(shown, calendar).indexOf(state.viewStart);
        const name = monthName(state.viewStart);
        showMonth(
            months.find((month) => monthName(month) === name) ??
                months[Math.min(place, months.length - 1)],
        );
    }

    function focusCursor() {
        if (!state.open) return;
        if (!dialog || !state.cursor) return;
        const el = dialog.querySelector(`[data-date="${state.cursor}"]`);
        // Guard the methods, not only the element: jsdom implements no
        // `scrollIntoView`, and an unguarded call throws from inside a
        // keydown handler.
        el?.focus?.();
        el?.scrollIntoView?.({ block: "nearest" });
    }

    // A move past `min` or `max` lands on the limit and says so. Refusing it
    // instead stranded the keyboard once the cursor was outside the window,
    // because every move was refused.
    function moveCursor(requested) {
        placeCursor(landOn(requested), true);
    }

    /** Put the cursor on `isoDate` and show its month. */
    function placeCursor(isoDate, focus) {
        state.cursor = isoDate;
        if (parseIsoDate(isoDate)) state.viewStart = calendarMonthStart(isoDate, calendar);
        renderGrid();
        if (focus) focusCursor();
    }

    function selectDay(isoDate) {
        if (input.disabled || input.readOnly) return;
        if (dayDisabled(isoDate)) return;
        state.pendingDate = isoDate;
        state.cursor = isoDate;
        if (confirmOnSelect) commit();
        else renderGrid();
    }

    function shiftMonth(delta) {
        // Refocus the cursor only when focus is already in the grid: grid
        // paging (PageUp/PageDown) must carry focus, or it dies with the
        // unrendered cell — but a header button must keep focus, or its
        // user is yanked into the grid after one activation and cannot
        // page twice. Sampled BEFORE renderGrid destroys the cells.
        const hadGridFocus = calendarTable ? calendarTable.contains(document.activeElement) : false;
        // A button whose limit is already on screen stops there. A page key in the grid goes on to the limit itself.
        const limit = delta < 0 ? "min" : "max";
        if (!hadGridFocus && atLimit(limit, "month")) {
            setLimitMessage(limit);
            renderLimit();
            return;
        }
        showMonth(calendarAddMonths(state.viewStart, delta, calendar), hadGridFocus);
    }

    /**
     * Show the month starting on `start`, carrying the cursor into it rather than leaving the roving tabindex on a cell
     * that is no longer rendered, and never past `min` or `max`.
     */
    function showMonth(start, focus = false) {
        const dayOfMonth = parseIsoDate(state.cursor)
            ? Math.min(calendarDay(state.cursor, calendar), calendarMonthLength(start, calendar))
            : 1;
        placeCursor(landOn(addDays(start, dayOfMonth - 1)), focus);
    }

    function shiftYear(delta) {
        shiftMonth(delta * 12);
    }

    // Week/day steps are the fine end of the header: unlike month/year,
    // which move the GRID and merely carry the cursor, these move the
    // pending day itself by +/-7 / +/-1 civil days and page the grid only
    // when the new day leaves the shown month. A step past min or
    // max lands on the limit, as an arrow key does; a step onto a vetoed day moves the
    // cursor -- vetoed days are reachable, as with the arrow keys -- but
    // leaves the pending selection where it was. No commit even under
    // confirmOnSelect.
    function shiftDays(delta) {
        const from = parseIsoDate(state.cursor) ? state.cursor : state.pendingDate;
        if (!from) return;
        const limit = delta < 0 ? "min" : "max";
        if (atLimit(limit, "day")) {
            setLimitMessage(limit);
            renderLimit();
            return;
        }
        const next = landOn(addDays(from, delta));
        const hadGridFocus = calendarTable ? calendarTable.contains(document.activeElement) : false;
        if (!dayDisabled(next)) state.pendingDate = next;
        placeCursor(next, hadGridFocus);
    }

    function onZoneChange(next) {
        if (input.disabled || input.readOnly) {
            if (zoneSelect) zoneSelect.value = state.timeZone;
            return;
        }
        if (next === state.timeZone) return;
        state.timeZone = next;
        if (hiddenZoneInput) hiddenZoneInput.value = next;
        if (next) root.setAttribute("data-time-zone", next);
        else root.removeAttribute("data-time-zone");
        if (typeof opts.onTimeZoneChange === "function") opts.onTimeZoneChange(next);
    }

    function renderZoneOptions() {
        if (!zoneSelect) return;
        zoneSelect.innerHTML = "";
        const emptyOption = document.createElement("option");
        emptyOption.value = "";
        zoneSelect.appendChild(emptyOption);
        const zones =
            opts.timeZones ||
            (typeof Intl.supportedValuesOf === "function"
                ? Intl.supportedValuesOf("timeZone")
                : []);
        const zoneLabels = opts.timeZoneLabels || {};
        for (const zone of zones) {
            const option = document.createElement("option");
            option.value = zone;
            option.textContent = zoneLabels[zone] || zone;
            zoneSelect.appendChild(option);
        }
        zoneSelect.value = state.timeZone;
    }

    // -------------------------------------------------------------
    // Time selects
    // -------------------------------------------------------------

    function renderTimeOptions() {
        if (!usesTime) return;
        const parsedPending = parseIsoTime(state.pendingTime);
        const pendingHour = parsedPending ? parsedPending.hour : 0;
        const pendingMinute = parsedPending ? parsedPending.minute : 0;

        if (hourSelect) {
            hourSelect.innerHTML = "";
            for (let h = 0; h < 24; h++) {
                // On a 12-hour clock, list only the half of the day the
                // meridiem select is currently on.
                if (hour12 && h < 12 !== pendingHour < 12) continue;
                const option = document.createElement("option");
                option.value = String(h);
                option.textContent = hour12 ? String(((h + 11) % 12) + 1) : pad(h);
                if (h === pendingHour) option.selected = true;
                hourSelect.appendChild(option);
            }
        }

        if (minuteSelect) {
            minuteSelect.innerHTML = "";
            const step = Math.max(1, minuteStep);
            for (let m = 0; m < 60; m += step) {
                const option = document.createElement("option");
                option.value = String(m);
                option.textContent = pad(m);
                if (m === pendingMinute) option.selected = true;
                minuteSelect.appendChild(option);
            }
        }

        if (meridiemSelect) {
            meridiemSelect.innerHTML = "";
            const amOption = document.createElement("option");
            amOption.value = "am";
            amOption.textContent = dayPeriodName(locale, false);
            const pmOption = document.createElement("option");
            pmOption.value = "pm";
            pmOption.textContent = dayPeriodName(locale, true);
            meridiemSelect.appendChild(amOption);
            meridiemSelect.appendChild(pmOption);
            meridiemSelect.value = pendingHour >= 12 ? "pm" : "am";
        }
    }

    function setHour(hour) {
        const parsedPending = parseIsoTime(state.pendingTime);
        const minute = parsedPending ? parsedPending.minute : 0;
        state.pendingTime = formatIsoTime({ hour, minute });
        renderTimeOptions();
        syncConfirm();
    }

    function setMinute(minute) {
        const parsedPending = parseIsoTime(state.pendingTime);
        const hour = parsedPending ? parsedPending.hour : 0;
        state.pendingTime = formatIsoTime({ hour, minute });
        renderTimeOptions();
        syncConfirm();
    }

    /** Cross between AM and PM without changing the minute of the hour. */
    function setMeridiem(pm) {
        const parsedPending = parseIsoTime(state.pendingTime);
        const hour = parsedPending ? parsedPending.hour : 0;
        setHour((hour % 12) + (pm ? 12 : 0));
    }

    // -------------------------------------------------------------
    // Open / close / commit / clear
    // -------------------------------------------------------------

    /** Everything tabbable inside the dialog, in DOM order. */
    function focusablesInDialog() {
        return Array.from(
            dialog.querySelectorAll(
                'button:not([disabled]):not([tabindex="-1"]), select:not([disabled])',
            ),
        );
    }

    /**
     * The element that opened the dialog, so close can return focus to it.
     *
     * The APG rule is "focus returns to the element that invoked the
     * dialog" — which is the trigger button on a click, but the *text
     * field* when the user pressed Alt+ArrowDown. Always refocusing the
     * button strands a keyboard user one Tab stop past where they were.
     */
    let openerEl = null;

    // The native field carries live lock changes after the macro has rendered.
    const locks = new input.ownerDocument.defaultView.MutationObserver(() => {
        button.disabled = input.disabled || input.readOnly;
        if (button.disabled) {
            const inside = dialog.contains(input.ownerDocument.activeElement);
            closeDialog(false);
            state.typed = null;
            state.invalid = false;
            if (inside && !input.disabled) input.focus();
        }
        refreshField();
    });
    locks.observe(input, { attributes: true, attributeFilter: ["readonly", "disabled"] });

    function openDialog() {
        if (button.disabled || input.disabled || input.readOnly) return;
        const active = document.activeElement;
        openerEl = active && root.contains(active) ? active : button;
        state.today = todayIso();
        state.limitMessage = "";
        const c = committed();
        state.pendingDate = c.date || nearestSelectable(state.today);
        state.pendingTime = c.time || defaultTime();
        state.cursor = state.pendingDate || clampDay(state.today);
        const anchor = parseIsoDate(state.cursor);
        if (anchor) {
            state.viewStart = calendarMonthStart(formatIsoDate(anchor), calendar);
        }
        state.open = true;
        dialog.hidden = false;
        button.setAttribute("aria-expanded", "true");
        renderGrid();
        renderTimeOptions();
        if (usesDate) focusCursor();
        else {
            const first = focusablesInDialog()[0];
            first?.focus?.();
        }
    }

    function closeDialog(refocus = true) {
        if (!state.open) return;
        state.open = false;
        dialog.hidden = true;
        button.setAttribute("aria-expanded", "false");
        // Return focus to whichever element opened the dialog — the field
        // after Alt+ArrowDown, the button after a click. Guard the METHOD,
        // not just the element: jsdom-shaped environments have bitten these
        // helpers before with unguarded calls inside key handlers.
        if (refocus) {
            const target = openerEl || button;
            target?.focus?.();
        }
    }

    /**
     * The value a pending day and time make, or `""` when Confirm must not commit them. An incomplete datetime is not
     * committed: half a timestamp is not a smaller truth, it is a different one. Nor is a day that the limits or
     * `isDateDisabled` refuse now, which may be since it was chosen (tasks.md P98-T3). The value already committed stays.
     */
    function confirmable(date, time) {
        const next = joinValue(date, time, mode);
        if (next && next !== state.value && usesDate && dayDisabled(date)) return "";
        return next;
    }

    function commit() {
        if (input.disabled || input.readOnly) return;
        const next = confirmable(state.pendingDate, state.pendingTime);
        if (!next) return;
        state.typed = null;
        state.invalid = false;
        if (next !== state.value) {
            state.value = next;
            syncSubmitted();
            if (typeof opts.onChange === "function") opts.onChange(next);
        }
        refreshField();
        closeDialog();
    }

    function clearValue() {
        if (input.disabled || input.readOnly) return;
        state.typed = null;
        state.invalid = false;
        if (state.value !== "") {
            state.value = "";
            syncSubmitted();
            if (typeof opts.onChange === "function") opts.onChange("");
        }
        refreshField();
        closeDialog();
    }

    // -------------------------------------------------------------
    // Grid keyboard contract
    // -------------------------------------------------------------

    function onGridKeydown(event) {
        if (!pickerKeyAvailable(event)) return;
        // ArrowLeft and ArrowRight are visual: in a right-to-left layout the next day is on the left.
        switch (logicalKey(event.key, isRtl(calendarTable))) {
            case "ArrowLeft":
                event.preventDefault();
                moveCursor(addDays(state.cursor, -1));
                break;
            case "ArrowRight":
                event.preventDefault();
                moveCursor(addDays(state.cursor, 1));
                break;
            case "ArrowUp":
                event.preventDefault();
                moveCursor(addDays(state.cursor, -7));
                break;
            case "ArrowDown":
                event.preventDefault();
                moveCursor(addDays(state.cursor, 7));
                break;
            case "Home": {
                event.preventDefault();
                const offset = (weekdayOf(state.cursor) - firstDayOfWeek + 7) % 7;
                moveCursor(addDays(state.cursor, -offset));
                break;
            }
            case "End": {
                event.preventDefault();
                const offset = (weekdayOf(state.cursor) - firstDayOfWeek + 7) % 7;
                moveCursor(addDays(state.cursor, 6 - offset));
                break;
            }
            case "PageUp":
                event.preventDefault();
                if (event.shiftKey) shiftYear(-1);
                else shiftMonth(-1);
                break;
            case "PageDown":
                event.preventDefault();
                if (event.shiftKey) shiftYear(1);
                else shiftMonth(1);
                break;
            case "Enter":
            case " ":
                event.preventDefault();
                selectDay(state.cursor);
                break;
            default:
                break;
        }
    }

    // -------------------------------------------------------------
    // Dialog keys and the focus trap
    //
    // `aria-modal="true"` is a promise the browser does not keep on its
    // own: an untrapped aria-modal dialog tells a screen reader the rest
    // of the page is inert while Tab quietly walks into it. This block
    // exists so that promise is kept for real.
    // -------------------------------------------------------------

    /**
     * Stop every click inside the dialog from reaching the document-level
     * "click outside" listener. See the wiring comment at the call site
     * for why this matters more here than it would in a static list.
     */
    function onDialogClick(event) {
        event.stopPropagation();
    }

    function onDialogKeydown(event) {
        if (!pickerKeyAvailable(event)) return;
        if (event.key === "Escape") {
            event.preventDefault();
            // Escape discards: `value` is untouched.
            closeDialog();
            return;
        }
        if (event.key !== "Tab") return;
        // Every Tab is moved here, not only those at the two ends: Safari's
        // Tab skips buttons, so it passed the last button without stopping
        // there and left the dialog.
        const all = focusablesInDialog();
        if (all.length === 0) return;
        event.preventDefault();
        const step = event.shiftKey ? -1 : 1;
        let index = all.indexOf(document.activeElement);
        if (index < 0 && event.shiftKey) index = 0;
        for (let i = 0; i < all.length; i++) {
            index = (index + step + all.length) % all.length;
            all[index].focus();
            // A control the app hides with CSS takes no focus: go on to the next.
            if (document.activeElement === all[index]) return;
        }
    }

    // -------------------------------------------------------------
    // Text field
    // -------------------------------------------------------------

    function onInput(event) {
        if (input.disabled || input.readOnly) return;
        state.typed = event.currentTarget.value;
        if (state.invalid) {
            state.invalid = false;
            refreshField();
        } else syncSubmitted();
    }

    function parseTypedForMode(text) {
        if (mode === "time") return parseTimeInput(text, locale);
        if (mode === "date") return parseDateInput(text, locale);
        // datetime: both halves, split by parseDateTimeInput (tasks.md P72-T7).
        return parseDateTimeInput(text, locale);
    }

    /** Typed text as an ISO value: `""` when blank, `null` when it is not a date and time this picker takes. */
    function readTyped(text) {
        if (!text.trim()) return "";
        const parsed =
            typeof opts.parseInput === "function" ? opts.parseInput(text) : parseTypedForMode(text);
        if (!parsed) return null;
        // Parseable but out of bounds has the same outcome as unparseable: the text stays put and the field is marked
        // invalid, rather than being silently snapped to some nearby legal date the user never typed.
        const { date } = splitValue(parsed, mode);
        return usesDate && date && dayDisabled(date) ? null : parsed;
    }

    /** Resolve typed text on blur or Enter. */
    function resolveTyped() {
        if (input.disabled || input.readOnly) return;
        if (state.typed === null) return;
        const text = state.typed;
        const next = readTyped(text);
        if (next === null) {
            state.invalid = true;
            refreshField();
            if (typeof opts.onInvalidInput === "function") opts.onInvalidInput(text);
            return;
        }
        state.typed = null;
        state.invalid = false;
        if (next !== state.value) {
            state.value = next;
            syncSubmitted();
            if (typeof opts.onChange === "function") opts.onChange(next);
        }
        refreshField();
    }

    function onFieldKeydown(event) {
        // While an input method composes, its keys are its own: Enter confirms the characters, Escape drops them (P98-T12).
        if (!pickerKeyAvailable(event, true)) return;
        if (event.key === "Enter") {
            event.preventDefault();
            resolveTyped();
        } else if (event.key === "ArrowDown" && event.altKey) {
            // The platform convention for "open the picker" from a field,
            // matching <input type="date"> in every major browser.
            event.preventDefault();
            if (state.open) closeDialog();
            else openDialog();
        } else if (event.key === "Escape" && state.typed !== null) {
            // Discard the pending edit and show the committed value again —
            // the same contract Escape has inside the dialog. Stops
            // propagating so a surrounding dialog does not also close on
            // what was, to the user, a text-editing keystroke. When no edit
            // is pending the key is left alone.
            event.preventDefault();
            event.stopPropagation();
            state.typed = null;
            state.invalid = false;
            refreshField();
        }
    }

    // -------------------------------------------------------------
    // Shortcuts
    //
    // Plain data (id/label/days/months/date, no functions), so there is
    // NO deviation here: the macro already rendered real buttons when
    // `shortcuts` was passed to it. A consumer supplying `shortcuts` here
    // instead takes over the container outright, matching share-picker's
    // function-href precedent (the client wins).
    // -------------------------------------------------------------

    function applyShortcut(shortcutId, days, months, date) {
        if (input.disabled || input.readOnly) return;
        const base = todayIso();
        let target = date || base;
        if (days !== undefined && days !== null && days !== "")
            target = addDays(base, Number(days));
        else if (months !== undefined && months !== null && months !== "")
            target = addMonths(base, Number(months));
        // A shortcut to a blocked date does nothing rather than landing
        // somewhere near it.
        if (dayDisabled(target)) return;
        state.pendingDate = target;
        state.cursor = target;
        const parsed = parseIsoDate(target);
        if (parsed) {
            state.viewStart = calendarMonthStart(formatIsoDate(parsed), calendar);
        }
        if (typeof opts.onShortcut === "function") opts.onShortcut(shortcutId, target);
        if (confirmOnSelect) commit();
        else {
            renderGrid();
            focusCursor();
        }
    }

    function wireShortcutButton(el) {
        el.addEventListener(
            "click",
            () => {
                applyShortcut(
                    el.getAttribute("data-shortcut-id") || "",
                    el.hasAttribute("data-days") ? el.getAttribute("data-days") : undefined,
                    el.hasAttribute("data-months") ? el.getAttribute("data-months") : undefined,
                    el.getAttribute("data-date") || undefined,
                );
            },
            { signal },
        );
    }

    if (shortcutsContainer) {
        if (Array.isArray(opts.shortcuts) && opts.shortcuts.length > 0) {
            shortcutsContainer.innerHTML = "";
            for (const shortcut of opts.shortcuts) {
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "date-time-picker-shortcut";
                btn.setAttribute("data-shortcut-id", shortcut.id);
                if (shortcut.days !== undefined)
                    btn.setAttribute("data-days", String(shortcut.days));
                if (shortcut.months !== undefined)
                    btn.setAttribute("data-months", String(shortcut.months));
                if (shortcut.date) btn.setAttribute("data-date", shortcut.date);
                btn.textContent = shortcut.label;
                shortcutsContainer.appendChild(btn);
                wireShortcutButton(btn);
            }
        } else {
            Array.from(shortcutsContainer.querySelectorAll(".date-time-picker-shortcut")).forEach(
                wireShortcutButton,
            );
        }
    }

    // -------------------------------------------------------------
    // Wire everything else up
    // -------------------------------------------------------------

    // Paging replaces the day buttons. Listen on their stable container so discarded days
    // can no longer select a date and the controller need not retain old grids.
    gridBody?.addEventListener(
        "click",
        (event) => {
            const day = event.target.closest?.(".date-time-picker-day[data-date]");
            if (day && gridBody.contains(day)) selectDay(day.dataset.date);
        },
        { signal },
    );
    if (calendarTable) calendarTable.addEventListener("keydown", onGridKeydown, { signal });
    dialog.addEventListener("keydown", onDialogKeydown, { signal });
    // A day click rebuilds the grid synchronously (renderGrid() replaces
    // every button, including the one just clicked) while the click event
    // is still bubbling. Once a node is removed from the document mid-
    // dispatch, `root.contains(event.target)` reads false for the rest of
    // that dispatch, which would make the document-level "click outside"
    // handler below misfire and close the dialog it was just told to keep
    // open. Stopping propagation here means no click that originates
    // inside the dialog ever reaches that handler at all.
    dialog.addEventListener("click", onDialogClick, { signal });
    input.addEventListener("input", onInput, { signal });
    input.addEventListener("blur", resolveTyped, { signal });
    input.addEventListener("keydown", onFieldKeydown, { signal });
    if (hourSelect)
        hourSelect.addEventListener("change", (e) => setHour(Number(e.target.value)), { signal });
    if (minuteSelect)
        minuteSelect.addEventListener("change", (e) => setMinute(Number(e.target.value)), {
            signal,
        });
    if (meridiemSelect)
        meridiemSelect.addEventListener("change", (e) => setMeridiem(e.target.value === "pm"), {
            signal,
        });
    if (previousYearButton)
        previousYearButton.addEventListener("click", () => shiftYear(-1), { signal });
    if (previousMonthButton)
        previousMonthButton.addEventListener("click", () => shiftMonth(-1), { signal });
    if (previousWeekButton)
        previousWeekButton.addEventListener("click", () => shiftDays(-7), { signal });
    if (previousDayButton)
        previousDayButton.addEventListener("click", () => shiftDays(-1), { signal });
    if (nextDayButton) nextDayButton.addEventListener("click", () => shiftDays(1), { signal });
    if (nextWeekButton) nextWeekButton.addEventListener("click", () => shiftDays(7), { signal });
    if (nextMonthButton) nextMonthButton.addEventListener("click", () => shiftMonth(1), { signal });
    if (nextYearButton) nextYearButton.addEventListener("click", () => shiftYear(1), { signal });
    if (monthSelect)
        monthSelect.addEventListener("change", (e) => showMonth(e.target.value), { signal });
    if (yearSelect)
        yearSelect.addEventListener("change", (e) => chooseYear(e.target.value), { signal });
    if (zoneSelect)
        zoneSelect.addEventListener("change", (e) => onZoneChange(e.target.value), { signal });
    if (clearButton) clearButton.addEventListener("click", clearValue, { signal });
    if (cancelButton) cancelButton.addEventListener("click", () => closeDialog(), { signal });
    if (confirmButton) confirmButton.addEventListener("click", commit, { signal });

    function onTriggerClick() {
        if (state.open) closeDialog();
        else openDialog();
    }
    button.addEventListener("click", onTriggerClick, { signal });

    function onDocumentClick(event) {
        if (!state.open) return;
        const target = event.target;
        if (!target) return;
        // Anything outside the dialog closes it — including the component's
        // OWN text field. The dialog says aria-modal="true", and a modal
        // that stays open while the user edits the field behind it is
        // telling assistive technology one thing and doing another. The
        // trigger button is exempt because its own handler already toggles.
        // (Clicks originating inside the dialog never reach here at all —
        // see onDialogClick.) Closes without moving focus: the user has
        // already put it somewhere.
        if (!dialog.contains(target) && !button.contains(target)) closeDialog(false);
    }
    document.addEventListener("click", onDocumentClick, { signal });

    // -------------------------------------------------------------
    // First render
    //
    // Synchronous, not deferred: shows the month of the supplied value
    // (or today) with no flash once the dialog first opens.
    // -------------------------------------------------------------

    renderWeekdayHeader();
    state.today = todayIso();
    const initialAnchor = parseIsoDate(committed().date) || parseIsoDate(state.today);
    if (initialAnchor) {
        state.viewStart = calendarMonthStart(formatIsoDate(initialAnchor), calendar);
        state.cursor = formatIsoDate(initialAnchor);
    }
    renderGrid();
    renderTimeOptions();
    renderZoneOptions();
    if (state.timeZone) root.setAttribute("data-time-zone", state.timeZone);
    refreshField();

    const tooltipDestroy = wireTooltip(root, button, ".date-time-picker-tooltip", dialog);

    // Form reset. A hidden input has no separate default value, so a reset left
    // it — and this controller — on the typed date while the server-rendered
    // field went back to the initial one: the field showed one date and the form
    // sent another. Restore the initial value everywhere instead, one tick later
    // (after the browser has reset the DOM) and not when the reset was
    // cancelled. Like a native reset it calls no change callback.
    const initialValue = state.value;
    const initialZone = state.timeZone;
    const resetForm = root.closest("form");
    const detachReset = resetForm
        ? afterFormReset(
              resetForm,
              () => {
                  closeDialog(false);
                  state.typed = null;
                  state.invalid = false;
                  state.value = initialValue;
                  state.timeZone = initialZone;
                  if (hiddenZoneInput) hiddenZoneInput.value = initialZone;
                  if (zoneSelect) zoneSelect.value = initialZone;
                  if (initialZone) root.setAttribute("data-time-zone", initialZone);
                  else root.removeAttribute("data-time-zone");
                  refreshField();
              },
              input,
          )
        : undefined;

    function destroy() {
        if (signal.aborted) return;
        controller.abort();
        locks.disconnect();
        detachReset?.();
        tooltipDestroy();
        closeDialog(false);
        pickerWirings.delete(root);
    }
    pickerWirings.set(root, destroy);
    return {
        open: () => {
            if (!signal.aborted) openDialog();
        },
        close: () => {
            if (!signal.aborted) closeDialog(false);
        },
        commit: () => {
            if (!signal.aborted) commit();
        },
        clear: () => {
            if (!signal.aborted) clearValue();
        },
        getValue: () => state.value,
        destroy,
    };
}

/**
 * Find every `[data-lily-date-time-picker-root]` and wire it.
 *
 * @param {Parameters<typeof initDateTimePicker>[1]=} opts
 * @returns {Array<ReturnType<typeof initDateTimePicker>>}
 */
export function autoInit(opts = {}) {
    if (typeof document === "undefined") return [];
    const roots = Array.from(document.querySelectorAll("[data-lily-date-time-picker-root]"));
    return roots.map((root) => initDateTimePicker(root, opts));
}
