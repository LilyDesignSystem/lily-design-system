/**
 * `<lily-date-time-picker>` — Lily Design System Web Components helper.
 *
 * See `./spec/index.md` for the canonical contract. This file implements
 * the custom-element class but does NOT register it. The `index.ts`
 * barrel registers it on import.
 *
 * The control is a text field plus an icon button that opens a WAI-ARIA
 * APG **Date Picker Dialog**: a month grid with a full keyboard contract,
 * optional time selects, optional shortcuts, and a Confirm/Cancel footer.
 *
 * Ported from the canonical Svelte helper
 * `@lilydesignsystem/svelte-date-time-picker`. Svelte wins on
 * behaviour; this file supplies the custom-element idiom. Unlike the
 * three preference helpers (and like `share-picker`) this control does
 * not persist anything to `localStorage`: a date is data, not a
 * preference.
 *
 * Depends on `@lilydesignsystem/web-components-headless`'s
 * `<lily-icon-button>` for the trigger button, composed in `#render()`
 * rather than hand-rolled. Imported here (not only from `index.ts`) so
 * `lily-icon-button` is registered regardless of which module a
 * consumer (or this package's own tests) imports first. The dialog and
 * calendar grid stay self-built: this catalog's `Dialog` custom
 * element wraps a native `<dialog>` shown via the `open` property, not
 * `.showModal()` — by its own doc comment it deliberately provides no
 * focus trap ("left to the consumer"), so composing it would gain
 * nothing this component doesn't already implement, while changing the
 * documented root tag from `<div role="dialog">` to `<lily-dialog>`
 * wrapping a native `<dialog>`. The calendar grid is bespoke civil-date
 * arithmetic with no generic headless equivalent to compose.
 */

import "@lilydesignsystem/web-components-headless";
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
} from "./calendar-system.js";
import { isRtl, logicalKey } from "./direction.js";
import { afterFormReset } from "./after-form-reset.js";
import { pickerKeyAvailable } from "./date-time-keys.js";
import {
    addDays,
    addMonths,
    type DateTimeMode,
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
} from "./civil-date.js";

// -----------------------------------------------------------------------
// Types
// -----------------------------------------------------------------------

/** One quick-pick button in the dialog. */
export type DateTimeShortcut = {
    /** Stable identifier, passed back on the `shortcut` event. */
    id: string;
    /** Visible button text. Consumer-supplied, so it localises. */
    label: string;
    /** Days from today. Mutually exclusive with `months` and `date`. */
    days?: number;
    /** Calendar months from today. */
    months?: number;
    /** An absolute ISO date, for shortcuts that are not relative. */
    date?: string;
};

/**
 * Every user-facing string the dialog needs.
 *
 * Grouped into one object, property-only, rather than ten flat
 * attributes — see `spec/index.md` §4.3 for why this is not a JSON
 * attribute the way this catalog's other object-valued props are. The
 * four navigation labels and the two footer labels are required: they
 * name buttons that always render, and a button whose accessible name
 * was invented in English is precisely the defect this package exists to
 * avoid. The rest gate optional UI.
 */
export type DateTimePickerLabels = {
    /** Accessible name for the previous-year button. */
    previousYear: string;
    /** Accessible name for the previous-month button. */
    previousMonth: string;
    /** Accessible name for the previous-week button. */
    previousWeek: string;
    /** Accessible name for the previous-day button. */
    previousDay: string;
    /** Accessible name for the next-day button. */
    nextDay: string;
    /** Accessible name for the next-week button. */
    nextWeek: string;
    /** Accessible name for the next-month button. */
    nextMonth: string;
    /** Accessible name for the next-year button. */
    nextYear: string;
    /** Visible text of the commit button. */
    confirm: string;
    /** Visible text of the dismiss button. */
    cancel: string;
    /** Label for the hour select. Required when `mode` includes a time. */
    hour?: string;
    /** Label for the minute select. Required when `mode` includes a time. */
    minute?: string;
    /** Label for the AM/PM select, when `hour12` resolves true. */
    meridiem?: string;
    /** Column heading for week numbers. Required when `showWeekNumbers`. */
    week?: string;
    /** Accessible name of a week-number cell, e.g. "Week 12". Without it the bare number is the name. */
    weekNumber?: (week: number) => string;
    /**
     * Shown and announced in the dialog when a key or a step button reaches `min` or `max`: (which limit, that
     * date). Without it the stop is silent, though the step buttons still say they are unavailable.
     */
    rangeLimit?: (limit: "min" | "max", date: string) => string;
    /** Label of the month select. The select renders only when set; a date years away is then two choices, not many presses. */
    month?: string;
    /** Label of the year select. The select renders only when set. */
    year?: string;
    /** Visible text of the clear button. The button renders only when set. */
    clear?: string;
    /**
     * Label for the time-zone select. The select renders only when set,
     * for the same reason `clear` gates its button: a zone list is an
     * opt-in part of the form, and we will not name it in English.
     */
    timeZone?: string;
    /**
     * Message announced when typed text will not parse or is out of
     * range. When set, a `role="status"` live region renders after the
     * field and is wired to it via `aria-errormessage` — without it,
     * `aria-invalid` flips silently and a screen-reader user who has
     * already left the field never hears that their date was refused.
     */
    invalid?: string;
    /**
     * Keyboard help for the dialog, e.g. "Use the arrow keys to choose
     * a date". When set, it renders inside the dialog and becomes the
     * dialog's `aria-describedby`, so a screen reader speaks it once on
     * open — the APG date-picker dialog ships exactly this affordance.
     */
    instructions?: string;
};

/** Detail dispatched on the `datetimechange` CustomEvent. */
export type DateTimePickerChangeDetail = {
    /** The newly committed ISO value. */
    value: string;
};

/** Detail dispatched on the `shortcut` CustomEvent. */
export type DateTimePickerShortcutDetail = {
    /** The shortcut's stable `id`. */
    id: string;
    /** The ISO date the shortcut resolved to. */
    isoDate: string;
};

/** Detail dispatched on the `invalidinput` CustomEvent. */
export type DateTimePickerInvalidDetail = {
    /** The typed text that would not parse (or resolved out of range). */
    text: string;
};

/** Detail dispatched on the `timezonechange` CustomEvent. */
export type DateTimePickerTimeZoneChangeDetail = {
    /** The newly applied IANA zone, or `""` for none. */
    timeZone: string;
};

/** Mirrors the observed attributes / properties for typing convenience. */
export type DateTimePickerProps = {
    label: string;
    mode?: DateTimeMode;
    value?: string;
    locale?: string;
    min?: string;
    max?: string;
    today?: string;
    firstDayOfWeek?: number;
    minuteStep?: number;
    hour12?: boolean;
    showWeekNumbers?: boolean;
    confirmOnSelect?: boolean;
    name?: string;
    inputId?: string;
    describedBy?: string;
    placeholder?: string;
    disabled?: boolean;
    readonly?: boolean;
    required?: boolean;
    class?: string;
    /** Property-only: every other user-facing string. See spec §4.3. */
    labels?: DateTimePickerLabels;
    /** Property-only: quick-pick buttons. See spec §4.3. */
    shortcuts?: DateTimeShortcut[];
    /** Property-only: a function cannot be an attribute. */
    isDateDisabled?: (isoDate: string) => boolean;
    /** Property-only: a function cannot be an attribute. */
    formatValue?: (value: string) => string;
    /** Property-only: a function cannot be an attribute. */
    parseInput?: (text: string) => string | null;
    /** Property-only callback; paired with the `datetimechange` event. */
    onChange?: (value: string) => void;
    /** Property-only callback; paired with the `shortcut` event. */
    onShortcut?: (id: string, isoDate: string) => void;
    /** Property-only callback; paired with the `invalidinput` event. */
    onInvalidInput?: (text: string) => void;
    /**
     * Selected IANA time zone, or `""` for none. Rides `{name}-time-zone`
     * and `data-time-zone`. Metadata about WHERE the civil value applies,
     * not part of the value; never guessed from the runtime.
     */
    timeZone?: string;
    /** Property-only: zones offered by the select. */
    timeZones?: string[];
    /** Property-only: display text per zone id. */
    timeZoneLabels?: Record<string, string>;
    /** Property-only callback; paired with the `timezonechange` event. */
    onTimeZoneChange?: (timeZone: string) => void;
};

/** Does this locale write times on a 12-hour clock? */
function localeUsesHour12(locale?: string): boolean {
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
function dayPeriodName(locale: string | undefined, pm: boolean): string {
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

/** A header step button, and the limit that stops it. */
type StepButton = { button: HTMLButtonElement; limit: "min" | "max"; unit: "month" | "day" };

/** How far the year select goes either side of the year shown, where `min` or `max` does not say. */
const YEARS_EACH_WAY = 100;

/** The host's current calendar day, read through the local getters. */
function todayIso(): string {
    const now = new Date();
    return formatIsoDate({
        year: now.getFullYear(),
        month: now.getMonth() + 1,
        day: now.getDate(),
    });
}

let uid = 0;
/** Stable per-instance id prefix; SSR-safe (no Math.random / Date.now). */
export function nextDateTimePickerId(): string {
    uid += 1;
    return `date-time-picker-${uid}`;
}

/**
 * Default button glyph: U+1F4C5 CALENDAR, followed by U+FE0E VARIATION
 * SELECTOR-15 to request text (monochrome) presentation.
 *
 * Written as an escape, never as a bare character: a variation selector
 * has no visual form at all, so a bare one is invisible in an editor and
 * trivially lost to a careless edit. `bin/test` at the form-examples repo
 * root scans this catalog for bare glyph characters and fails the build
 * if it finds one — this constant, and the icon markup that uses it, are
 * both escapes.
 */
export const CALENDAR = "📅︎";

const DEFAULT_LABELS: DateTimePickerLabels = {
    previousYear: "",
    previousMonth: "",
    previousWeek: "",
    previousDay: "",
    nextDay: "",
    nextWeek: "",
    nextMonth: "",
    nextYear: "",
    confirm: "",
    cancel: "",
};

// -----------------------------------------------------------------------
// Custom element
// -----------------------------------------------------------------------

/** Custom-element class implementing `<lily-date-time-picker>`. */
export class DateTimePicker extends HTMLElement {
    static get observedAttributes(): string[] {
        return [
            "label",
            "mode",
            "value",
            "locale",
            "calendar",
            "min",
            "max",
            "today",
            "first-day-of-week",
            "minute-step",
            "hour12",
            "show-week-numbers",
            "confirm-on-select",
            "name",
            "input-id",
            "described-by",
            "placeholder",
            "disabled",
            "readonly",
            "required",
            "class",
            "time-zone",
        ];
    }

    // ---- Backing storage for property-only members ----
    #labels: DateTimePickerLabels = DEFAULT_LABELS;
    #shortcuts: DateTimeShortcut[] = [];
    #timeZones?: string[];
    #timeZoneLabels: Record<string, string> = {};
    #isDateDisabled?: (isoDate: string) => boolean;
    #formatValue?: (value: string) => string;
    #parseInput?: (text: string) => string | null;

    /** Fires after a value is committed. Mirrored by `datetimechange`. */
    onChange?: (value: string) => void;
    /** Fires when a shortcut is used. Mirrored by `shortcut`. */
    onShortcut?: (id: string, isoDate: string) => void;
    /** Fires when typed text will not parse. Mirrored by `invalidinput`. */
    onInvalidInput?: (text: string) => void;
    /** Fires after a time-zone change is applied. Mirrored by `timezonechange`. */
    onTimeZoneChange?: (timeZone: string) => void;

    // ---- Internal state, all private ----
    #open = false;
    #invalid = false;
    #typed: string | null = null;

    // Form reset (see #onFormReset): the value and zone when first connected,
    // and the form currently listened to.
    #initialValue = "";
    #initialZone = "";
    #renderController?: AbortController;
    #detachReset?: ReturnType<typeof afterFormReset>;
    #pendingDate = "";
    #pendingTime = "";
    /** The month shown, named by the ISO date of its first day in `calendar`. */
    #viewStart = "1970-01-01";
    #cursor = "";
    #deviceToday = "";
    /** The limit last reached, in the consumer's words; emptied by the next move that stays inside. */
    #limitMessage = "";
    #initialised = false;

    readonly #baseId = nextDateTimePickerId();

    // Tooltip: shown while the pointer is over the button or the tooltip
    // itself (hoverable, WCAG 1.4.13) or while the button has keyboard
    // focus; Escape dismisses it without moving focus; never shown while
    // the popup is open, since the popup then explains the control.
    #tooltipEl: HTMLDivElement | null = null;
    #hoverButton = false;
    #hoverTooltip = false;
    #focusButton = false;
    #tipDismissed = false;

    // Escape anywhere dismisses a visible tooltip (WCAG 1.4.13: dismissable
    // without moving pointer or focus), so a hover-only tooltip (focus
    // elsewhere) still closes. The document listener exists only while
    // the tooltip is visible; it neither prevents default nor stops
    // propagation, and never moves focus.
    #tipDocListening = false;
    readonly #onTipDocKeydown = (event: KeyboardEvent): void => {
        if (event.key === "Escape" && pickerKeyAvailable(event) && this.#tooltipVisible()) {
            this.#tipDismissed = true;
            this.#syncTooltip();
        }
    };
    #setTipDocListener(on: boolean): void {
        if (on === this.#tipDocListening || typeof document === "undefined") return;
        this.#tipDocListening = on;
        if (on) document.addEventListener("keydown", this.#onTipDocKeydown);
        else document.removeEventListener("keydown", this.#onTipDocKeydown);
    }

    #tooltipVisible(): boolean {
        return (
            !this.#open &&
            !this.#tipDismissed &&
            (this.#hoverButton || this.#hoverTooltip || this.#focusButton)
        );
    }

    /** Write the tooltip's text and `hidden` in place; idempotent. */
    #syncTooltip(): void {
        const el = this.#tooltipEl;
        if (!el) return;
        if (el.textContent !== this.label) el.textContent = this.label;
        const hide = !this.#tooltipVisible();
        this.#setTipDocListener(!hide);
        if (el.hasAttribute("hidden") !== hide) {
            if (hide) el.setAttribute("hidden", "");
            else el.removeAttribute("hidden");
        }
    }

    #resetTooltip(): void {
        this.#setTipDocListener(false);
        this.#hoverButton = false;
        this.#hoverTooltip = false;
        this.#focusButton = false;
        this.#tipDismissed = false;
    }

    /** id of the rendered `<div class="date-time-picker-tooltip">`. */
    get tooltipId(): string {
        return `${this.#baseId}-tooltip`;
    }

    // ---- Rendered-DOM references. Null until #render() has run. ----
    #rootEl: HTMLDivElement | null = null;
    #fieldEl: HTMLInputElement | null = null;
    #buttonEl: HTMLButtonElement | null = null;
    #dialogEl: HTMLDivElement | null = null;
    #hiddenEl: HTMLInputElement | null = null;
    #confirmEl: HTMLButtonElement | null = null;
    #statusEl: HTMLSpanElement | null = null;
    #periodEl: HTMLSpanElement | null = null;
    #tableEl: HTMLTableElement | null = null;
    #weekdayThs: HTMLTableCellElement[] = [];
    #weekHeadingTh: HTMLTableCellElement | null = null;
    #weekThs: HTMLTableCellElement[] = [];
    #dayCells: { td: HTMLTableCellElement; button: HTMLButtonElement }[] = [];
    #hourSelect: HTMLSelectElement | null = null;
    #minuteSelect: HTMLSelectElement | null = null;
    #meridiemSelect: HTMLSelectElement | null = null;
    #hiddenZoneEl: HTMLInputElement | null = null;
    #zoneSelect: HTMLSelectElement | null = null;
    #stepButtons: StepButton[] = [];
    #limitEl: HTMLParagraphElement | null = null;
    #monthSelect: HTMLSelectElement | null = null;
    #yearSelect: HTMLSelectElement | null = null;
    /** What the year options were last built from: two hundred years are not worked out on every key press. */
    #yearOptionsKey = "";

    /**
     * The element that opened the dialog, so close can return focus to
     * it.
     *
     * The APG rule is "focus returns to the element that invoked the
     * dialog" — which is the trigger button on a click, but the *text
     * field* when the user pressed Alt+ArrowDown. Always refocusing the
     * button strands a keyboard user one Tab stop past where they were.
     */
    #openerEl: HTMLElement | null = null;

    #onDocumentClick = (event: MouseEvent): void => {
        if (!this.#open) return;
        // The path as it was when the press happened: opening redraws the
        // trigger's icon, so a pressed icon is no longer inside the button by
        // the time the event gets here, and `contains` said it was outside.
        const path = event.composedPath();
        // Anything outside the dialog closes it — including the
        // component's own text field. The dialog says aria-modal="true",
        // and a modal that stays open while the user edits the field
        // behind it is telling assistive technology one thing and doing
        // another. The trigger button is exempt because its own handler
        // already toggles.
        if ([this.#dialogEl, this.#buttonEl].some((el) => el && path.includes(el))) return;
        this.#closeDialog(false);
    };

    // ---- Property accessors (attribute mirrors) ----

    get label(): string {
        return this.getAttribute("label") ?? "";
    }
    set label(v: string) {
        if (v) this.setAttribute("label", v);
        else this.removeAttribute("label");
    }

    get mode(): DateTimeMode {
        const v = this.getAttribute("mode");
        return v === "time" || v === "datetime" ? v : "date";
    }
    set mode(v: DateTimeMode) {
        this.setAttribute("mode", v);
    }

    get value(): string {
        return this.getAttribute("value") ?? "";
    }
    set value(v: string) {
        if (v) this.setAttribute("value", v);
        else this.removeAttribute("value");
    }

    /** CLDR calendar for the day grid, such as `persian`. Default `gregory`. The value stays ISO. */
    get calendar(): string {
        return this.getAttribute("calendar") || "gregory";
    }

    get locale(): string | undefined {
        return this.getAttribute("locale") ?? undefined;
    }
    set locale(v: string | undefined) {
        if (v) this.setAttribute("locale", v);
        else this.removeAttribute("locale");
    }

    get min(): string | undefined {
        return this.getAttribute("min") ?? undefined;
    }
    set min(v: string | undefined) {
        if (v) this.setAttribute("min", v);
        else this.removeAttribute("min");
    }

    get max(): string | undefined {
        return this.getAttribute("max") ?? undefined;
    }
    set max(v: string | undefined) {
        if (v) this.setAttribute("max", v);
        else this.removeAttribute("max");
    }

    get timeZone(): string {
        return this.getAttribute("time-zone") ?? "";
    }
    set timeZone(v: string) {
        if (v) this.setAttribute("time-zone", v);
        else this.removeAttribute("time-zone");
    }

    /**
     * Zones offered by the select. Property-only: an array cannot be an
     * attribute. Non-structural — the select's own options are rebuilt
     * in `#syncState()`, which never creates or destroys the select
     * itself.
     */
    get timeZones(): string[] | undefined {
        return this.#timeZones ? [...this.#timeZones] : undefined;
    }
    set timeZones(v: string[] | undefined) {
        this.#timeZones = Array.isArray(v) ? v.slice() : undefined;
        this.#syncState();
    }

    /** Display text per zone id. Property-only: an object cannot be an attribute. */
    get timeZoneLabels(): Record<string, string> {
        return { ...this.#timeZoneLabels };
    }
    set timeZoneLabels(v: Record<string, string> | undefined) {
        this.#timeZoneLabels = v ? { ...v } : {};
        this.#syncState();
    }

    /**
     * `Intl.supportedValuesOf` is guarded: an empty select beats a
     * throw at mount on an older embedded runtime that lacks it.
     */
    #zoneOptions(): string[] {
        if (this.#timeZones) return this.#timeZones;
        return typeof Intl.supportedValuesOf === "function"
            ? Intl.supportedValuesOf("timeZone")
            : [];
    }

    /**
     * Today's ISO date: the day marked as today, the month an empty picker opens on and the base of the shortcuts.
     * Defaults to the device's date; set the service's own when the two can differ (a clinic in another time zone).
     */
    get today(): string | undefined {
        return this.getAttribute("today") || undefined;
    }
    set today(v: string | undefined) {
        if (v === undefined) this.removeAttribute("today");
        else this.setAttribute("today", v);
    }

    get #today(): string {
        return this.today ?? this.#deviceToday;
    }

    /**
     * 0 or 7 = Sunday, 1 = Monday … 6 = Saturday, so ISO 8601 numbers work too; read back as 0 to 6. Absent falls back to the locale's own
     * convention (`firstDayOfWeekFor`), exactly as the Svelte original.
     */
    get firstDayOfWeek(): number {
        const v = this.getAttribute("first-day-of-week");
        if (v !== null && v !== "") {
            const n = Number(v);
            if (Number.isInteger(n) && n >= 0 && n <= 7) return n % 7;
        }
        return firstDayOfWeekFor(this.locale);
    }
    set firstDayOfWeek(v: number | undefined) {
        if (v === undefined) this.removeAttribute("first-day-of-week");
        else this.setAttribute("first-day-of-week", String(v));
    }

    get minuteStep(): number {
        const v = Number(this.getAttribute("minute-step"));
        return Number.isFinite(v) && v > 0 ? v : 1;
    }
    set minuteStep(v: number) {
        this.setAttribute("minute-step", String(v));
    }

    /**
     * 12-hour clock. Absent falls back to the locale's own convention.
     * Tri-state via the attribute value: absent → auto, `"true"` /
     * `"false"` → explicit.
     */
    get hour12(): boolean {
        const v = this.getAttribute("hour12");
        if (v === "true") return true;
        if (v === "false") return false;
        return localeUsesHour12(this.locale);
    }
    set hour12(v: boolean | undefined) {
        if (v === undefined) this.removeAttribute("hour12");
        else this.setAttribute("hour12", String(v));
    }

    /** Standard boolean-attribute convention: absent → false. */
    get showWeekNumbers(): boolean {
        const v = this.getAttribute("show-week-numbers");
        return v !== null && v !== "false";
    }
    set showWeekNumbers(v: boolean) {
        if (v) this.setAttribute("show-week-numbers", "");
        else this.removeAttribute("show-week-numbers");
    }

    /**
     * Commit and close as soon as a day is chosen. Absent defaults to
     * `mode === "date"`, matching the Svelte original.
     */
    get confirmOnSelect(): boolean {
        const v = this.getAttribute("confirm-on-select");
        if (v === "true") return true;
        if (v === "false") return false;
        return this.mode === "date";
    }
    set confirmOnSelect(v: boolean | undefined) {
        if (v === undefined) this.removeAttribute("confirm-on-select");
        else this.setAttribute("confirm-on-select", String(v));
    }

    get name(): string {
        return this.getAttribute("name") ?? "date-time";
    }
    set name(v: string) {
        if (v) this.setAttribute("name", v);
        else this.removeAttribute("name");
    }

    get inputId(): string {
        return this.getAttribute("input-id") || `${this.#baseId}-input`;
    }
    set inputId(v: string) {
        if (v) this.setAttribute("input-id", v);
        else this.removeAttribute("input-id");
    }

    get describedBy(): string | undefined {
        return this.getAttribute("described-by") ?? undefined;
    }
    set describedBy(v: string | undefined) {
        if (v) this.setAttribute("described-by", v);
        else this.removeAttribute("described-by");
    }

    get placeholder(): string | undefined {
        return this.getAttribute("placeholder") ?? undefined;
    }
    set placeholder(v: string | undefined) {
        if (v) this.setAttribute("placeholder", v);
        else this.removeAttribute("placeholder");
    }

    get disabled(): boolean {
        const v = this.getAttribute("disabled");
        return v !== null && v !== "false";
    }
    set disabled(v: boolean) {
        if (v) this.setAttribute("disabled", "");
        else this.removeAttribute("disabled");
    }

    get readonly(): boolean {
        const v = this.getAttribute("readonly");
        return v !== null && v !== "false";
    }
    set readonly(v: boolean) {
        if (v) this.setAttribute("readonly", "");
        else this.removeAttribute("readonly");
    }

    get required(): boolean {
        const v = this.getAttribute("required");
        return v !== null && v !== "false";
    }
    set required(v: boolean) {
        if (v) this.setAttribute("required", "");
        else this.removeAttribute("required");
    }

    // ---- Property-only members (functions / objects / arrays) ----

    /**
     * Every user-facing string beyond `label`.
     *
     * Property-only, like `share-picker`'s `targets`: this catalog
     * usually JSON-encodes object attributes, but `labels` groups
     * naturally with the function-valued members below (it is one
     * settings bundle handed to the control at setup time, not a value a
     * consumer expects to drive from server-rendered markup), and a
     * JSON round-trip risks silently dropping an optional key. See
     * `spec/index.md` §4.3.
     */
    get labels(): DateTimePickerLabels {
        return this.#labels;
    }
    set labels(v: DateTimePickerLabels) {
        this.#labels = v ?? DEFAULT_LABELS;
        this.#render();
    }

    /** Quick-pick buttons. Property-only: see `spec/index.md` §4.3. */
    get shortcuts(): DateTimeShortcut[] {
        return [...this.#shortcuts];
    }
    set shortcuts(v: DateTimeShortcut[]) {
        this.#shortcuts = Array.isArray(v) ? v.slice() : [];
        this.#render();
    }

    /** Veto individual dates. Property-only: a function cannot be an attribute. */
    get isDateDisabled(): ((isoDate: string) => boolean) | undefined {
        return this.#isDateDisabled;
    }
    set isDateDisabled(fn: ((isoDate: string) => boolean) | undefined) {
        this.#isDateDisabled = fn;
        this.#syncState();
    }

    /** Override field rendering. Property-only: a function cannot be an attribute. */
    get formatValue(): ((value: string) => string) | undefined {
        return this.#formatValue;
    }
    set formatValue(fn: ((value: string) => string) | undefined) {
        this.#formatValue = fn;
        this.#syncState();
    }

    /** Override typed-text parsing. Property-only: a function cannot be an attribute. */
    get parseInput(): ((text: string) => string | null) | undefined {
        return this.#parseInput;
    }
    set parseInput(fn: ((text: string) => string | null) | undefined) {
        this.#parseInput = fn;
        if (this.#typed !== null) this.#syncState();
    }

    // ---- Read-only getters ----

    /** Is the dialog open? */
    get open(): boolean {
        return this.#open;
    }

    /** id of the rendered dialog `<div role="dialog">`. */
    get dialogId(): string {
        return `${this.#baseId}-dialog`;
    }

    /** id of the rendered text `<input>`. */
    get fieldId(): string {
        return this.inputId;
    }

    get #periodId(): string {
        return `${this.#baseId}-period`;
    }
    get #monthId(): string {
        return `${this.#baseId}-month`;
    }
    get #yearId(): string {
        return `${this.#baseId}-year`;
    }
    get #hourId(): string {
        return `${this.#baseId}-hour`;
    }
    get #minuteId(): string {
        return `${this.#baseId}-minute`;
    }
    get #meridiemId(): string {
        return `${this.#baseId}-meridiem`;
    }
    get #statusId(): string {
        return `${this.#baseId}-status`;
    }
    get #instructionsId(): string {
        return `${this.#baseId}-instructions`;
    }
    get #timeZoneId(): string {
        return `${this.#baseId}-time-zone`;
    }

    // ---- Public, overridable rendering hook ----

    /**
     * Build the content of the trigger button. The default is the
     * calendar glyph wrapped in `aria-hidden="true"`, so the accessible
     * name comes from the button's `aria-label` alone.
     *
     * This is the HTML-helper equivalent of the Svelte `children`
     * snippet. Light DOM has no `<slot>`, so subclassing is the
     * customisation surface, matching `share-picker`'s
     * `renderButtonContent()`. Re-runs on every `#syncState()`, so a
     * subclass reading `this.open` / `this.value` stays current.
     */
    renderButtonContent(): Node {
        const icon = document.createElement("span");
        icon.className = "date-time-picker-icon";
        icon.setAttribute("aria-hidden", "true");
        icon.textContent = CALENDAR;
        return icon;
    }

    // ---- Lifecycle ----

    connectedCallback(): void {
        if (!this.#initialised) {
            this.#initialised = true;
            this.#initialValue = this.value;
            this.#initialZone = this.timeZone;
            this.#deviceToday = todayIso();
            const anchor =
                parseIsoDate(splitValue(this.value, this.mode).date) ?? parseIsoDate(this.#today);
            if (anchor) {
                this.#viewStart = calendarMonthStart(formatIsoDate(anchor), this.calendar);
                this.#cursor = formatIsoDate(anchor);
            }
        }
        this.#render();
        document.addEventListener("click", this.#onDocumentClick);
        const form = this.closest("form");
        if (form) this.#detachReset = afterFormReset(form, this.#onFormReset);
    }

    /**
     * Form reset. The visible field's value is set as a property, so a reset
     * blanked it while `value` — and the hidden input the form submits — kept
     * the date: the field showed nothing and the form still sent the old
     * value. Restore the initial value instead, one tick later (after the
     * browser has reset the DOM) and not when the reset was cancelled. Like a
     * native reset it fires no change callback or event.
     */
    #onFormReset = (): void => {
        this.#closeDialog(false);
        this.#typed = null;
        this.#invalid = false;
        this.value = this.#initialValue;
        this.timeZone = this.#initialZone;
        this.#syncState();
    };

    attributeChangedCallback(name: string, _old: string | null, _value: string | null): void {
        switch (name) {
            case "input-id":
                if (this.#fieldEl) this.#fieldEl.id = this.inputId;
                break;
            case "disabled":
            case "readonly":
                if (this.disabled || this.readonly) {
                    this.#typed = null;
                    this.#invalid = false;
                    const inside = this.#dialogEl?.contains(this.ownerDocument.activeElement);
                    this.#open = false;
                    this.#syncState();
                    if (inside && !this.disabled) this.#fieldEl?.focus();
                } else this.#syncState();
                break;
            // Structural: these change which elements exist (the grid,
            // the time selects, the week column) or invalidate every
            // cached label/name in the dialog, so the subtree rebuilds.
            // A rebuild closes the dialog first (see #render), which is
            // an acceptable cost for props a consumer sets at setup
            // time, not mid-interaction.
            case "mode":
            case "show-week-numbers":
            case "hour12":
            case "locale":
            case "first-day-of-week":
                this.#render();
                break;
            // Everything else is non-structural: attribute values change
            // on elements that already exist. #syncState() never creates
            // or destroys a node, so this never destroys focus inside an
            // open dialog.
            default:
                this.#syncState();
                break;
        }
    }

    disconnectedCallback(): void {
        this.#renderController?.abort();
        this.#detachReset?.();
        this.#detachReset = undefined;
        this.#resetTooltip();
        document.removeEventListener("click", this.#onDocumentClick);
    }

    // ---- Open / close (public) ----

    /** Open the dialog, seeding pending state from the committed value. */
    openDialog(): void {
        if (this.disabled || this.readonly) return;
        const active = document.activeElement;
        this.#openerEl =
            active instanceof HTMLElement && this.#rootEl?.contains(active)
                ? active
                : this.#buttonEl;
        this.#deviceToday = todayIso();
        this.#limitMessage = "";
        const committed = splitValue(this.value, this.mode);
        this.#pendingDate = committed.date || this.#nearestSelectable(this.#today);
        this.#pendingTime = committed.time || this.#defaultTime();
        this.#cursor = this.#pendingDate || this.#clampDay(this.#today);
        const anchor = parseIsoDate(this.#cursor);
        if (anchor) {
            this.#viewStart = calendarMonthStart(formatIsoDate(anchor), this.calendar);
        }
        this.#open = true;
        this.#syncState();
        queueMicrotask(() => this.#focusInitial());
    }

    /** Close the dialog. `value` is untouched unless `#commit()` ran first. */
    closeDialog(refocus = true): void {
        this.#closeDialog(refocus);
    }

    #closeDialog(refocus = true): void {
        if (!this.#open) return;
        this.#open = false;
        this.#syncState();
        if (refocus) {
            // Back to whichever element opened the dialog — the trigger
            // button after a click, the text field after Alt+ArrowDown.
            // Guard the method, not only the element (jsdom precedent).
            const target = this.#openerEl ?? this.#buttonEl;
            queueMicrotask(() => target?.focus?.());
        }
    }

    // ---- Selectability ----

    #dayDisabled(isoDate: string): boolean {
        if (!withinRange(isoDate, this.min, this.max)) return true;
        return this.#isDateDisabled?.(isoDate) === true;
    }

    /** `isoDate`, or the limit it is past. */
    #clampDay(isoDate: string): string {
        const { min, max } = this;
        const limit = min && isoDate < min ? min : max && isoDate > max ? max : isoDate;
        return parseIsoDate(limit) ? limit : isoDate;
    }

    /**
     * The selectable day nearest to `isoDate`, or `""` when there is none within a year of it. No day is offered then:
     * Confirm must never commit one the calendar refuses (tasks.md P98-T3).
     */
    #nearestSelectable(isoDate: string): string {
        const from = this.#clampDay(isoDate);
        // Bounded: an unbounded search would hang on a predicate that disables everything.
        for (let delta = 0; delta <= 366; delta++) {
            const after = addDays(from, delta);
            if (!this.#dayDisabled(after)) return after;
            const before = addDays(from, -delta);
            if (!this.#dayDisabled(before)) return before;
        }
        return "";
    }

    #usesDate(): boolean {
        return this.mode !== "time";
    }
    #usesTime(): boolean {
        return this.mode !== "date";
    }

    /** Where an unset time starts: now, snapped down to the step. */
    #defaultTime(): string {
        if (!this.#usesTime()) return "";
        const now = new Date();
        const step = Math.max(1, this.minuteStep);
        return formatIsoTime({
            hour: now.getHours(),
            minute: Math.floor(now.getMinutes() / step) * step,
        });
    }

    /** Focus the grid cursor, or the first control when there is no grid. */
    #focusInitial(): void {
        if (!this.#open) return;
        if (this.#usesDate()) {
            this.#focusCursor();
            return;
        }
        this.#focusables()[0]?.focus();
    }

    // ---- Commit / clear / typed-text resolution ----

    #commitValue(next: string): void {
        if (next === this.value) return;
        this.value = next;
        this.onChange?.(next);
        this.dispatchEvent(
            new CustomEvent<DateTimePickerChangeDetail>("datetimechange", {
                detail: { value: next },
                bubbles: true,
                composed: true,
            }),
        );
    }

    #commitTimeZone(next: string): void {
        if (this.disabled || this.readonly) {
            if (this.#zoneSelect) this.#zoneSelect.value = this.timeZone;
            return;
        }
        if (next === this.timeZone) return;
        this.timeZone = next;
        this.onTimeZoneChange?.(next);
        this.dispatchEvent(
            new CustomEvent<DateTimePickerTimeZoneChangeDetail>("timezonechange", {
                detail: { timeZone: next },
                bubbles: true,
                composed: true,
            }),
        );
        this.#syncState();
    }

    /**
     * The value a pending day and time make, or `""` when Confirm must not commit them. An incomplete datetime is not
     * committed: half a timestamp is not a smaller truth, it is a different one. Nor is a day that the limits or
     * `isDateDisabled` refuse now, which may be since it was chosen (tasks.md P98-T3). The value already committed stays.
     */
    #confirmable(date: string, time: string): string {
        const next = joinValue(date, time, this.mode);
        if (next && next !== this.value && this.#usesDate() && this.#dayDisabled(date)) return "";
        return next;
    }

    /** Commit the pending selection to `value` and notify. */
    #commit(): void {
        if (this.disabled || this.readonly) return;
        const next = this.#confirmable(this.#pendingDate, this.#pendingTime);
        if (!next) return;
        this.#typed = null;
        this.#invalid = false;
        this.#commitValue(next);
        this.#closeDialog();
    }

    #clear(): void {
        if (this.disabled || this.readonly) return;
        this.#typed = null;
        this.#invalid = false;
        this.#commitValue("");
        this.#closeDialog();
    }

    // ---- Grid navigation ----

    /**
     * Move the cursor, paging the view when the target is off-screen.
     *
     * Vetoed days are still reachable — the cursor lands on them, the
     * button is `aria-disabled` rather than `disabled` so it takes real
     * focus, and arrowing across a blocked range works. A move past
     * `min` or `max` lands on the limit and says so. Refusing it instead
     * stranded the keyboard once the cursor was outside the window,
     * because every move was refused.
     */
    #moveCursor(requested: string): void {
        this.#placeCursor(this.#landOn(requested), true);
    }

    /** Put the cursor on `isoDate` and show its month. */
    #placeCursor(isoDate: string, focus: boolean): void {
        this.#cursor = isoDate;
        if (parseIsoDate(isoDate)) this.#viewStart = calendarMonthStart(isoDate, this.calendar);
        this.#syncState();
        if (focus) queueMicrotask(() => this.#focusCursor());
    }

    #setLimitMessage(limit: "min" | "max"): void {
        const date = limit === "min" ? this.min : this.max;
        this.#limitMessage = (date && this.#labels.rangeLimit?.(limit, date)) || "";
    }

    /** `isoDate`, or the limit it is past, announcing that limit. */
    #landOn(isoDate: string): string {
        const { min, max } = this;
        this.#limitMessage = "";
        if (min && isoDate < min) {
            this.#setLimitMessage("min");
            return min;
        }
        if (max && isoDate > max) {
            this.#setLimitMessage("max");
            return max;
        }
        return isoDate;
    }

    /** Whether the step buttons of `unit` can go no further that way. */
    #atLimit(limit: "min" | "max", unit: "month" | "day"): boolean {
        const { min, max } = this;
        if (limit === "min") {
            const from = unit === "month" ? this.#viewStart : this.#cursor;
            return !!min && !!from && from <= min;
        }
        if (!max) return false;
        return unit === "month"
            ? calendarAddMonths(this.#viewStart, 1, this.calendar) > max
            : !!this.#cursor && this.#cursor >= max;
    }

    #focusCursor(): void {
        if (!this.#open) return;
        if (!this.#dialogEl || !this.#cursor) return;
        // An attribute selector, not `#id`: the id is not on this
        // element, and a value we generated as `YYYY-MM-DD` needs no
        // escaping.
        const el = this.#dialogEl.querySelector<HTMLElement>(`[data-date="${this.#cursor}"]`);
        // Guard the methods, not only the element: jsdom implements no
        // `scrollIntoView`, and an unguarded call throws from inside a
        // keydown handler.
        el?.focus?.();
        el?.scrollIntoView?.({ block: "nearest" });
    }

    #selectDay(isoDate: string): void {
        if (this.disabled || this.readonly) return;
        if (this.#dayDisabled(isoDate)) return;
        this.#pendingDate = isoDate;
        this.#cursor = isoDate;
        if (this.confirmOnSelect) this.#commit();
        else this.#syncState();
    }

    #shiftMonth(delta: number): void {
        // Refocus the cursor only when focus is already in the grid:
        // grid paging (PageUp/PageDown, or a browser that focused
        // nothing on click) must carry focus, or it dies with the
        // unrendered cell — but a header button must keep focus, or its
        // user is yanked into the grid after one activation and cannot
        // page twice.
        const hadGridFocus = this.#tableEl?.contains(document.activeElement) === true;
        // A button whose limit is already on screen stops there. A page key in the grid goes on to the limit itself.
        const limit = delta < 0 ? "min" : "max";
        if (!hadGridFocus && this.#atLimit(limit, "month")) {
            this.#setLimitMessage(limit);
            this.#syncState();
            return;
        }
        this.#showMonth(calendarAddMonths(this.#viewStart, delta, this.calendar), hadGridFocus);
    }

    /**
     * Show the month starting on `start`, carrying the cursor into it rather than leaving the roving tabindex on a cell
     * that is no longer rendered, and never past `min` or `max`.
     */
    #showMonth(start: string, focus = false): void {
        const dayOfMonth = parseIsoDate(this.#cursor)
            ? Math.min(
                  calendarDay(this.#cursor, this.calendar),
                  calendarMonthLength(start, this.calendar),
              )
            : 1;
        this.#placeCursor(this.#landOn(addDays(start, dayOfMonth - 1)), focus);
    }

    // ---- The month and year selects, in the picker's own calendar, limited by `min` and `max` ----

    #calendarText(isoDate: string, options: Intl.DateTimeFormatOptions): string {
        return new Intl.DateTimeFormat(calendarLocale(this.locale, this.calendar), {
            ...options,
            timeZone: "UTC",
        }).format(new Date(`${isoDate}T00:00:00Z`));
    }

    #monthName(start: string): string {
        return this.#calendarText(start, { month: "long" });
    }

    #yearStarts(yearStart: string): string[] {
        const { min, max, calendar } = this;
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

    /** The same month in another year: by name, because a leap year moves the numbers; by place when it has no such month. */
    #chooseYear(start: string): void {
        const months = calendarYearMonths(start, this.calendar);
        const shown = calendarYearStart(this.#viewStart, this.calendar);
        const place = calendarYearMonths(shown, this.calendar).indexOf(this.#viewStart);
        const name = this.#monthName(this.#viewStart);
        this.#showMonth(
            months.find((month) => this.#monthName(month) === name) ??
                months[Math.min(place, months.length - 1)],
        );
    }

    /** Fill the month and year selects. Nothing is worked out until the dialog is open. */
    #syncMonthYear(): void {
        if (!this.#open || (!this.#monthSelect && !this.#yearSelect)) return;
        const { min, max, calendar } = this;
        const yearStart = calendarYearStart(this.#viewStart, calendar);
        const option = (value: string, text: string): HTMLOptionElement => {
            const el = document.createElement("option");
            el.value = value;
            el.textContent = text;
            return el;
        };
        if (this.#monthSelect) {
            this.#monthSelect.replaceChildren(
                ...calendarYearMonths(yearStart, calendar).map((start) => {
                    const el = option(start, this.#monthName(start));
                    el.disabled =
                        (!!max && start > max) ||
                        (!!min && calendarAddMonths(start, 1, calendar) <= min);
                    return el;
                }),
            );
            this.#monthSelect.value = this.#viewStart;
        }
        if (this.#yearSelect) {
            const key = [yearStart, min, max, calendar, this.locale].join("|");
            if (key !== this.#yearOptionsKey) {
                this.#yearOptionsKey = key;
                this.#yearSelect.replaceChildren(
                    ...this.#yearStarts(yearStart).map((start) =>
                        option(start, this.#calendarText(start, { year: "numeric" })),
                    ),
                );
            }
            this.#yearSelect.value = yearStart;
        }
    }

    #shiftYear(delta: number): void {
        this.#shiftMonth(delta * 12);
    }

    /**
     * Week/day steps are the fine end of the header: unlike month/year,
     * which move the GRID and merely carry the cursor, these move the
     * pending day itself by ±7 / ±1 civil days and page the grid only
     * when the new day leaves the shown month. A step past `min` or
     * `max` lands on the limit, as an arrow key does; a step onto a vetoed day moves the
     * cursor — vetoed days are reachable, as with the arrow keys — but
     * leaves the pending selection where it was. No commit even under
     * `confirmOnSelect`.
     */
    #shiftDays(delta: number): void {
        const from = parseIsoDate(this.#cursor) ? this.#cursor : this.#pendingDate;
        if (!from) return;
        const limit = delta < 0 ? "min" : "max";
        if (this.#atLimit(limit, "day")) {
            this.#setLimitMessage(limit);
            this.#syncState();
            return;
        }
        const next = this.#landOn(addDays(from, delta));
        const hadGridFocus = this.#tableEl?.contains(document.activeElement) === true;
        if (!this.#dayDisabled(next)) this.#pendingDate = next;
        this.#placeCursor(next, hadGridFocus);
    }

    #onGridKeydown = (event: KeyboardEvent): void => {
        if (!pickerKeyAvailable(event)) return;
        // ArrowLeft and ArrowRight are visual: in a right-to-left layout the next day is on the left.
        switch (logicalKey(event.key, isRtl(this.#tableEl))) {
            case "ArrowLeft":
                event.preventDefault();
                this.#moveCursor(addDays(this.#cursor, -1));
                break;
            case "ArrowRight":
                event.preventDefault();
                this.#moveCursor(addDays(this.#cursor, 1));
                break;
            case "ArrowUp":
                event.preventDefault();
                this.#moveCursor(addDays(this.#cursor, -7));
                break;
            case "ArrowDown":
                event.preventDefault();
                this.#moveCursor(addDays(this.#cursor, 7));
                break;
            case "Home": {
                event.preventDefault();
                const offset = (weekdayOf(this.#cursor) - this.firstDayOfWeek + 7) % 7;
                this.#moveCursor(addDays(this.#cursor, -offset));
                break;
            }
            case "End": {
                event.preventDefault();
                const offset = (weekdayOf(this.#cursor) - this.firstDayOfWeek + 7) % 7;
                this.#moveCursor(addDays(this.#cursor, 6 - offset));
                break;
            }
            case "PageUp":
                event.preventDefault();
                if (event.shiftKey) this.#shiftYear(-1);
                else this.#shiftMonth(-1);
                break;
            case "PageDown":
                event.preventDefault();
                if (event.shiftKey) this.#shiftYear(1);
                else this.#shiftMonth(1);
                break;
            case "Enter":
            case " ":
                event.preventDefault();
                this.#selectDay(this.#cursor);
                break;
        }
    };

    // ---- Dialog keys and the focus trap ----

    /** Everything tabbable inside the dialog, in DOM order. */
    #focusables(): HTMLElement[] {
        if (!this.#dialogEl) return [];
        return Array.from(
            this.#dialogEl.querySelectorAll<HTMLElement>(
                'button:not([disabled]):not([tabindex="-1"]), select:not([disabled])',
            ),
        );
    }

    #onDialogKeydown = (event: KeyboardEvent): void => {
        if (!pickerKeyAvailable(event)) return;
        if (event.key === "Escape") {
            event.preventDefault();
            // Escape discards: `value` is untouched.
            this.#closeDialog();
            return;
        }
        if (event.key !== "Tab") return;

        // The trap. `aria-modal="true"` is a promise the browser does
        // not keep for us: an untrapped aria-modal dialog tells a screen
        // reader the rest of the page is inert while Tab quietly walks
        // into it.
        //
        // Every Tab is moved here, not only those at the two ends: Safari's
        // Tab skips buttons, so it passed the last button without stopping
        // there and left the dialog.
        const all = this.#focusables();
        if (all.length === 0) return;
        event.preventDefault();
        const step = event.shiftKey ? -1 : 1;
        let index = all.indexOf(document.activeElement as HTMLElement);
        if (index < 0 && event.shiftKey) index = 0;
        for (let i = 0; i < all.length; i++) {
            index = (index + step + all.length) % all.length;
            all[index].focus();
            // A control the app hides with CSS takes no focus: go on to the next.
            if (document.activeElement === all[index]) return;
        }
    };

    // ---- Text field ----

    /** Default text parsing, per mode. */
    #parseTypedForMode(text: string): string | null {
        if (this.mode === "time") return parseTimeInput(text, this.locale);
        if (this.mode === "date") return parseDateInput(text, this.locale);
        // datetime: both halves, split by parseDateTimeInput (tasks.md P72-T7).
        return parseDateTimeInput(text, this.locale);
    }

    /** Typed text as an ISO value: `""` when blank, `null` when it is not a date and time this picker takes. */
    #readTyped(text: string): string | null {
        if (!text.trim()) return "";
        const parsed = this.#parseInput ? this.#parseInput(text) : this.#parseTypedForMode(text);
        if (!parsed) return null;
        // Parseable but out of bounds has the same outcome as unparseable: the text stays put and the field is marked
        // invalid, rather than being silently snapped to some nearby legal date the user never typed.
        const { date } = splitValue(parsed, this.mode);
        return this.#usesDate() && date && this.#dayDisabled(date) ? null : parsed;
    }

    /** Resolve typed text on blur or Enter. */
    #resolveTyped(): void {
        if (this.disabled || this.readonly) return;
        if (this.#typed === null) return;
        const text = this.#typed;
        const next = this.#readTyped(text);
        if (next === null) {
            this.#invalid = true;
            this.#syncState();
            this.onInvalidInput?.(text);
            this.dispatchEvent(
                new CustomEvent<DateTimePickerInvalidDetail>("invalidinput", {
                    detail: { text },
                    bubbles: true,
                    composed: true,
                }),
            );
            return;
        }
        this.#typed = null;
        this.#invalid = false;
        this.#commitValue(next);
        this.#syncState();
    }

    /**
     * What the form submits: the committed value, or the text being typed as it reads now. `null` when that text is refused:
     * nothing is submitted then, so a form that skips native validation cannot send the last committed date behind it
     * (tasks.md P98-T2).
     */
    get #submitted(): string | null {
        return this.#typed === null ? this.value : this.#readTyped(this.#typed);
    }

    /** Writes what the form submits, and the field's native validity, after an edit or a change of state. */
    #syncSubmitted(submitted = this.#submitted): void {
        // A refused edit fails native constraint validation, so the form will not submit without it (tasks.md P72-T1). The
        // message is labels.invalid, else the refused text.
        this.#fieldEl?.setCustomValidity(
            submitted === null ? this.#labels.invalid || this.#typed || "" : "",
        );
        // A disabled picker submits nothing: neither its date nor its time zone (tasks.md P72-T3). Read-only still does.
        const disabled = this.disabled || submitted === null;
        if (this.#hiddenEl) {
            this.#hiddenEl.name = this.name;
            this.#hiddenEl.value = submitted ?? this.value;
            this.#hiddenEl.disabled = disabled;
        }
        if (this.#hiddenZoneEl) {
            this.#hiddenZoneEl.name = `${this.name}-time-zone`;
            this.#hiddenZoneEl.value = this.timeZone;
            this.#hiddenZoneEl.disabled = disabled;
        }
    }

    #onFieldInput = (event: Event): void => {
        if (this.disabled || this.readonly) return;
        // Structural changes replace the input while the form listener stays attached.
        this.#detachReset?.takeReset();
        this.#typed = (event.currentTarget as HTMLInputElement).value;
        if (this.#invalid) {
            this.#invalid = false;
            this.#syncState();
        } else this.#syncSubmitted();
    };

    #onFieldBlur = (): void => {
        this.#resolveTyped();
    };

    #onFieldKeydown = (event: KeyboardEvent): void => {
        // While an input method composes, its keys are its own: Enter confirms the characters, Escape drops them (P98-T12).
        if (!pickerKeyAvailable(event, true)) return;
        if (event.key === "Enter") {
            event.preventDefault();
            this.#resolveTyped();
        } else if (event.key === "ArrowDown" && event.altKey) {
            // The platform convention for "open the picker" from a
            // field, matching <input type="date"> in every major
            // browser.
            event.preventDefault();
            this.openDialog();
        } else if (event.key === "Escape" && this.#typed !== null) {
            // Discard the pending edit and show the committed value
            // again — the same contract Escape has inside the dialog.
            // Stops propagating so a surrounding dialog does not also
            // close on what was, to the user, a text-editing keystroke.
            // When no edit is pending the key is left alone.
            event.preventDefault();
            event.stopPropagation();
            this.#typed = null;
            this.#invalid = false;
            this.#syncState();
        }
    };

    // ---- Time selects ----

    #hourOptions(): { value: number; label: string }[] {
        const clock12 = this.hour12;
        const pendingHour = parseIsoTime(this.#pendingTime)?.hour ?? 0;
        const out: { value: number; label: string }[] = [];
        for (let h = 0; h < 24; h++) {
            if (clock12 && h < 12 !== pendingHour < 12) continue;
            out.push({ value: h, label: clock12 ? String(((h + 11) % 12) + 1) : pad(h) });
        }
        return out;
    }

    #minuteOptions(): number[] {
        const out: number[] = [];
        for (let m = 0; m < 60; m += Math.max(1, this.minuteStep)) out.push(m);
        return out;
    }

    #setHour(hour: number): void {
        const minute = parseIsoTime(this.#pendingTime)?.minute ?? 0;
        this.#pendingTime = formatIsoTime({ hour, minute });
        this.#syncState();
    }

    #setMinute(minute: number): void {
        const hour = parseIsoTime(this.#pendingTime)?.hour ?? 0;
        this.#pendingTime = formatIsoTime({ hour, minute });
        this.#syncState();
    }

    /** Cross between AM and PM without changing the minute of the hour. */
    #setMeridiem(pm: boolean): void {
        const hour = parseIsoTime(this.#pendingTime)?.hour ?? 0;
        this.#setHour((hour % 12) + (pm ? 12 : 0));
    }

    // ---- Shortcuts ----

    #applyShortcut(shortcut: DateTimeShortcut): void {
        if (this.disabled || this.readonly) return;
        const base = this.today ?? todayIso();
        let target = shortcut.date ?? base;
        if (shortcut.days !== undefined) target = addDays(base, shortcut.days);
        else if (shortcut.months !== undefined) target = addMonths(base, shortcut.months);
        // A shortcut to a blocked date does nothing rather than landing
        // somewhere near it.
        if (this.#dayDisabled(target)) return;

        this.#pendingDate = target;
        this.#cursor = target;
        const parsed = parseIsoDate(target);
        if (parsed) {
            this.#viewStart = calendarMonthStart(formatIsoDate(parsed), this.calendar);
        }
        this.onShortcut?.(shortcut.id, target);
        this.dispatchEvent(
            new CustomEvent<DateTimePickerShortcutDetail>("shortcut", {
                detail: { id: shortcut.id, isoDate: target },
                bubbles: true,
                composed: true,
            }),
        );
        if (this.confirmOnSelect) this.#commit();
        else {
            this.#syncState();
            queueMicrotask(() => this.#focusCursor());
        }
    }

    // ---- Formatting ----

    #formatTimeForDisplay(isoTime: string): string {
        const parsed = parseIsoTime(isoTime);
        if (!parsed) return isoTime;
        try {
            return new Intl.DateTimeFormat(gregorian(this.locale), {
                hour: "2-digit",
                minute: "2-digit",
                hour12: this.hour12,
                timeZone: "UTC",
            }).format(new Date(Date.UTC(2021, 0, 1, parsed.hour, parsed.minute)));
        } catch {
            return isoTime;
        }
    }

    /** Render an ISO value the way this locale writes it. */
    #defaultFormat(isoValue: string): string {
        if (!isoValue) return "";
        const { date, time } = splitValue(isoValue, this.mode);
        const chunks: string[] = [];
        const parsed = date ? parseIsoDate(date) : null;
        if (parsed) {
            try {
                chunks.push(
                    new Intl.DateTimeFormat(gregorian(this.locale), {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                        timeZone: "UTC",
                    }).format(
                        new Date(
                            new Date(0).setUTCFullYear(parsed.year, parsed.month - 1, parsed.day),
                        ),
                    ),
                );
            } catch {
                chunks.push(date);
            }
        }
        if (time) chunks.push(this.#formatTimeForDisplay(time));
        return chunks.join(" ");
    }

    /** The text shown in the field. A pending edit wins until resolved. */
    #displayValue(): string {
        if (this.#typed !== null) return this.#typed;
        const fmt = this.#formatValue ?? ((v: string) => this.#defaultFormat(v));
        return fmt(this.value);
    }

    /** Accessible name for one day cell, e.g. "Sunday 1 March 2026". */
    #dayLabel(isoDate: string): string {
        const parsed = parseIsoDate(isoDate);
        if (!parsed) return isoDate;
        try {
            return new Intl.DateTimeFormat(calendarLocale(this.locale, this.calendar), {
                weekday: "long",
                day: "numeric",
                month: "long",
                year: "numeric",
                timeZone: "UTC",
            }).format(
                new Date(new Date(0).setUTCFullYear(parsed.year, parsed.month - 1, parsed.day)),
            );
        } catch {
            return isoDate;
        }
    }

    /** The "March 2026" heading. */
    #periodText(): string {
        try {
            return new Intl.DateTimeFormat(calendarLocale(this.locale, this.calendar), {
                month: "long",
                year: "numeric",
                timeZone: "UTC",
            }).format(new Date(`${this.#viewStart}T00:00:00Z`));
        } catch {
            return this.#viewStart.slice(0, 7);
        }
    }

    /** Column headings, in this locale, starting on `firstDayOfWeek`. */
    #weekdays(): { short: string; long: string }[] {
        const weekStart = this.firstDayOfWeek;
        const out: { short: string; long: string }[] = [];
        for (let i = 0; i < 7; i++) {
            // 2021-08-01 was a Sunday, so this walks the week from
            // whichever day the locale starts on.
            const d = new Date(Date.UTC(2021, 7, 1 + ((weekStart + i) % 7)));
            try {
                out.push({
                    short: new Intl.DateTimeFormat(gregorian(this.locale), {
                        weekday: "short",
                        timeZone: "UTC",
                    }).format(d),
                    long: new Intl.DateTimeFormat(gregorian(this.locale), {
                        weekday: "long",
                        timeZone: "UTC",
                    }).format(d),
                });
            } catch {
                out.push({ short: "", long: "" });
            }
        }
        return out;
    }

    #glyphSpan(char: string): HTMLSpanElement {
        const span = document.createElement("span");
        span.setAttribute("aria-hidden", "true");
        span.textContent = char;
        return span;
    }

    // ---- Rendering ----

    /**
     * Update every state-carrying attribute / text node without
     * rebuilding the DOM: `aria-expanded`, dialog `hidden`, the field's
     * display value and `aria-invalid`, the hidden input, the period
     * heading, the weekday headings, every day cell's date / label /
     * state, the week-number column, and the time selects.
     *
     * Everything here is an in-place write on nodes created by
     * `#render()`, so a state change never destroys focus inside an open
     * dialog or the text field mid-edit. Load-bearing — do not collapse
     * this into `#render()`.
     */
    #syncState(): void {
        if (!this.#rootEl) return;
        this.#syncTooltip();

        if (this.timeZone) this.#rootEl.setAttribute("data-time-zone", this.timeZone);
        else this.#rootEl.removeAttribute("data-time-zone");

        // Changing a limit or parser can make a previously refused edit valid.
        const submitted = this.#submitted;
        if (submitted !== null) this.#invalid = false;

        if (this.#buttonEl) {
            this.#buttonEl.setAttribute("aria-expanded", String(this.#open));
            this.#buttonEl.setAttribute("aria-label", this.label);
            this.#buttonEl.disabled = this.disabled || this.readonly;
            // Rebuild the trigger content so an overridden
            // renderButtonContent() that reads `this.open` / `this.value`
            // stays current.
            this.#buttonEl.replaceChildren(this.renderButtonContent());
        }

        if (this.#dialogEl) {
            this.#dialogEl.hidden = !this.#open;
            this.#dialogEl.setAttribute("aria-label", this.label);
        }

        if (this.#fieldEl) {
            const display = this.#displayValue();
            // Guarded: while the user is mid-edit, `display` already
            // equals the field's own current value (both derive from
            // `#typed`), so this never disturbs the caret.
            if (this.#fieldEl.value !== display) this.#fieldEl.value = display;
            if (this.#invalid) this.#fieldEl.setAttribute("aria-invalid", "true");
            else this.#fieldEl.removeAttribute("aria-invalid");
            this.#fieldEl.disabled = this.disabled;
            this.#fieldEl.readOnly = this.readonly;
            this.#fieldEl.required = this.required;
            this.#fieldEl.placeholder = this.placeholder ?? "";
            // aria-describedby: the consumer's hint, plus — while
            // invalid, with labels.invalid supplied — the status region,
            // for the assistive technologies that read aria-describedby
            // but not the newer aria-errormessage.
            const announceInvalid = this.#invalid && Boolean(this.#labels.invalid);
            const describedBy = [this.describedBy, announceInvalid ? this.#statusId : undefined]
                .filter(Boolean)
                .join(" ");
            if (describedBy) this.#fieldEl.setAttribute("aria-describedby", describedBy);
            else this.#fieldEl.removeAttribute("aria-describedby");
            if (announceInvalid) {
                this.#fieldEl.setAttribute("aria-errormessage", this.#statusId);
            } else {
                this.#fieldEl.removeAttribute("aria-errormessage");
            }
        }

        if (this.#statusEl) {
            // Empty while valid: the region must exist before it has
            // content, because a live region born with its message is
            // routinely not announced at all.
            this.#statusEl.textContent = this.#invalid ? (this.#labels.invalid ?? "") : "";
        }

        this.#syncSubmitted(submitted);

        // aria-disabled, not `disabled`, so the button keeps focus when the limits or the veto change under it.
        if (this.#open && !this.#confirmable(this.#pendingDate, this.#pendingTime))
            this.#confirmEl?.setAttribute("aria-disabled", "true");
        else this.#confirmEl?.removeAttribute("aria-disabled");

        if (this.#zoneSelect) {
            const emptyOpt = document.createElement("option");
            emptyOpt.value = "";
            const zoneLabels = this.#timeZoneLabels;
            const options = this.#zoneOptions().map((zone) => {
                const opt = document.createElement("option");
                opt.value = zone;
                opt.textContent = zoneLabels[zone] ?? zone;
                return opt;
            });
            this.#zoneSelect.replaceChildren(emptyOpt, ...options);
            this.#zoneSelect.value = this.timeZone;
        }

        if (this.#usesDate()) {
            if (this.#periodEl) this.#periodEl.textContent = this.#periodText();

            const weekdays = this.#weekdays();
            this.#weekdayThs.forEach((th, i) => {
                th.setAttribute("abbr", weekdays[i]?.long ?? "");
                th.textContent = weekdays[i]?.short ?? "";
            });

            if (this.#weekHeadingTh) {
                const text = this.#labels.week ?? "";
                this.#weekHeadingTh.setAttribute("abbr", text);
                this.#weekHeadingTh.textContent = text;
            }

            const weeks = calendarMonthMatrix(this.#viewStart, this.firstDayOfWeek, this.calendar);
            const flat = weeks.flat();
            this.#dayCells.forEach(({ td, button }, i) => {
                const isoDate = flat[i];
                const parsed = parseIsoDate(isoDate);
                const isToday = isoDate === this.#today;
                const isSelected = isoDate === this.#pendingDate;
                const isOutside =
                    isoDate < this.#viewStart ||
                    isoDate >= calendarAddMonths(this.#viewStart, 1, this.calendar);
                const isDisabled = this.#dayDisabled(isoDate);

                button.dataset.date = isoDate;
                if (isOutside) button.setAttribute("data-outside", "");
                else button.removeAttribute("data-outside");
                if (isToday) button.setAttribute("data-today", "");
                else button.removeAttribute("data-today");
                if (isSelected) button.setAttribute("data-selected", "");
                else button.removeAttribute("data-selected");
                button.tabIndex = isoDate === this.#cursor ? 0 : -1;
                button.setAttribute("aria-label", this.#dayLabel(isoDate));
                if (isToday) button.setAttribute("aria-current", "date");
                else button.removeAttribute("aria-current");
                // aria-disabled, not `disabled`: a vetoed day must stay
                // focusable so the roving cursor can land on it and a
                // screen reader can announce it as unavailable. A
                // `disabled` button refuses focus, and arrowing across
                // a blocked week goes silent while the visible focus
                // stays behind — and the "exactly one tabbable day"
                // invariant breaks. Activation is refused in
                // #selectDay instead.
                if (isDisabled) {
                    button.setAttribute("aria-disabled", "true");
                    button.setAttribute("data-disabled", "");
                } else {
                    button.removeAttribute("aria-disabled");
                    button.removeAttribute("data-disabled");
                }
                button.textContent = parsed ? String(calendarDay(isoDate, this.calendar)) : "";

                td.setAttribute("aria-selected", String(isSelected));
            });

            this.#weekThs.forEach((th, row) => {
                // The row's Thursday decides: a row that starts on Sunday starts in the week before.
                const week = isoWeek(weeks[row].find((d) => weekdayOf(d) === 4) ?? weeks[row][0]);
                th.textContent = String(week);
                const name = this.#labels.weekNumber?.(week);
                if (name) th.setAttribute("aria-label", name);
                else th.removeAttribute("aria-label");
            });

            for (const { button, limit, unit } of this.#stepButtons) {
                if (this.#atLimit(limit, unit)) button.setAttribute("aria-disabled", "true");
                else button.removeAttribute("aria-disabled");
            }
            // Written only when it changes, so the live region speaks once.
            if (this.#limitEl && this.#limitEl.textContent !== this.#limitMessage) {
                this.#limitEl.textContent = this.#limitMessage;
            }
            this.#syncMonthYear();
        }

        if (this.#usesTime()) {
            const pendingHour = parseIsoTime(this.#pendingTime)?.hour ?? 0;
            const pendingMinute = parseIsoTime(this.#pendingTime)?.minute ?? 0;

            if (this.#hourSelect) {
                this.#hourSelect.replaceChildren(
                    ...this.#hourOptions().map(({ value, label }) => {
                        const opt = document.createElement("option");
                        opt.value = String(value);
                        opt.textContent = label;
                        return opt;
                    }),
                );
                this.#hourSelect.value = String(pendingHour);
            }

            if (this.#minuteSelect) {
                this.#minuteSelect.replaceChildren(
                    ...this.#minuteOptions().map((m) => {
                        const opt = document.createElement("option");
                        opt.value = String(m);
                        opt.textContent = pad(m);
                        return opt;
                    }),
                );
                this.#minuteSelect.value = String(pendingMinute);
            }

            if (this.#meridiemSelect) {
                const am = document.createElement("option");
                am.value = "am";
                am.textContent = dayPeriodName(this.locale, false);
                const pm = document.createElement("option");
                pm.value = "pm";
                pm.textContent = dayPeriodName(this.locale, true);
                this.#meridiemSelect.replaceChildren(am, pm);
                this.#meridiemSelect.value = pendingHour >= 12 ? "pm" : "am";
            }
        }
    }

    /**
     * Rebuild the whole light-DOM subtree. Runs on connect and on every
     * structural attribute / property change (`mode`, `show-week-numbers`,
     * `hour12`, `locale`, `first-day-of-week`, and assignment to `labels`
     * / `shortcuts`). Closes the dialog first: a rebuild cannot preserve
     * focus, so pretending otherwise would strand it on a detached node.
     */
    #render(): void {
        if (!this.isConnected) return;
        // Retained controls from an older render must not change the current selection.
        this.#renderController?.abort();
        this.#renderController = new AbortController();
        const { signal } = this.#renderController;

        this.#open = false;
        // Keep the text through locale and mode changes. #syncState rechecks it.
        // A rebuild detaches whatever opened the dialog last time.
        this.#openerEl = null;

        const extraClass = this.getAttribute("class") ?? "";
        const root = document.createElement("div");
        root.className = `date-time-picker ${extraClass}`.trim();
        root.setAttribute("data-mode", this.mode);

        const hiddenEl = document.createElement("input");
        hiddenEl.type = "hidden";
        hiddenEl.name = this.name;
        hiddenEl.value = this.value;
        hiddenEl.disabled = this.disabled;
        root.appendChild(hiddenEl);

        let hiddenZoneEl: HTMLInputElement | null = null;
        if (this.#labels.timeZone) {
            hiddenZoneEl = document.createElement("input");
            hiddenZoneEl.type = "hidden";
            hiddenZoneEl.name = `${this.name}-time-zone`;
            hiddenZoneEl.value = this.timeZone;
            hiddenZoneEl.disabled = this.disabled;
            root.appendChild(hiddenZoneEl);
        }

        const fieldWrap = document.createElement("div");
        fieldWrap.className = "date-time-picker-field";

        const fieldEl = document.createElement("input");
        fieldEl.className = "date-time-picker-input";
        fieldEl.type = "text";
        fieldEl.autocomplete = "off";
        fieldEl.id = this.inputId;
        fieldEl.value = this.#displayValue();
        fieldEl.disabled = this.disabled;
        fieldEl.readOnly = this.readonly;
        fieldEl.required = this.required;
        if (this.placeholder) fieldEl.placeholder = this.placeholder;
        if (this.describedBy) fieldEl.setAttribute("aria-describedby", this.describedBy);
        fieldEl.addEventListener("input", this.#onFieldInput, { signal });
        fieldEl.addEventListener("blur", this.#onFieldBlur, { signal });
        fieldEl.addEventListener("keydown", this.#onFieldKeydown, { signal });
        fieldWrap.appendChild(fieldEl);

        // Composes @lilydesignsystem/web-components-headless's
        // <lily-icon-button> for the trigger rather than hand-rolling a
        // <button>. base-class replaces its default "icon-button" class
        // outright; aria-haspopup/expanded/controls and disabled are
        // copied onto (or handled by) the real inner <button> via that
        // component's own attribute handling. click doesn't get copied,
        // so it goes on the host — it bubbles up from the real button.
        const iconButtonHost = document.createElement("lily-icon-button");
        iconButtonHost.setAttribute("base-class", "date-time-picker-button");
        iconButtonHost.setAttribute("label", this.label);
        iconButtonHost.setAttribute("aria-haspopup", "dialog");
        iconButtonHost.setAttribute("aria-expanded", "false");
        iconButtonHost.setAttribute("aria-controls", this.dialogId);
        if (this.disabled || this.readonly) iconButtonHost.setAttribute("disabled", "");
        iconButtonHost.appendChild(this.renderButtonContent());
        iconButtonHost.addEventListener(
            "click",
            () => (this.#open ? this.#closeDialog() : this.openDialog()),
            { signal },
        );
        fieldWrap.appendChild(iconButtonHost);

        // Tooltip: a purely visual sibling right after the trigger button. The
        // same text is already the button's aria-label, so it is deliberately not
        // wired with aria-describedby (that would announce the name twice).
        this.#resetTooltip();
        const tooltip = document.createElement("div");
        tooltip.className = "date-time-picker-tooltip";
        tooltip.setAttribute("role", "tooltip");
        tooltip.id = this.tooltipId;
        tooltip.setAttribute("hidden", "");
        tooltip.textContent = this.label;
        tooltip.addEventListener(
            "mouseenter",
            () => {
                this.#hoverTooltip = true;
                this.#syncTooltip();
            },
            { signal },
        );
        tooltip.addEventListener(
            "mouseleave",
            () => {
                this.#hoverTooltip = false;
                this.#syncTooltip();
            },
            { signal },
        );
        this.#tooltipEl = tooltip;
        // Pointer and focus listeners go on the <lily-icon-button> host: mouseenter
        // does not bubble but fires on the host itself; focusin/focusout bubble
        // up from the real inner <button>.
        iconButtonHost.addEventListener(
            "mouseenter",
            () => {
                this.#hoverButton = true;
                this.#tipDismissed = false;
                this.#syncTooltip();
            },
            { signal },
        );
        iconButtonHost.addEventListener(
            "mouseleave",
            () => {
                this.#hoverButton = false;
                this.#syncTooltip();
            },
            { signal },
        );
        iconButtonHost.addEventListener(
            "click",
            () => {
                this.#hoverButton = false;
                this.#syncTooltip();
            },
            { signal },
        );
        iconButtonHost.addEventListener(
            "focusin",
            () => {
                // Keyboard focus only: a mouse click also focuses the button in
                // Chromium, and the tooltip should not stick after a click.
                try {
                    this.#focusButton = this.#buttonEl?.matches(":focus-visible") ?? false;
                } catch {
                    this.#focusButton = true; // engine without :focus-visible
                }
                this.#syncTooltip();
            },
            { signal },
        );
        iconButtonHost.addEventListener(
            "focusout",
            () => {
                this.#focusButton = false;
                this.#tipDismissed = false;
                this.#syncTooltip();
            },
            { signal },
        );
        iconButtonHost.addEventListener(
            "keydown",
            (event: Event) => {
                if (
                    (event as KeyboardEvent).key === "Escape" &&
                    pickerKeyAvailable(event as KeyboardEvent) &&
                    this.#tooltipVisible()
                ) {
                    this.#tipDismissed = true;
                    this.#syncTooltip();
                }
            },
            { signal },
        );
        fieldWrap.appendChild(tooltip);

        root.appendChild(fieldWrap);

        const usesDate = this.#usesDate();
        const usesTime = this.#usesTime();
        const labels = this.#labels;

        let statusEl: HTMLSpanElement | null = null;
        if (labels.invalid) {
            // Present in the DOM before it has content: a live region
            // that appears at the same moment as its message is
            // routinely not announced at all. Empty while the field is
            // valid; #syncState() fills it on refusal. Renders only
            // when the consumer supplied the message — the component
            // never invents English.
            statusEl = document.createElement("span");
            statusEl.className = "date-time-picker-status";
            statusEl.id = this.#statusId;
            statusEl.setAttribute("role", "status");
            root.appendChild(statusEl);
        }

        const dialogEl = document.createElement("div");
        dialogEl.className = "date-time-picker-dialog";
        dialogEl.id = this.dialogId;
        dialogEl.setAttribute("role", "dialog");
        dialogEl.setAttribute("aria-modal", "true");
        dialogEl.setAttribute("aria-label", this.label);
        dialogEl.tabIndex = -1;
        dialogEl.hidden = true;
        dialogEl.addEventListener("keydown", this.#onDialogKeydown, { signal });

        if (labels.instructions) {
            // Spoken once when the dialog takes focus, via the dialog's
            // aria-describedby. Visible by default; a consumer who
            // wants it screen-reader-only hides it with their own CSS.
            dialogEl.setAttribute("aria-describedby", this.#instructionsId);
            const help = document.createElement("p");
            help.className = "date-time-picker-instructions";
            help.id = this.#instructionsId;
            help.textContent = labels.instructions;
            dialogEl.appendChild(help);
        }

        let periodEl: HTMLSpanElement | null = null;
        let tableEl: HTMLTableElement | null = null;
        let zoneSelect: HTMLSelectElement | null = null;
        const weekdayThs: HTMLTableCellElement[] = [];
        let weekHeadingTh: HTMLTableCellElement | null = null;
        const weekThs: HTMLTableCellElement[] = [];
        const dayCells: { td: HTMLTableCellElement; button: HTMLButtonElement }[] = [];
        const stepButtons: StepButton[] = [];
        let limitEl: HTMLParagraphElement | null = null;
        let monthSelect: HTMLSelectElement | null = null;
        let yearSelect: HTMLSelectElement | null = null;

        if (usesDate) {
            const header = document.createElement("div");
            header.className = "date-time-picker-header";

            const previousYear = document.createElement("button");
            previousYear.type = "button";
            previousYear.className = "date-time-picker-previous-year";
            previousYear.setAttribute("aria-label", labels.previousYear);
            previousYear.appendChild(this.#glyphSpan("«"));
            previousYear.addEventListener("click", () => this.#shiftYear(-1), { signal });
            header.appendChild(previousYear);

            const previousMonth = document.createElement("button");
            previousMonth.type = "button";
            previousMonth.className = "date-time-picker-previous-month";
            previousMonth.setAttribute("aria-label", labels.previousMonth);
            previousMonth.appendChild(this.#glyphSpan("‹"));
            previousMonth.addEventListener("click", () => this.#shiftMonth(-1), { signal });
            header.appendChild(previousMonth);

            const previousWeek = document.createElement("button");
            previousWeek.type = "button";
            previousWeek.className = "date-time-picker-previous-week";
            previousWeek.setAttribute("aria-label", labels.previousWeek);
            previousWeek.appendChild(this.#glyphSpan("‹‹"));
            previousWeek.addEventListener("click", () => this.#shiftDays(-7), { signal });
            header.appendChild(previousWeek);

            const previousDay = document.createElement("button");
            previousDay.type = "button";
            previousDay.className = "date-time-picker-previous-day";
            previousDay.setAttribute("aria-label", labels.previousDay);
            previousDay.appendChild(this.#glyphSpan("‹"));
            previousDay.addEventListener("click", () => this.#shiftDays(-1), { signal });
            header.appendChild(previousDay);

            periodEl = document.createElement("span");
            periodEl.className = "date-time-picker-period";
            periodEl.id = this.#periodId;
            periodEl.setAttribute("aria-live", "polite");
            header.appendChild(periodEl);

            const nextDay = document.createElement("button");
            nextDay.type = "button";
            nextDay.className = "date-time-picker-next-day";
            nextDay.setAttribute("aria-label", labels.nextDay);
            nextDay.appendChild(this.#glyphSpan("›"));
            nextDay.addEventListener("click", () => this.#shiftDays(1), { signal });
            header.appendChild(nextDay);

            const nextWeek = document.createElement("button");
            nextWeek.type = "button";
            nextWeek.className = "date-time-picker-next-week";
            nextWeek.setAttribute("aria-label", labels.nextWeek);
            nextWeek.appendChild(this.#glyphSpan("››"));
            nextWeek.addEventListener("click", () => this.#shiftDays(7), { signal });
            header.appendChild(nextWeek);

            const nextMonth = document.createElement("button");
            nextMonth.type = "button";
            nextMonth.className = "date-time-picker-next-month";
            nextMonth.setAttribute("aria-label", labels.nextMonth);
            nextMonth.appendChild(this.#glyphSpan("›"));
            nextMonth.addEventListener("click", () => this.#shiftMonth(1), { signal });
            header.appendChild(nextMonth);

            const nextYear = document.createElement("button");
            nextYear.type = "button";
            nextYear.className = "date-time-picker-next-year";
            nextYear.setAttribute("aria-label", labels.nextYear);
            nextYear.appendChild(this.#glyphSpan("»"));
            nextYear.addEventListener("click", () => this.#shiftYear(1), { signal });
            header.appendChild(nextYear);

            dialogEl.appendChild(header);
            stepButtons.push(
                { button: previousYear, limit: "min", unit: "month" },
                { button: previousMonth, limit: "min", unit: "month" },
                { button: previousWeek, limit: "min", unit: "day" },
                { button: previousDay, limit: "min", unit: "day" },
                { button: nextDay, limit: "max", unit: "day" },
                { button: nextWeek, limit: "max", unit: "day" },
                { button: nextMonth, limit: "max", unit: "month" },
                { button: nextYear, limit: "max", unit: "month" },
            );

            if (labels.timeZone) {
                // Before the grid, so the zone is chosen before the
                // instant. The empty first option is the "no zone"
                // state: the picker never guesses one from the runtime.
                const zoneWrap = document.createElement("div");
                zoneWrap.className = "date-time-picker-time-zone";

                const zoneLabel = document.createElement("label");
                zoneLabel.className = "date-time-picker-time-zone-label";
                zoneLabel.htmlFor = this.#timeZoneId;
                zoneLabel.textContent = labels.timeZone;
                zoneWrap.appendChild(zoneLabel);

                zoneSelect = document.createElement("select");
                zoneSelect.className = "date-time-picker-time-zone-select";
                zoneSelect.id = this.#timeZoneId;
                zoneSelect.addEventListener(
                    "change",
                    () => {
                        this.#commitTimeZone(zoneSelect?.value ?? "");
                    },
                    { signal },
                );
                zoneWrap.appendChild(zoneSelect);

                dialogEl.appendChild(zoneWrap);
            }

            if (labels.month || labels.year) {
                const wrap = document.createElement("div");
                wrap.className = "date-time-picker-month-year";
                if (labels.month) {
                    const label = document.createElement("label");
                    label.className = "date-time-picker-month-year-label";
                    label.htmlFor = this.#monthId;
                    label.textContent = labels.month;
                    monthSelect = document.createElement("select");
                    monthSelect.className = "date-time-picker-month-select";
                    monthSelect.id = this.#monthId;
                    monthSelect.addEventListener(
                        "change",
                        () => {
                            this.#showMonth(monthSelect?.value ?? "");
                        },
                        { signal },
                    );
                    wrap.append(label, monthSelect);
                }
                if (labels.year) {
                    const label = document.createElement("label");
                    label.className = "date-time-picker-month-year-label";
                    label.htmlFor = this.#yearId;
                    label.textContent = labels.year;
                    yearSelect = document.createElement("select");
                    yearSelect.className = "date-time-picker-year-select";
                    yearSelect.id = this.#yearId;
                    yearSelect.addEventListener(
                        "change",
                        () => {
                            this.#chooseYear(yearSelect?.value ?? "");
                        },
                        { signal },
                    );
                    wrap.append(label, yearSelect);
                }
                dialogEl.appendChild(wrap);
            }

            tableEl = document.createElement("table");
            tableEl.className = "date-time-picker-calendar";
            tableEl.setAttribute("role", "grid");
            tableEl.setAttribute("aria-labelledby", this.#periodId);
            tableEl.addEventListener("keydown", this.#onGridKeydown, { signal });

            const thead = document.createElement("thead");
            const headRow = document.createElement("tr");
            if (this.showWeekNumbers) {
                weekHeadingTh = document.createElement("th");
                weekHeadingTh.className = "date-time-picker-week-heading";
                weekHeadingTh.scope = "col";
                headRow.appendChild(weekHeadingTh);
            }
            for (let i = 0; i < 7; i++) {
                const th = document.createElement("th");
                th.className = "date-time-picker-weekday";
                th.scope = "col";
                headRow.appendChild(th);
                weekdayThs.push(th);
            }
            thead.appendChild(headRow);
            tableEl.appendChild(thead);

            const tbody = document.createElement("tbody");
            for (let row = 0; row < 6; row++) {
                const tr = document.createElement("tr");
                if (this.showWeekNumbers) {
                    const weekTh = document.createElement("th");
                    weekTh.className = "date-time-picker-week";
                    weekTh.scope = "row";
                    tr.appendChild(weekTh);
                    weekThs.push(weekTh);
                }
                for (let col = 0; col < 7; col++) {
                    const td = document.createElement("td");
                    td.setAttribute("role", "gridcell");
                    const button = document.createElement("button");
                    button.type = "button";
                    button.className = "date-time-picker-day";
                    button.addEventListener(
                        "click",
                        () => {
                            const iso = button.dataset.date;
                            if (iso) this.#selectDay(iso);
                        },
                        { signal },
                    );
                    td.appendChild(button);
                    tr.appendChild(td);
                    dayCells.push({ td, button });
                }
                tbody.appendChild(tr);
            }
            tableEl.appendChild(tbody);
            dialogEl.appendChild(tableEl);

            if (labels.rangeLimit) {
                // In the DOM before it has text, so the first limit is announced; inside the dialog, because a screen
                // reader does not hear what is outside a modal one.
                limitEl = document.createElement("p");
                limitEl.className = "date-time-picker-limit";
                limitEl.setAttribute("role", "status");
                dialogEl.appendChild(limitEl);
            }
        }

        let hourSelect: HTMLSelectElement | null = null;
        let minuteSelect: HTMLSelectElement | null = null;
        let meridiemSelect: HTMLSelectElement | null = null;

        if (usesTime) {
            const timeWrap = document.createElement("div");
            timeWrap.className = "date-time-picker-time";

            const hourLabel = document.createElement("label");
            hourLabel.className = "date-time-picker-time-label";
            hourLabel.htmlFor = this.#hourId;
            hourLabel.textContent = labels.hour ?? "";
            timeWrap.appendChild(hourLabel);

            hourSelect = document.createElement("select");
            hourSelect.className = "date-time-picker-hour";
            hourSelect.id = this.#hourId;
            hourSelect.addEventListener("change", () => this.#setHour(Number(hourSelect!.value)), {
                signal,
            });
            timeWrap.appendChild(hourSelect);

            const minuteLabel = document.createElement("label");
            minuteLabel.className = "date-time-picker-time-label";
            minuteLabel.htmlFor = this.#minuteId;
            minuteLabel.textContent = labels.minute ?? "";
            timeWrap.appendChild(minuteLabel);

            minuteSelect = document.createElement("select");
            minuteSelect.className = "date-time-picker-minute";
            minuteSelect.id = this.#minuteId;
            minuteSelect.addEventListener(
                "change",
                () => this.#setMinute(Number(minuteSelect!.value)),
                { signal },
            );
            timeWrap.appendChild(minuteSelect);

            if (this.hour12) {
                const meridiemLabel = document.createElement("label");
                meridiemLabel.className = "date-time-picker-time-label";
                meridiemLabel.htmlFor = this.#meridiemId;
                meridiemLabel.textContent = labels.meridiem ?? "";
                timeWrap.appendChild(meridiemLabel);

                meridiemSelect = document.createElement("select");
                meridiemSelect.className = "date-time-picker-meridiem";
                meridiemSelect.id = this.#meridiemId;
                meridiemSelect.addEventListener(
                    "change",
                    () => this.#setMeridiem(meridiemSelect!.value === "pm"),
                    { signal },
                );
                timeWrap.appendChild(meridiemSelect);
            }

            dialogEl.appendChild(timeWrap);
        }

        const shortcuts = this.#shortcuts;
        if (shortcuts.length > 0) {
            const wrap = document.createElement("div");
            wrap.className = "date-time-picker-shortcuts";
            for (const shortcut of shortcuts) {
                const button = document.createElement("button");
                button.type = "button";
                button.className = "date-time-picker-shortcut";
                button.dataset.shortcutId = shortcut.id;
                button.textContent = shortcut.label;
                button.addEventListener("click", () => this.#applyShortcut(shortcut), { signal });
                wrap.appendChild(button);
            }
            dialogEl.appendChild(wrap);
        }

        const footer = document.createElement("div");
        footer.className = "date-time-picker-footer";

        if (labels.clear) {
            const clearBtn = document.createElement("button");
            clearBtn.type = "button";
            clearBtn.className = "date-time-picker-clear";
            clearBtn.textContent = labels.clear;
            clearBtn.addEventListener("click", () => this.#clear(), { signal });
            footer.appendChild(clearBtn);
        }

        const cancelBtn = document.createElement("button");
        cancelBtn.type = "button";
        cancelBtn.className = "date-time-picker-cancel";
        cancelBtn.textContent = labels.cancel;
        cancelBtn.addEventListener("click", () => this.#closeDialog(), { signal });
        footer.appendChild(cancelBtn);

        const confirmBtn = document.createElement("button");
        confirmBtn.type = "button";
        confirmBtn.className = "date-time-picker-confirm";
        confirmBtn.textContent = labels.confirm;
        confirmBtn.addEventListener("click", () => this.#commit(), { signal });
        this.#confirmEl = confirmBtn;
        footer.appendChild(confirmBtn);

        dialogEl.appendChild(footer);
        root.appendChild(dialogEl);

        this.#rootEl = root;
        this.#fieldEl = fieldEl;
        this.#dialogEl = dialogEl;
        this.#hiddenEl = hiddenEl;
        this.#statusEl = statusEl;
        this.#periodEl = periodEl;
        this.#tableEl = tableEl;
        this.#weekdayThs = weekdayThs;
        this.#weekHeadingTh = weekHeadingTh;
        this.#weekThs = weekThs;
        this.#dayCells = dayCells;
        this.#hourSelect = hourSelect;
        this.#minuteSelect = minuteSelect;
        this.#meridiemSelect = meridiemSelect;
        this.#hiddenZoneEl = hiddenZoneEl;
        this.#zoneSelect = zoneSelect;
        this.#stepButtons = stepButtons;
        this.#limitEl = limitEl;
        this.#monthSelect = monthSelect;
        this.#yearSelect = yearSelect;
        this.#yearOptionsKey = "";

        this.replaceChildren(root);
        // <lily-icon-button> only builds its real inner <button> once
        // connected to a live document, which just happened synchronously
        // above.
        this.#buttonEl = iconButtonHost.querySelector("button");

        this.#syncState();
    }
}
