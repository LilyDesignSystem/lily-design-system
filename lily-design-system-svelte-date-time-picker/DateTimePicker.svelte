<script
    lang="ts"
    module
>
    import type { Snippet } from "svelte";
    import { warnRenamedProp } from "./dev-warning";
    import { IconButton } from "@lilydesignsystem/svelte-headless";
    // Only the trigger button composes a headless primitive here.
    // headless `Dialog` renders `{#if open}<dialog ...>` — the element is
    // unmounted on close, which would invalidate `dialogEl` and every ref
    // this component keeps across opens, and it changes the documented
    // markup contract (`hidden={!open}`, element always present) to
    // "absent when closed". This element is a `<div role="dialog">` drawn
    // beside its field, so its own focus trap keeps what
    // `aria-modal="true"` promises (see the code below); `Dialog` keeps it
    // with `showModal()`, which centres the dialog in the top layer. The calendar grid is bespoke civil-date
    // business logic with no generic headless equivalent to compose.

    /**
     * Default button glyph: U+1F4C5 CALENDAR, followed by U+FE0E VARIATION
     * SELECTOR-15 to request text (monochrome) presentation.
     *
     * Same construction as locale-picker's globe. The variation selector is
     * a hint, not a guarantee — several platforms ignore it and render the
     * emoji anyway — but where it is honoured the glyph inherits the page's
     * text colour and stops looking like a sticker among the siblings' ◑,
     * "A" and ➤. Written as an escape, never as a bare character: a
     * variation selector has no visual form at all, so a bare one is
     * invisible in an editor and trivially lost to a careless edit.
     */
    export const CALENDAR = "📅︎";

    /** What the control collects. */
    export type DateTimeMode = "date" | "time" | "datetime";

    /**
     * A civil date: no time zone, no instant.
     *
     * The whole component works in these rather than in `Date`, because a
     * `Date` is an instant and a calendar day is not. `new Date(2026, 2, 1)`
     * is midnight *local*, and in a zone whose DST transition falls at
     * midnight that instant can land on the previous day — so a picker
     * built on local-midnight `Date` values shows the wrong day to some
     * users a couple of times a year. Arithmetic here goes through UTC
     * epoch days, which has no such edge.
     */
    export type CivilDate = { year: number; month: number; day: number };

    /** A wall-clock time, 24-hour, no seconds. */
    export type CivilTime = { hour: number; minute: number };

    /** One quick-pick button in the dialog. */
    export type DateTimeShortcut = {
        /** Stable identifier, passed back to `onShortcut`. */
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
     * Grouped into one object rather than spread across a dozen flat
     * `*Label` props. The sibling helpers use flat props because they need
     * two or three strings; this one needs ten, and ten flat props is a
     * call site nobody can read. One object also maps cleanly onto a
     * translation bundle, which is how these strings actually arrive.
     *
     * The four navigation labels and the two footer labels are required:
     * they name buttons that always render, and a button whose accessible
     * name we invented in English is precisely the defect this package
     * exists to avoid. The rest gate optional UI.
     */
    export type DateTimePickerMessages = {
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

    /** Arguments passed to a custom `children` snippet (the button glyph). */
    export type ChildArgs = {
        /** The committed value, in ISO form. */
        value: string;
        /** Is the dialog open? */
        open: boolean;
        /** The value as the user sees it in the field. */
        display: string;
    };

    /** Public props for DateTimePicker. See `spec/index.md` §4. */
    export type Props = {
        /** Accessible name for the trigger button and the dialog. */
        label: string;
        /** Every other user-facing string. */
        messages: DateTimePickerMessages;
        /** What to collect: a date, a time, or both. */
        mode?: DateTimeMode;
        /** ISO value: `YYYY-MM-DD`, `HH:MM`, or `YYYY-MM-DDTHH:MM`. Bindable. */
        value?: string;
        /** BCP 47 tag driving month names, weekday names and first weekday. */
        locale?: string;
        /** CLDR calendar for the day grid, such as `persian` or `islamic-umalqura`. Default `gregory`. The value stays ISO. */
        calendar?: string;
        /** Earliest selectable date, ISO. */
        min?: string;
        /** Latest selectable date, ISO. */
        max?: string;
        /** Veto individual dates — true means "cannot be picked". */
        isDateDisabled?: (isoDate: string) => boolean;
        /**
         * Today's ISO date: the day marked as today, the month an empty picker opens on and the base of the shortcuts.
         * Defaults to the device's date; pass the service's own when the two can differ (a clinic in another time zone).
         */
        today?: string;
        /** 0 or 7 = Sunday, 1 = Monday … 6 = Saturday, so ISO 8601 numbers work too. Defaults to the locale's convention. */
        firstDayOfWeek?: number;
        /** Granularity of the minute select. */
        minuteStep?: number;
        /** 12-hour clock. Defaults to the locale's convention. */
        hour12?: boolean;
        /** Render an ISO-8601 week-number column. */
        showWeekNumbers?: boolean;
        /** Quick-pick buttons. */
        shortcuts?: DateTimeShortcut[];
        /** Commit and close as soon as a day is chosen. Defaults to date-only. */
        confirmOnSelect?: boolean;
        /** `name` of the hidden input that carries the value in a form post. */
        name?: string;
        /**
         * Selected IANA time zone (e.g. `Europe/London`), or `""` for none.
         * Bindable. Rides its own hidden input `{name}-time-zone` and is
         * reflected as `data-time-zone` on the root. It is metadata about
         * WHERE the civil value applies, not part of the value — converting
         * to an instant stays the consumer's job. Never guessed from the
         * runtime: the picker no more picks a zone than `locale-picker`
         * picks a locale.
         */
        timeZone?: string;
        /**
         * Zones offered by the select. Defaults to every zone the runtime
         * knows via `Intl.supportedValuesOf("timeZone")` — never a bundled
         * table, the rule month and weekday names already follow.
         */
        timeZones?: string[];
        /** Display text per zone id; a zone without an entry shows its id. */
        timeZoneLabels?: Record<string, string>;
        /** Fires once per applied time-zone change. */
        onTimeZoneChange?: (timeZone: string) => void;
        /** `id` of the text field, so a consumer `<label for>` can name it. */
        inputId?: string;
        /** Forwarded to the text field as `aria-describedby`. */
        describedBy?: string;
        /** Placeholder for the text field. */
        placeholder?: string;
        /** Disable the whole control. */
        disabled?: boolean;
        /** Show the value but refuse edits. */
        readonly?: boolean;
        /** Mark the field required. */
        required?: boolean;
        /** Override how a committed value is rendered into the text field. */
        formatValue?: (value: string) => string;
        /** Override how typed text is turned back into an ISO value. */
        parseInput?: (text: string) => string | null;
        /** Replaces the default calendar glyph inside the trigger button. */
        children?: Snippet<[ChildArgs]>;
        /** Fires after a new value is committed. */
        onChange?: (value: string) => void;
        /** Fires when a shortcut is used, before the value settles. */
        onShortcut?: (id: string, isoDate: string) => void;
        /** Fires when typed text cannot be parsed. */
        onInvalidInput?: (text: string) => void;
        /** Extra CSS class on the root. */
        class?: string;
        /** Spread props onto the root element. */
        [key: string]: unknown;
    };

    // -----------------------------------------------------------------
    // Civil-date arithmetic
    //
    // Pure and total: no local-time `Date` values, no throwing, null for
    // "not a date". Exported so the acceptance tests can exercise the
    // arithmetic directly rather than only through the rendered grid.
    // -----------------------------------------------------------------

    /** Zero-pad to `width`. */
    export function pad(n: number, width = 2): string {
        return String(Math.abs(n)).padStart(width, "0");
    }

    /** Days in a month. `month` is 1-12. */
    export function daysInMonth(year: number, month: number): number {
        // Day 0 of the next month is the last day of this one.
        return new Date(new Date(0).setUTCFullYear(year, month, 0)).getUTCDate();
    }

    /** `{2026, 3, 1}` → `"2026-03-01"`. */
    export function formatIsoDate(date: CivilDate): string {
        return `${pad(date.year, 4)}-${pad(date.month)}-${pad(date.day)}`;
    }

    /**
     * `"2026-03-01"` → `{2026, 3, 1}`, or null.
     *
     * Rejects impossible components rather than rolling them over, so
     * `"2026-02-31"` is null and not the 3rd of March. A field that
     * silently reinterprets an impossible date is worse than one that
     * refuses it.
     */
    export function parseIsoDate(text: string): CivilDate | null {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text.trim());
        if (!m) return null;
        const year = Number(m[1]);
        const month = Number(m[2]);
        const day = Number(m[3]);
        if (month < 1 || month > 12) return null;
        if (day < 1 || day > daysInMonth(year, month)) return null;
        return { year, month, day };
    }

    /** Days since the Unix epoch. The unit all date arithmetic goes through. */
    export function toEpochDay(date: CivilDate): number {
        return new Date(0).setUTCFullYear(date.year, date.month - 1, date.day) / 86400000;
    }

    /** Inverse of `toEpochDay`. */
    export function fromEpochDay(epochDay: number): CivilDate {
        const d = new Date(epochDay * 86400000);
        return {
            year: d.getUTCFullYear(),
            month: d.getUTCMonth() + 1,
            day: d.getUTCDate(),
        };
    }

    /** Shift an ISO date by whole days. */
    export function addDays(isoDate: string, days: number): string {
        const date = parseIsoDate(isoDate);
        if (!date) return isoDate;
        return formatIsoDate(fromEpochDay(toEpochDay(date) + days));
    }

    /**
     * Shift an ISO date by whole months, clamping the day.
     *
     * 31 January + 1 month is 28 February (29 in a leap year), not 3 March.
     * Rolling over is what `Date.prototype.setMonth` does and it is almost
     * never what someone paging a calendar means.
     */
    export function addMonths(isoDate: string, months: number): string {
        const date = parseIsoDate(isoDate);
        if (!date) return isoDate;
        const total = date.year * 12 + (date.month - 1) + months;
        const year = Math.floor(total / 12);
        const month = (((total % 12) + 12) % 12) + 1;
        return formatIsoDate({
            year,
            month,
            day: Math.min(date.day, daysInMonth(year, month)),
        });
    }

    /** Day of week: 0 = Sunday … 6 = Saturday. */
    export function weekdayOf(isoDate: string): number {
        const date = parseIsoDate(isoDate);
        if (!date) return 0;
        return new Date(
            new Date(0).setUTCFullYear(date.year, date.month - 1, date.day),
        ).getUTCDay();
    }

    /**
     * ISO-8601 week number.
     *
     * Weeks start Monday and week 1 is the one containing the first
     * Thursday, which is why this pivots on Thursday rather than counting
     * from 1 January. Public-sector and clinical rotas quote ISO week
     * numbers, so the column is worth getting exactly right.
     */
    export function isoWeek(isoDate: string): number {
        if (!parseIsoDate(isoDate)) return 0;
        const mondayIndex = (weekdayOf(isoDate) + 6) % 7;
        const thursday = addDays(isoDate, 3 - mondayIndex);
        const parsed = parseIsoDate(thursday);
        if (!parsed) return 0;
        const jan1 = parseIsoDate(formatIsoDate({ year: parsed.year, month: 1, day: 1 }));
        if (!jan1) return 0;
        return Math.floor((toEpochDay(parsed) - toEpochDay(jan1)) / 7) + 1;
    }

    /** `"09:30"` → `{9, 30}`, or null. */
    export function parseIsoTime(text: string): CivilTime | null {
        const m = /^(\d{2}):(\d{2})$/.exec(text.trim());
        if (!m) return null;
        const hour = Number(m[1]);
        const minute = Number(m[2]);
        if (hour > 23 || minute > 59) return null;
        return { hour, minute };
    }

    /** `{9, 30}` → `"09:30"`. */
    export function formatIsoTime(time: CivilTime): string {
        return `${pad(time.hour)}:${pad(time.minute)}`;
    }

    /** Pull the date and time halves out of a mode-appropriate ISO value. */
    export function splitValue(value: string, mode: DateTimeMode): { date: string; time: string } {
        if (!value) return { date: "", time: "" };
        if (mode === "time") {
            return { date: "", time: parseIsoTime(value) ? value : "" };
        }
        const [datePart = "", timePart = ""] = value.split("T");
        return {
            date: parseIsoDate(datePart) ? datePart : "",
            time: mode === "datetime" && parseIsoTime(timePart) ? timePart : "",
        };
    }

    /** Recombine the halves. Returns "" when the value is incomplete. */
    export function joinValue(date: string, time: string, mode: DateTimeMode): string {
        if (mode === "date") return date;
        if (mode === "time") return time;
        return date && time ? `${date}T${time}` : "";
    }

    /** Is `isoDate` inside the inclusive [min, max] window? Empty bounds pass. */
    export function withinRange(isoDate: string, min?: string, max?: string): boolean {
        if (min && isoDate < min) return false;
        if (max && isoDate > max) return false;
        return true;
    }

    /** Uppercase region subtag of a BCP 47 tag, or "". */
    function regionOf(locale?: string): string {
        if (!locale) return "";
        for (const part of locale.split(/[-_]/).slice(1)) {
            if (/^[A-Za-z]{2}$/.test(part)) return part.toUpperCase();
        }
        return "";
    }

    const SUNDAY_FIRST_REGIONS = new Set([
        "AR",
        "BR",
        "CA",
        "CL",
        "CO",
        "DO",
        "GT",
        "HK",
        "IL",
        "IN",
        "JP",
        "KR",
        "MO",
        "MX",
        "PE",
        "PH",
        "PK",
        "TH",
        "TW",
        "US",
        "VE",
        "ZA",
    ]);

    const SATURDAY_FIRST_REGIONS = new Set([
        "AE",
        "AF",
        "BH",
        "DJ",
        "DZ",
        "EG",
        "IQ",
        "IR",
        "JO",
        "KW",
        "LY",
        "OM",
        "QA",
        "SA",
        "SD",
        "SY",
        "YE",
    ]);

    /**
     * First day of the week for a locale: 0 = Sunday … 6 = Saturday.
     *
     * `Intl.Locale.prototype.getWeekInfo` is the right answer, but it is
     * recent enough that a fallback still earns its place — and it is
     * missing from some SSR runtimes entirely. The fallback is a short
     * region table plus a Monday default, Monday being both the ISO-8601
     * rule and the majority convention worldwide.
     */
    export function firstDayOfWeekFor(locale?: string): number {
        if (locale) {
            try {
                const loc = new Intl.Locale(locale) as Intl.Locale & {
                    getWeekInfo?: () => { firstDay: number };
                    weekInfo?: { firstDay: number };
                };
                const info = loc.getWeekInfo?.() ?? loc.weekInfo;
                // getWeekInfo reports 1 = Monday … 7 = Sunday, so Sunday
                // (7) has to fold to 0.
                if (info && typeof info.firstDay === "number") {
                    return info.firstDay % 7;
                }
            } catch {
                // Malformed tag — fall through to the table.
            }
        }
        const region = regionOf(locale);
        if (SUNDAY_FIRST_REGIONS.has(region)) return 0;
        if (SATURDAY_FIRST_REGIONS.has(region)) return 6;
        return 1;
    }

    /**
     * The dates of one month's grid, always six rows of seven.
     *
     * Fixed height on purpose. A grid sized to its month runs four to six
     * rows, so the footer — and the confirm button in it — moves vertically
     * as you page months. That is a Fitts's-law tax on every subsequent
     * click and it makes the dialog jump under the pointer. A constant six
     * rows costs at most one extra trailing week.
     */
    export function monthMatrix(year: number, month: number, firstDayOfWeek: number): string[][] {
        const first = formatIsoDate({ year, month, day: 1 });
        const lead = (weekdayOf(first) - firstDayOfWeek + 7) % 7;
        const start = addDays(first, -lead);
        const weeks: string[][] = [];
        for (let row = 0; row < 6; row++) {
            const week: string[] = [];
            for (let col = 0; col < 7; col++) {
                week.push(addDays(start, row * 7 + col));
            }
            weeks.push(week);
        }
        return weeks;
    }

    /** Long and short month names for a locale, index 0 = January. */
    export function monthNames(locale?: string): {
        long: string[];
        short: string[];
    } {
        const build = (month: "long" | "short") => {
            try {
                const fmt = new Intl.DateTimeFormat(gregorian(locale), {
                    month,
                    timeZone: "UTC",
                });
                return Array.from({ length: 12 }, (_, i) =>
                    fmt.format(new Date(Date.UTC(2021, i, 15))),
                );
            } catch {
                return [];
            }
        };
        return { long: build("long"), short: build("short") };
    }

    /** Match a token against a locale's month names. Returns 1-12, or 0. */
    function matchMonthName(token: string, names: { long: string[]; short: string[] }): number {
        const norm = (s: string) => s.toLocaleLowerCase().replace(/\.$/, "").normalize("NFKD");
        const t = norm(token);
        if (!t || /^\d+$/.test(t)) return 0;
        for (let i = 0; i < 12; i++) {
            if (norm(names.long[i] ?? "") === t) return i + 1;
            if (norm(names.short[i] ?? "") === t) return i + 1;
        }
        // Prefix match, so "Sept" finds September. Three characters
        // minimum: "Ma" cannot choose between March and May, and guessing
        // there would be worse than refusing.
        if (t.length >= 3) {
            for (let i = 0; i < 12; i++) {
                const long = norm(names.long[i] ?? "");
                if (long && long.startsWith(t)) return i + 1;
            }
        }
        return 0;
    }

    /**
     * The order a locale writes a numeric date in — `["day","month","year"]`
     * for en-GB, `["month","day","year"]` for en-US.
     */
    export function numericFieldOrder(locale?: string): ("day" | "month" | "year")[] {
        try {
            const parts = new Intl.DateTimeFormat(gregorian(locale), {
                day: "2-digit",
                month: "2-digit",
                year: "numeric",
                timeZone: "UTC",
            }).formatToParts(new Date(Date.UTC(2021, 4, 6)));
            const order = parts
                .map((p) => p.type)
                .filter(
                    (t): t is "day" | "month" | "year" =>
                        t === "day" || t === "month" || t === "year",
                );
            if (order.length === 3) return order;
        } catch {
            // Fall through.
        }
        return ["day", "month", "year"];
    }

    /**
     * Parse typed text into an ISO date.
     *
     * Accepts, in order: ISO `YYYY-MM-DD`; a numeric form whose field order
     * follows the locale, so `03/04/2026` is 3 April in en-GB and 4 March
     * in en-US — which is what each user means; and a form with a written
     * month matched against the locale's own long and short month names,
     * which is what lets DHCW's `27-Jun-2025` round-trip.
     *
     * Anything else is null. Guessing harder than this is how date fields
     * silently record the wrong day.
     */
    /**
     * Parse typed text into an ISO date. The separated forms come first (ISO, a locale-ordered numeric date, a written month);
     * then the picker's own display text, so whatever the field shows can be typed back (tasks.md P72-T6).
     */
    export function parseDateInput(text: string, locale?: string): string | null {
        return parseSeparatedDate(text, locale) ?? parseDisplayDate(text, locale);
    }

    /**
     * Read a date written the way the picker displays it (`Dec 07, 2026`, `2026年12月07日`, `07 de dez. de 2026`,
     * `07 дек. 2026 г.`). The locale's literals, its month names in the display's own grammatical form (short and long),
     * and the order of day, month and year all come from `formatToParts` of the display format, so no locale is special-cased.
     * The month name is matched first, longest first, then the literals are removed and the rest must be the numbers alone,
     * checked as written like the separated forms (tasks.md P72-T6).
     */
    export function parseDisplayDate(text: string, locale?: string): string | null {
        const clean = (s: string) =>
            normalizeDigits(s)
                .replace(/[\u200e\u200f\u061c]/g, "")
                .toLowerCase();
        let rest = clean(text).trim();
        if (!rest) return null;
        let order: string[] = [];
        const literals = new Set<string>();
        const months: { name: string; month: number }[] = [];
        try {
            for (const month of ["short", "long"] as const) {
                const fmt = new Intl.DateTimeFormat(gregorian(locale), {
                    day: "2-digit",
                    month,
                    year: "numeric",
                    timeZone: "UTC",
                });
                for (let m = 1; m <= 12; m++) {
                    const parts = fmt.formatToParts(new Date(Date.UTC(2026, m - 1, 15)));
                    if (order.length === 0) {
                        order = parts
                            .map((p) => p.type as string)
                            .filter((t) => t === "day" || t === "month" || t === "year");
                    }
                    for (const p of parts) {
                        const value = clean(p.value).trim();
                        if (!value) continue;
                        if (p.type === "month" && !/^\d+$/.test(value))
                            months.push({ name: value, month: m });
                        else if (p.type === "literal") literals.add(value);
                    }
                }
            }
        } catch {
            return null;
        }
        if (order.length !== 3) return null;
        let month = 0;
        for (const entry of months.sort((a, b) => b.name.length - a.name.length)) {
            const at = rest.indexOf(entry.name);
            if (at >= 0) {
                month = entry.month;
                rest = rest.slice(0, at) + " " + rest.slice(at + entry.name.length);
                break;
            }
        }
        for (const literal of [...literals].sort((a, b) => b.length - a.length))
            rest = rest.split(literal).join(" ");
        const tokens = rest.split(/[\s,./-]+/).filter(Boolean);
        const fields = order.filter((t) => !(month && t === "month"));
        if (tokens.length !== fields.length || !tokens.every((t) => /^\d+$/.test(t))) return null;
        const field = (name: string) => tokens[fields.indexOf(name)];
        const dayText = field("day");
        const yearText = field("year");
        if (!month) {
            const monthText = field("month");
            if (monthText.length > 2) return null;
            month = Number(monthText);
        }
        if (dayText.length > 2 || yearText.length > 4) return null;
        let year = Number(yearText);
        if (yearText.length === 2) year += year < 70 ? 2000 : 1900;
        const day = Number(dayText);
        if (month < 1 || month > 12 || day < 1 || day > daysInMonth(year, month)) return null;
        return formatIsoDate({ year, month, day });
    }

    function parseSeparatedDate(text: string, locale?: string): string | null {
        const trimmed = normalizeDigits(text).trim();
        if (!trimmed) return null;

        const iso = parseIsoDate(trimmed);
        if (iso) return formatIsoDate(iso);

        const parts = trimmed.split(/[\s./-]+/).filter(Boolean);
        if (parts.length !== 3) return null;

        // Look for a written month first. Whichever field it is, the other
        // two are the day and the year, and their order is then decidable
        // without knowing the locale: the larger number is the year.
        const names = monthNames(locale);
        let month = 0;
        let monthIndex = -1;
        for (let i = 0; i < parts.length; i++) {
            const found = matchMonthName(parts[i], names);
            if (found) {
                month = found;
                monthIndex = i;
                break;
            }
        }

        let day = 0;
        let year = 0;

        // Every number is checked as written before it is converted (tasks.md P72-T5): digits only, a day or month of at most
        // two, a year of at most four. `Number()` alone read `2e3` as 2000 and kept a five-digit year.
        let yearText = "";
        if (monthIndex >= 0) {
            const rest = parts.filter((_, i) => i !== monthIndex);
            if (!rest.every((p) => /^\d+$/.test(p))) return null;
            // The year is the one written with more than two digits, else the larger number.
            const [a, b] = rest;
            const aIsYear = a.length > 2 || (b.length <= 2 && Number(a) > Number(b));
            yearText = aIsYear ? a : b;
            const dayText = aIsYear ? b : a;
            if (dayText.length > 2) return null;
            day = Number(dayText);
        } else {
            if (!parts.every((p) => /^\d+$/.test(p))) return null;
            const order = numericFieldOrder(locale);
            yearText = parts[order.indexOf("year")];
            const dayText = parts[order.indexOf("day")];
            const monthText = parts[order.indexOf("month")];
            if (dayText.length > 2 || monthText.length > 2) return null;
            day = Number(dayText);
            month = Number(monthText);
        }
        if (yearText.length > 4) return null;
        year = Number(yearText);

        // Only a two-digit year pivots at 70 (`69` → 2069, `70` → 1970); `0099` is the year 99 as written.
        if (yearText.length === 2) year += year < 70 ? 2000 : 1900;
        if (month < 1 || month > 12) return null;
        if (day < 1 || day > daysInMonth(year, month)) return null;
        return formatIsoDate({ year, month, day });
    }

    /**
     * The locale with the Gregorian calendar forced. The typed field is Gregorian, so a month name or field value
     * in the locale's own calendar (Solar Hijri for fa-IR, Buddhist years for th-TH, Japanese eras for ja-JP-u-ca-japanese)
     * would name a different date than the cell the user is on. The `calendar` prop sets the grid; the field text stays Gregorian.
     */
    export function gregorian(locale?: string): string | undefined {
        if (!locale) return locale;
        try {
            return new Intl.Locale(locale, { calendar: "gregory" }).toString();
        } catch {
            return locale;
        }
    }

    const NATIVE_DIGITS = new Map<string, string>();
    /** Every Unicode decimal digit that `Intl` knows a numbering system for, mapped to its ASCII digit. */
    function nativeDigits(): Map<string, string> {
        if (NATIVE_DIGITS.size > 0) return NATIVE_DIGITS;
        for (const system of [
            "adlm",
            "ahom",
            "arab",
            "arabext",
            "bali",
            "beng",
            "bhks",
            "brah",
            "cakm",
            "cham",
            "deva",
            "fullwide",
            "gong",
            "gonm",
            "gujr",
            "guru",
            "hanidec",
            "hmng",
            "hmnp",
            "java",
            "kali",
            "kawi",
            "khmr",
            "knda",
            "lana",
            "lanatham",
            "laoo",
            "lepc",
            "limb",
            "mathbold",
            "mathdbl",
            "mathmono",
            "mathsanb",
            "mathsans",
            "mlym",
            "modi",
            "mong",
            "mroo",
            "mtei",
            "mymr",
            "mymrshan",
            "mymrtlng",
            "nagm",
            "newa",
            "nkoo",
            "olck",
            "orya",
            "osma",
            "rohg",
            "saur",
            "segment",
            "shrd",
            "sind",
            "sinh",
            "sora",
            "sund",
            "takr",
            "talu",
            "tamldec",
            "telu",
            "thai",
            "tibt",
            "tirh",
            "tnsa",
            "vaii",
            "wara",
            "wcho",
        ]) {
            try {
                const format = new Intl.NumberFormat(`en-u-nu-${system}`, { useGrouping: false });
                for (let digit = 0; digit < 10; digit++)
                    NATIVE_DIGITS.set(format.format(digit), String(digit));
            } catch {
                // A numbering system this runtime lacks.
            }
        }
        return NATIVE_DIGITS;
    }

    /** Typed text with native digits (Arabic-Indic, Persian, Devanagari, Bengali, Thai, ...) turned into ASCII digits. */
    export function normalizeDigits(text: string): string {
        const map = nativeDigits();
        return text.replace(/\p{Nd}/gu, (d) => map.get(d) ?? d);
    }

    /** The locale's own words for the morning and afternoon, lower-cased, without dots or spaces: `{ am: "ص", pm: "م" }`. */
    function dayPeriodWords(locale?: string): { am: string; pm: string } | null {
        try {
            const word = (hour: number): string =>
                new Intl.DateTimeFormat(locale, {
                    hour: "numeric",
                    hourCycle: "h12",
                    timeZone: "UTC",
                })
                    .formatToParts(new Date(Date.UTC(2021, 4, 6, hour)))
                    .find((p) => p.type === "dayPeriod")
                    ?.value.toLowerCase()
                    .replace(/[.\s\u00a0\u202f]/g, "") ?? "";
            const am = word(9);
            const pm = word(15);
            return am && pm && am !== pm ? { am, pm } : null;
        } catch {
            return null;
        }
    }

    /**
     * Parse typed date-and-time text (tasks.md P72-T7). Each split at a run of spaces, or at a literal `T` between digits, is
     * tried from the right, so the time keeps its day period (`4:30 PM`) and the date keeps its own spaces (`Dec 07, 2026`).
     * Both halves must parse; the first split from the right where they do wins.
     */
    export function parseDateTimeInput(text: string, locale?: string): string | null {
        const trimmed = normalizeDigits(text).trim();
        const cuts: [number, number][] = [];
        for (const m of trimmed.matchAll(/\s+|(?<=\d)[Tt](?=\d)/g)) {
            const start = m.index ?? 0;
            cuts.push([start, start + m[0].length]);
        }
        for (let i = cuts.length - 1; i >= 0; i--) {
            const [start, end] = cuts[i];
            const date = parseDateInput(trimmed.slice(0, start).replace(/[,\s]+$/, ""), locale);
            const time = date ? parseTimeInput(trimmed.slice(end), locale) : null;
            if (date && time) return `${date}T${time}`;
        }
        return null;
    }

    /** Accepts `9:30`, `09:30`, `0930`, `9.30`, and a trailing am/pm. */
    export function parseTimeInput(text: string, locale?: string): string | null {
        let typed = normalizeDigits(text).trim().toLowerCase();
        // The locale's own day-period words ("ص", "م", "pm", "午後") stand in for a/p, which stays accepted in every locale.
        const words = dayPeriodWords(locale);
        if (words) {
            const compact = typed.replace(/[.\s\u00a0\u202f]/g, "");
            if (compact.endsWith(words.pm)) typed = `${compact.slice(0, -words.pm.length)} pm`;
            else if (compact.endsWith(words.am)) typed = `${compact.slice(0, -words.am.length)} am`;
            else if (compact.startsWith(words.pm)) typed = `${compact.slice(words.pm.length)} pm`;
            else if (compact.startsWith(words.am)) typed = `${compact.slice(words.am.length)} am`;
        }
        const m = /^(\d{1,2})[:.]?(\d{2})\s*([ap])\.?m\.?$|^(\d{1,2})[:.]?(\d{2})$/.exec(typed);
        if (!m) return null;
        let hour = Number(m[1] ?? m[4]);
        const minute = Number(m[2] ?? m[5]);
        const meridiem = m[3];
        // A 12-hour marker needs a 12-hour hour: "13:00 PM" and "0:30 AM" are malformed, not guessed at (tasks.md P72-T7).
        if (meridiem && (hour < 1 || hour > 12)) return null;
        if (meridiem === "p" && hour < 12) hour += 12;
        if (meridiem === "a" && hour === 12) hour = 0;
        if (hour > 23 || minute > 59) return null;
        return formatIsoTime({ hour, minute });
    }
</script>

<script lang="ts">
    import { untrack } from "svelte";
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
    import { isRtl, logicalKey } from "./direction";
    import { afterFormReset } from "./after-form-reset";
    import { pickerKeyAvailable } from "./date-time-keys";

    let {
        class: className = "",
        label,
        messages: labels,
        mode = "date",
        value = $bindable(""),
        locale,
        calendar = "gregory",
        min,
        max,
        isDateDisabled,
        today: todayProp = undefined,
        firstDayOfWeek,
        minuteStep = 1,
        hour12,
        showWeekNumbers = false,
        shortcuts = [],
        confirmOnSelect,
        name = "date-time",
        timeZone = $bindable(""),
        timeZones,
        timeZoneLabels = {},
        onTimeZoneChange,
        inputId,
        describedBy,
        placeholder,
        disabled = false,
        readonly = false,
        required = false,
        formatValue,
        parseInput,
        children,
        onChange,
        onShortcut,
        onInvalidInput,
        ...restProps
    }: Props = $props();

    // `labels` is now `messages` (tasks.md P87-T5, P99-T17). Said before anything reads `messages`, which may be missing.
    untrack(() => warnRenamedProp("DateTimePicker", "labels", "messages", restProps));

    // $props.id() is the same on the server and in the browser, so the ids hydrate; a module-level counter ran on
    // across server requests while the browser started again at 1 (P86-T1).
    const instanceId = $props.id();
    const baseId = `date-time-picker-${instanceId}`;
    const dialogId = `${baseId}-dialog`;
    const tooltipId = `${baseId}-tooltip`;
    const periodId = `${baseId}-period`;
    const monthId = `${baseId}-month`;
    const yearId = `${baseId}-year`;
    const hourId = `${baseId}-hour`;
    const minuteId = `${baseId}-minute`;
    const meridiemId = `${baseId}-meridiem`;
    const statusId = `${baseId}-status`;
    const timeZoneId = `${baseId}-time-zone`;

    // Guarded: `Intl.supportedValuesOf` is ES2022 and absent from a few
    // older embedded runtimes; an empty select beats a throw at mount.
    const zoneOptions = $derived(
        timeZones ??
            (typeof Intl.supportedValuesOf === "function"
                ? Intl.supportedValuesOf("timeZone")
                : []),
    );
    const instructionsId = `${baseId}-instructions`;

    let open = $state(false);

    // Tooltip: shown while the pointer is over the button or the tooltip
    // itself (hoverable, WCAG 1.4.13) or while the button has keyboard
    // focus; Escape dismisses it without moving focus; never shown while
    // the popup is open, since the popup then explains the control.
    let hoverButton = $state(false);
    let hoverTooltip = $state(false);
    let focusButton = $state(false);
    let dismissed = $state(false);
    const tooltipVisible = $derived(
        !open && !dismissed && (hoverButton || hoverTooltip || focusButton),
    );

    function onButtonFocus(): void {
        // Keyboard focus only: a mouse click also focuses the button in
        // Chromium, and the tooltip should not stick after a click.
        try {
            focusButton = buttonEl?.matches(":focus-visible") ?? false;
        } catch {
            focusButton = true; // engine without :focus-visible — err towards showing
        }
    }

    // WCAG 1.4.13 "dismissable": a tooltip shown by pointer hover alone has
    // no focus on the button, so Escape must work wherever focus is. The
    // document listener exists only while the tooltip is visible and is
    // removed on hide/destroy ($effect cleanup). $effect never runs during
    // SSR. It neither prevents default, stops propagation, nor moves focus.
    $effect(() => {
        if (!tooltipVisible) return;
        const onDocumentKeydown = (event: KeyboardEvent): void => {
            if (event.key === "Escape" && pickerKeyAvailable(event)) dismissed = true;
        };
        document.addEventListener("keydown", onDocumentKeydown);
        return () => document.removeEventListener("keydown", onDocumentKeydown);
    });

    function onButtonKeydown(event: KeyboardEvent): void {
        if (event.key === "Escape" && pickerKeyAvailable(event) && tooltipVisible) dismissed = true;
    }

    /**
     * Text the user has typed but not yet resolved.
     *
     * `null` means "no pending edit, show the formatted value". An empty
     * string is a real state (the user cleared the field) and must not
     * collapse into `null`.
     */
    let edit = $state<{ text: string; checked: boolean } | null>(null);
    const typed = $derived(edit?.text ?? null);
    /**
     * What the form submits: the committed value, or the text being typed as it reads now. `null` when that text is refused:
     * nothing is submitted then, so a form that skips native validation cannot send the last committed date behind it
     * (tasks.md P98-T2).
     */
    const submitted = $derived(edit === null ? (value ?? "") : readTyped(edit.text));
    const invalid = $derived(edit?.checked === true && submitted === null);

    let rootEl: HTMLDivElement | undefined = $state();
    // A rejected typed edit fails native constraint validation, so the form will not submit the last committed date
    // behind it (tasks.md P72-T1). The message is labels.invalid, else the rejected text; Escape, a correction and a form
    // reset clear it.
    $effect(() => {
        const message = submitted === null ? labels.invalid || typed || "" : "";
        rootEl
            ?.querySelector<HTMLInputElement>(".date-time-picker-input")
            ?.setCustomValidity(message);
    });
    let buttonEl: HTMLButtonElement | undefined = $state();
    let dialogEl: HTMLDivElement | undefined = $state();
    let gridEl: HTMLTableElement | undefined = $state();

    /**
     * The element that opened the dialog, so close can return focus to it.
     *
     * The APG rule is "focus returns to the element that invoked the
     * dialog" — which is the trigger button on a click, but the *text
     * field* when the user pressed Alt+ArrowDown. Always refocusing the
     * button strands a keyboard user one Tab stop past where they were.
     */
    let openerEl: HTMLElement | null = null;

    /**
     * The pending selection, live only while the dialog is open.
     *
     * Kept separate from `value` so Cancel and Escape can genuinely revert.
     * A picker that writes through on every arrow key has no cancel — only
     * an undo the user has to perform by hand, from memory.
     */
    let pendingDate = $state("");
    let pendingTime = $state("");

    /**
     * The month on screen, seeded synchronously from `value`.
     *
     * Synchronously, not in an effect, so that server-rendered markup
     * shows the month of the supplied value rather than January 1970 — the
     * flicker a consumer avoids precisely by resolving `value` on the
     * server. Today is NOT read here: `new Date()` during render would
     * differ between a server and a client sitting on opposite sides of
     * midnight, which is a hydration mismatch. That one waits for the
     * effect.
     *
     * `untrack`ed on purpose: this is a one-shot read at construction, not
     * a subscription. `mode`/`value` changing later should not silently
     * re-seed the calendar out from under an open picker — that's what
     * makes it "initial".
     */
    const initialAnchor = untrack(
        () => parseIsoDate(splitValue(value ?? "", mode).date) ?? parseIsoDate(todayProp ?? ""),
    );

    // The month shown, named by the ISO date of its first day in `calendar`.
    let viewStart = $state(
        untrack(() =>
            initialAnchor
                ? calendarMonthStart(formatIsoDate(initialAnchor), calendar)
                : "1970-01-01",
        ),
    );

    /** The day the grid's roving tabindex sits on. */
    let cursor = $state(initialAnchor ? formatIsoDate(initialAnchor) : "");

    /**
     * Today, sampled at construction and refreshed whenever the dialog
     * opens. Not re-read per cell: the grid asks "is this today?" 42 times
     * a render, and a clock read per cell buys nothing over a clock read
     * per open.
     */
    let deviceToday = $state("");
    const today = $derived(todayProp ?? deviceToday);

    const committed = $derived(splitValue(value ?? "", mode));
    const weekStart = $derived((firstDayOfWeek ?? firstDayOfWeekFor(locale)) % 7);
    const commitOnDay = $derived(confirmOnSelect ?? mode === "date");
    const usesDate = $derived(mode !== "time");
    const usesTime = $derived(mode !== "date");
    const fieldId = $derived(inputId ?? `${baseId}-input`);

    /**
     * The host's current calendar day.
     *
     * Read through the *local* getters, because "today" is a wall-clock
     * question: someone in Auckland at 09:00 on the 5th is not having the
     * 4th, whatever UTC says.
     */
    function todayIso(): string {
        const now = new Date();
        return formatIsoDate({
            year: now.getFullYear(),
            month: now.getMonth() + 1,
            day: now.getDate(),
        });
    }

    // ---------------------------------------------------------------
    // Formatting — every visible string comes from Intl or from a prop
    // ---------------------------------------------------------------

    const clock12 = $derived(hour12 ?? localeUsesHour12(locale));

    /** Does this locale write times on a 12-hour clock? */
    function localeUsesHour12(loc?: string): boolean {
        try {
            const parts = new Intl.DateTimeFormat(loc, {
                hour: "numeric",
                timeZone: "UTC",
            }).formatToParts(new Date(Date.UTC(2021, 0, 1, 13)));
            return parts.some((p) => p.type === "dayPeriod");
        } catch {
            return false;
        }
    }

    /** The locale's own AM / PM strings, so neither is hardcoded. */
    function dayPeriodName(pm: boolean): string {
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

    function formatTimeForDisplay(isoTime: string): string {
        const parsed = parseIsoTime(isoTime);
        if (!parsed) return isoTime;
        try {
            return new Intl.DateTimeFormat(gregorian(locale), {
                hour: "2-digit",
                minute: "2-digit",
                hour12: clock12,
                timeZone: "UTC",
            }).format(new Date(Date.UTC(2021, 0, 1, parsed.hour, parsed.minute)));
        } catch {
            return isoTime;
        }
    }

    /** Render an ISO value the way this locale writes it. */
    function defaultFormat(isoValue: string): string {
        if (!isoValue) return "";
        const { date, time } = splitValue(isoValue, mode);
        const chunks: string[] = [];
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
                        new Date(
                            new Date(0).setUTCFullYear(parsed.year, parsed.month - 1, parsed.day),
                        ),
                    ),
                );
            } catch {
                chunks.push(date);
            }
        }
        if (time) chunks.push(formatTimeForDisplay(time));
        return chunks.join(" ");
    }

    /** The text shown in the field. A pending edit wins until resolved. */
    const display = $derived(typed !== null ? typed : (formatValue ?? defaultFormat)(value ?? ""));

    /**
     * `aria-describedby` for the field: the consumer's hint, plus — while
     * invalid, with `messages.invalid` supplied — the status region, for the
     * assistive technologies that read `aria-describedby` but not the
     * newer `aria-errormessage`.
     */
    const fieldDescribedBy = $derived(
        [describedBy, invalid && labels.invalid ? statusId : undefined].filter(Boolean).join(" ") ||
            undefined,
    );

    /** Accessible name for one day cell, e.g. "Sunday 1 March 2026". */
    function dayLabel(isoDate: string): string {
        const parsed = parseIsoDate(isoDate);
        if (!parsed) return isoDate;
        try {
            return new Intl.DateTimeFormat(calendarLocale(locale, calendar), {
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
    const periodText = $derived.by(() => {
        try {
            return new Intl.DateTimeFormat(calendarLocale(locale, calendar), {
                month: "long",
                year: "numeric",
                timeZone: "UTC",
            }).format(new Date(`${viewStart}T00:00:00Z`));
        } catch {
            return viewStart.slice(0, 7);
        }
    });

    /** Column headings, in this locale, starting on `weekStart`. */
    const weekdays = $derived.by(() => {
        const out: { short: string; long: string }[] = [];
        for (let i = 0; i < 7; i++) {
            // 2021-08-01 was a Sunday, so this walks the week from
            // whichever day the locale starts on.
            const d = new Date(Date.UTC(2021, 7, 1 + ((weekStart + i) % 7)));
            try {
                out.push({
                    short: new Intl.DateTimeFormat(gregorian(locale), {
                        weekday: "short",
                        timeZone: "UTC",
                    }).format(d),
                    long: new Intl.DateTimeFormat(gregorian(locale), {
                        weekday: "long",
                        timeZone: "UTC",
                    }).format(d),
                });
            } catch {
                out.push({ short: "", long: "" });
            }
        }
        return out;
    });

    const weeks = $derived(calendarMonthMatrix(viewStart, weekStart, calendar));
    /** The ISO week of a row. Its Thursday decides: a row that starts on Sunday starts in the week before. */
    const weekNumberOf = (week: string[]): number =>
        isoWeek(week.find((d) => weekdayOf(d) === 4) ?? week[0]);
    const viewEnd = $derived(calendarAddMonths(viewStart, 1, calendar));

    // ---------------------------------------------------------------
    // Selectability
    // ---------------------------------------------------------------

    function dayDisabled(isoDate: string): boolean {
        if (!withinRange(isoDate, min, max)) return true;
        return isDateDisabled?.(isoDate) === true;
    }

    /** `isoDate`, or the limit it is past. */
    function clampDay(isoDate: string): string {
        const limit = min && isoDate < min ? min : max && isoDate > max ? max : isoDate;
        return parseIsoDate(limit) ? limit : isoDate;
    }

    /**
     * The selectable day nearest to `isoDate`, or `""` when there is none within a year of it. No day is offered then:
     * Confirm must never commit one the calendar refuses (tasks.md P98-T3).
     */
    function nearestSelectable(isoDate: string): string {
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

    // ---------------------------------------------------------------
    // Open / close / commit
    // ---------------------------------------------------------------

    $effect(() => {
        if (!disabled && !readonly) return;
        edit = null;
        if (!open) return;
        const inside = dialogEl?.contains(document.activeElement);
        closeDialog(false);
        if (inside && !disabled)
            rootEl?.querySelector<HTMLInputElement>(".date-time-picker-input")?.focus();
    });

    function openDialog(): void {
        if (disabled || readonly) return;
        const active = document.activeElement;
        limitMessage = "";
        openerEl =
            active instanceof HTMLElement && rootEl?.contains(active) ? active : (buttonEl ?? null);
        deviceToday = todayIso();
        pendingDate = committed.date || nearestSelectable(today);
        pendingTime = committed.time || defaultTime();
        cursor = pendingDate || clampDay(today);
        const anchor = parseIsoDate(cursor);
        if (anchor) viewStart = calendarMonthStart(formatIsoDate(anchor), calendar);
        open = true;
        queueMicrotask(() => focusInitial());
    }

    /** Where an unset time starts: now, snapped down to the step. */
    function defaultTime(): string {
        if (!usesTime) return "";
        const now = new Date();
        const step = Math.max(1, minuteStep);
        return formatIsoTime({
            hour: now.getHours(),
            minute: Math.floor(now.getMinutes() / step) * step,
        });
    }

    /** Focus the grid cursor, or the first control when there is no grid. */
    function focusInitial(): void {
        if (!open) return;
        if (usesDate) {
            focusCursor();
            return;
        }
        focusables()[0]?.focus?.();
    }

    function closeDialog(refocus = true): void {
        if (!open) return;
        open = false;
        if (refocus) {
            const target = openerEl ?? buttonEl;
            queueMicrotask(() => target?.focus?.());
        }
    }

    // Form reset. The visible field uses a one-way `value`, so a reset blanked
    // it while `value` — and the hidden input the form submits — kept the date:
    // the field showed nothing and the form still sent the old value. Restore
    // the initial value instead, one tick later (after the browser has reset the
    // DOM) and not when the reset was cancelled. Like a native reset, it fires
    // no change callback.
    const initialValue = untrack(() => value);
    const initialTimeZone = untrack(() => timeZone);
    $effect(() => {
        const form = rootEl?.closest("form");
        if (!form) return;
        return afterFormReset(
            form,
            () => {
                closeDialog(false);
                edit = null;
                value = initialValue;
                timeZone = initialTimeZone;
                const field = rootEl?.querySelector<HTMLInputElement>(".date-time-picker-input");
                if (field) field.value = (formatValue ?? defaultFormat)(initialValue ?? "");
            },
            rootEl?.querySelector(".date-time-picker-input") ?? undefined,
        );
    });

    /**
     * The value a pending day and time make, or `""` when Confirm must not commit them. An incomplete datetime is not
     * committed: half a timestamp is not a smaller truth, it is a different one. Nor is a day that the limits or
     * `isDateDisabled` refuse now, which may be since it was chosen (tasks.md P98-T3). The value already committed stays.
     */
    function confirmable(date: string, time: string): string {
        const next = joinValue(date, time, mode);
        if (next && next !== value && usesDate && dayDisabled(date)) return "";
        return next;
    }

    /** Commit the pending selection to `value` and notify. */
    function commit(): void {
        if (disabled || readonly) return;
        const next = confirmable(pendingDate, pendingTime);
        if (!next) return;
        edit = null;
        if (next !== value) {
            value = next;
            onChange?.(next);
        }
        closeDialog();
    }

    function clear(): void {
        if (disabled || readonly) return;
        edit = null;
        if (value !== "") {
            value = "";
            onChange?.("");
        }
        closeDialog();
    }

    // ---------------------------------------------------------------
    // Grid navigation
    // ---------------------------------------------------------------

    /**
     * Move the cursor, paging the view when the target is off-screen.
     *
     * Disabled days are still reachable — the cursor lands on them and the
     * button is `disabled`, so arrowing across a blocked range works. A
     * move past `min` or `max` lands on the limit and says so. Refusing it
     * instead stranded the keyboard once the cursor was outside the window
     * (a value older than `min`, say), because every move was refused.
     */
    function moveCursor(requested: string): void {
        const next = landOn(requested);
        cursor = next;
        if (parseIsoDate(next)) viewStart = calendarMonthStart(next, calendar);
        queueMicrotask(() => focusCursor());
    }

    /** The limit last reached, in the consumer's words; emptied by the next move that stays inside. */
    let limitMessage = $state("");

    function announceLimit(limit: "min" | "max"): void {
        const date = limit === "min" ? min : max;
        limitMessage = (date && labels.rangeLimit?.(limit, date)) || "";
    }

    /** `isoDate`, or the limit it is past, announcing that limit. */
    function landOn(isoDate: string): string {
        limitMessage = "";
        if (min && isoDate < min) {
            announceLimit("min");
            return min;
        }
        if (max && isoDate > max) {
            announceLimit("max");
            return max;
        }
        return isoDate;
    }

    // Which step buttons can go no further. They stay focusable (aria-disabled), so reaching a limit never drops focus.
    const atMinMonth = $derived(!!min && viewStart <= min);
    const atMaxMonth = $derived(!!max && viewEnd > max);
    const atMinDay = $derived(!!min && !!cursor && cursor <= min);
    const atMaxDay = $derived(!!max && !!cursor && cursor >= max);

    function focusCursor(): void {
        if (!open) return;
        if (!dialogEl || !cursor) return;
        // An attribute selector, not `#id`: the id is not on this element,
        // and a value we generated as `YYYY-MM-DD` needs no escaping.
        const el = dialogEl.querySelector<HTMLElement>(`[data-date="${cursor}"]`);
        // Guard the METHODS, not only the element. jsdom implements no
        // `scrollIntoView`, and an unguarded call throws from inside a
        // keydown handler — where it stays invisible to a green suite.
        // This is the third time this shape has bitten these helpers.
        el?.focus?.();
        el?.scrollIntoView?.({ block: "nearest" });
    }

    function selectDay(isoDate: string): void {
        if (disabled || readonly) return;
        if (dayDisabled(isoDate)) return;
        pendingDate = isoDate;
        cursor = isoDate;
        if (commitOnDay) commit();
    }

    function shiftMonth(delta: number): void {
        // Refocus the cursor only when focus is already in the grid: grid
        // paging (PageUp/PageDown, or a browser that focused nothing on
        // click) must carry focus, or it dies with the unrendered cell —
        // but a header button must keep focus, or its user is yanked into
        // the grid after one activation and cannot page twice.
        const hadGridFocus = gridEl?.contains(document.activeElement) === true;
        // A button whose limit is already on screen stops there. A page key in the grid goes on to the limit itself.
        if (!hadGridFocus && (delta < 0 ? atMinMonth : atMaxMonth)) {
            announceLimit(delta < 0 ? "min" : "max");
            return;
        }
        showMonth(calendarAddMonths(viewStart, delta, calendar));
        if (hadGridFocus) queueMicrotask(() => focusCursor());
    }

    /**
     * Show the month starting on `start`, carrying the cursor into it rather than leaving the roving tabindex on a cell
     * that is no longer rendered, and never past `min` or `max`.
     */
    function showMonth(start: string): void {
        const day = parseIsoDate(cursor)
            ? Math.min(calendarDay(cursor, calendar), calendarMonthLength(start, calendar))
            : 1;
        cursor = landOn(addDays(start, day - 1));
        viewStart = calendarMonthStart(cursor, calendar);
    }

    // The month and year selects, in the picker's own calendar, limited by `min` and `max`. Nothing is worked out
    // until the dialog is open and their labels are given.

    /** How far the years go either side of the one shown, where `min` or `max` does not say. */
    const YEARS_EACH_WAY = 100;

    const yearStart = $derived(calendarYearStart(viewStart, calendar));

    function calendarText(isoDate: string, options: Intl.DateTimeFormatOptions): string {
        return new Intl.DateTimeFormat(calendarLocale(locale, calendar), {
            ...options,
            timeZone: "UTC",
        }).format(new Date(`${isoDate}T00:00:00Z`));
    }
    const monthName = (start: string): string => calendarText(start, { month: "long" });

    const monthOptions = $derived(
        open && labels.month
            ? calendarYearMonths(yearStart, calendar).map((start) => ({
                  value: start,
                  label: monthName(start),
                  disabled:
                      (!!max && start > max) ||
                      (!!min && calendarAddMonths(start, 1, calendar) <= min),
              }))
            : [],
    );

    const yearOptions = $derived.by(() => {
        if (!open || !labels.year) return [];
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
        return years.map((start) => ({
            value: start,
            label: calendarText(start, { year: "numeric" }),
        }));
    });

    /** The same month in another year: by name, because a leap year moves the numbers; by place when it has no such month. */
    function chooseYear(start: string): void {
        const months = calendarYearMonths(start, calendar);
        const place = calendarYearMonths(yearStart, calendar).indexOf(viewStart);
        const name = monthName(viewStart);
        showMonth(
            months.find((month) => monthName(month) === name) ??
                months[Math.min(place, months.length - 1)],
        );
    }

    function shiftYear(delta: number): void {
        shiftMonth(delta * 12);
    }

    /**
     * Week/day steps are the fine end of the header: unlike month/year,
     * which move the GRID and merely carry the cursor, these move the
     * pending day itself by ±7 / ±1 civil days and page the grid only
     * when the new day leaves the shown month. A step past `min` or
     * `max` lands on the limit, as an arrow key does; a step
     * onto a vetoed day moves the cursor — vetoed days are reachable, as
     * with the arrow keys — but leaves the pending selection where it
     * was. No commit even under `confirmOnSelect`: a step is navigation,
     * and a dialog that closed on every "next day" could not be stepped
     * twice.
     */
    function shiftDays(delta: number): void {
        const from = parseIsoDate(cursor) ? cursor : pendingDate;
        if (!from) return;
        if (delta < 0 ? atMinDay : atMaxDay) {
            announceLimit(delta < 0 ? "min" : "max");
            return;
        }
        const next = landOn(addDays(from, delta));
        const hadGridFocus = gridEl?.contains(document.activeElement) === true;
        if (parseIsoDate(next)) viewStart = calendarMonthStart(next, calendar);
        cursor = next;
        if (!dayDisabled(next)) pendingDate = next;
        if (hadGridFocus) queueMicrotask(() => focusCursor());
    }

    function onTimeZoneSelect(event: Event): void {
        if (disabled || readonly) {
            (event.currentTarget as HTMLSelectElement).value = timeZone;
            return;
        }
        timeZone = (event.currentTarget as HTMLSelectElement).value;
        onTimeZoneChange?.(timeZone);
    }

    function onGridKeydown(event: KeyboardEvent): void {
        if (!pickerKeyAvailable(event)) return;
        // ArrowLeft and ArrowRight are visual: in a right-to-left layout the next day is on the left.
        switch (logicalKey(event.key, isRtl(gridEl))) {
            case "ArrowLeft":
                event.preventDefault();
                moveCursor(addDays(cursor, -1));
                break;
            case "ArrowRight":
                event.preventDefault();
                moveCursor(addDays(cursor, 1));
                break;
            case "ArrowUp":
                event.preventDefault();
                moveCursor(addDays(cursor, -7));
                break;
            case "ArrowDown":
                event.preventDefault();
                moveCursor(addDays(cursor, 7));
                break;
            case "Home": {
                event.preventDefault();
                const offset = (weekdayOf(cursor) - weekStart + 7) % 7;
                moveCursor(addDays(cursor, -offset));
                break;
            }
            case "End": {
                event.preventDefault();
                const offset = (weekdayOf(cursor) - weekStart + 7) % 7;
                moveCursor(addDays(cursor, 6 - offset));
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
                selectDay(cursor);
                break;
        }
    }

    // ---------------------------------------------------------------
    // Dialog keys and the focus trap
    // ---------------------------------------------------------------

    /** Everything tabbable inside the dialog, in DOM order. */
    function focusables(): HTMLElement[] {
        if (!dialogEl) return [];
        return Array.from(
            dialogEl.querySelectorAll<HTMLElement>(
                'button:not([disabled]):not([tabindex="-1"]), select:not([disabled])',
            ),
        );
    }

    function onDialogKeydown(event: KeyboardEvent): void {
        if (!pickerKeyAvailable(event)) return;
        if (event.key === "Escape") {
            event.preventDefault();
            // Escape discards: `value` is untouched, so the field still
            // shows whatever was committed before the dialog opened.
            closeDialog();
            return;
        }
        if (event.key !== "Tab") return;

        // The trap. `aria-modal="true"` is a promise that focus cannot
        // reach the page behind the dialog, and it is a promise the browser
        // does not keep for us: an untrapped aria-modal dialog tells a
        // screen reader the rest of the page is inert while Tab quietly
        // walks into it. DHCW's picker declares aria-modal and traps
        // nothing, which is the bug this block exists to not have.
        //
        // Every Tab is moved here, not only those at the two ends: Safari's
        // Tab skips buttons, so it passed the last button without stopping
        // there and left the dialog.
        const all = focusables();
        if (all.length === 0) return;
        event.preventDefault();
        const step = event.shiftKey ? -1 : 1;
        let index = all.indexOf(document.activeElement as HTMLElement);
        if (index < 0 && event.shiftKey) index = 0;
        for (let i = 0; i < all.length; i++) {
            index = (index + step + all.length) % all.length;
            all[index].focus?.();
            // A control the app hides with CSS takes no focus: go on to the next.
            if (document.activeElement === all[index]) return;
        }
    }

    // ---------------------------------------------------------------
    // Text field
    // ---------------------------------------------------------------

    function onInput(event: Event): void {
        if (disabled || readonly) return;
        edit = { text: (event.currentTarget as HTMLInputElement).value, checked: false };
    }

    /** Default text parsing, per mode. */
    function parseTypedForMode(text: string): string | null {
        if (mode === "time") return parseTimeInput(text, locale);
        if (mode === "date") return parseDateInput(text, locale);
        // datetime: both halves, split by parseDateTimeInput (tasks.md P72-T7).
        return parseDateTimeInput(text, locale);
    }

    /** Typed text as an ISO value: `""` when blank, `null` when it is not a date and time this picker takes. */
    function readTyped(text: string): string | null {
        if (!text.trim()) return "";
        const parsed = parseInput ? parseInput(text) : parseTypedForMode(text);
        if (!parsed) return null;
        // Parseable but out of bounds has the same outcome as unparseable: the text stays put and the field is marked
        // invalid, rather than being silently snapped to some nearby legal date the user never typed.
        const { date } = splitValue(parsed, mode);
        return usesDate && date && dayDisabled(date) ? null : parsed;
    }

    /** Resolve typed text on blur or Enter. */
    function resolveTyped(): void {
        if (disabled || readonly) return;
        if (typed === null) return;
        const next = readTyped(typed);
        if (next === null) {
            edit = { text: typed, checked: true };
            onInvalidInput?.(typed);
            return;
        }
        edit = null;
        if (next !== value) {
            value = next;
            onChange?.(next);
        }
    }

    function onFieldKeydown(event: KeyboardEvent): void {
        // While an input method composes, its keys are its own: Enter confirms the characters, Escape drops them (P98-T12).
        if (!pickerKeyAvailable(event, true)) return;
        if (event.key === "Enter") {
            event.preventDefault();
            resolveTyped();
        } else if (event.key === "ArrowDown" && event.altKey) {
            // The platform convention for "open the picker" from a field,
            // matching <input type="date"> in every major browser.
            event.preventDefault();
            openDialog();
        } else if (event.key === "Escape" && typed !== null) {
            // Discard the pending edit and show the committed value again —
            // the same contract Escape has inside the dialog. Stops
            // propagating so a surrounding dialog does not also close on
            // what was, to the user, a text-editing keystroke. When no edit
            // is pending the key is left alone.
            event.preventDefault();
            event.stopPropagation();
            edit = null;
        }
    }

    // ---------------------------------------------------------------
    // Time selects
    // ---------------------------------------------------------------

    const pendingHour = $derived(parseIsoTime(pendingTime)?.hour ?? 0);
    const pendingMinute = $derived(parseIsoTime(pendingTime)?.minute ?? 0);

    /**
     * The hours offered.
     *
     * On a 12-hour clock this lists only the half of the day the meridiem
     * select is currently on, so the two controls together name exactly one
     * hour. Listing 1-12 once and letting the meridiem reinterpret it is
     * the same thing, but it makes "12 AM" ambiguous at precisely the point
     * where users already get it wrong.
     */
    const hourOptions = $derived.by(() => {
        const out: { value: number; label: string }[] = [];
        for (let h = 0; h < 24; h++) {
            if (clock12 && h < 12 !== pendingHour < 12) continue;
            out.push({
                value: h,
                label: clock12 ? String(((h + 11) % 12) + 1) : pad(h),
            });
        }
        return out;
    });

    const minuteOptions = $derived.by(() => {
        const out: number[] = [];
        for (let m = 0; m < 60; m += Math.max(1, minuteStep)) out.push(m);
        return out;
    });

    function setHour(hour: number): void {
        pendingTime = formatIsoTime({ hour, minute: pendingMinute });
    }

    function setMinute(minute: number): void {
        pendingTime = formatIsoTime({ hour: pendingHour, minute });
    }

    /** Cross between AM and PM without changing the minute of the hour. */
    function setMeridiem(pm: boolean): void {
        setHour((pendingHour % 12) + (pm ? 12 : 0));
    }

    // ---------------------------------------------------------------
    // Shortcuts
    // ---------------------------------------------------------------

    function applyShortcut(shortcut: DateTimeShortcut): void {
        if (disabled || readonly) return;
        const base = todayProp ?? todayIso();
        let target = shortcut.date ?? base;
        if (shortcut.days !== undefined) target = addDays(base, shortcut.days);
        else if (shortcut.months !== undefined) {
            target = addMonths(base, shortcut.months);
        }
        // A shortcut to a blocked date does nothing rather than landing
        // somewhere near it: "+4 weeks" that quietly means "+27 days"
        // is a booking error waiting to happen.
        if (dayDisabled(target)) return;

        pendingDate = target;
        cursor = target;
        if (parseIsoDate(target)) viewStart = calendarMonthStart(target, calendar);
        onShortcut?.(shortcut.id, target);
        if (commitOnDay) commit();
        else queueMicrotask(() => focusCursor());
    }

    // ---------------------------------------------------------------
    // First render
    // ---------------------------------------------------------------

    let initialised = false;
    $effect(() => {
        if (initialised) return;
        initialised = true;
        deviceToday = todayIso();
        const anchor = parseIsoDate(committed.date) ?? parseIsoDate(today);
        if (anchor) {
            viewStart = calendarMonthStart(formatIsoDate(anchor), calendar);
            cursor = formatIsoDate(anchor);
        }
    });
</script>

<svelte:document
    onclick={(event) => {
        if (!open) return;
        const target = event.target as Node | null;
        if (!target) return;
        // Anything outside the dialog closes it — including the component's
        // own text field. The dialog says aria-modal="true", and a modal
        // that stays open while the user edits the field behind it is
        // telling assistive technology one thing and doing another. The
        // trigger button is exempt because its own handler already toggles.
        if (dialogEl?.contains(target) || buttonEl?.contains(target)) return;
        closeDialog(false);
    }}
/>

<div
    bind:this={rootEl}
    class={`date-time-picker ${className}`.trim()}
    data-mode={mode}
    data-time-zone={timeZone || undefined}
    {...restProps}
>
    <input
        type="hidden"
        {name}
        value={submitted ?? value ?? ""}
        disabled={disabled || submitted === null}
    />
    {#if labels.timeZone}
        <input
            type="hidden"
            name={`${name}-time-zone`}
            value={timeZone}
            disabled={disabled || submitted === null}
        />
    {/if}

    <div class="date-time-picker-field">
        <input
            class="date-time-picker-input"
            id={fieldId}
            type="text"
            autocomplete="off"
            value={display}
            {placeholder}
            {disabled}
            {readonly}
            {required}
            aria-describedby={fieldDescribedBy}
            aria-invalid={invalid ? "true" : undefined}
            aria-errormessage={invalid && labels.invalid ? statusId : undefined}
            oninput={onInput}
            onblur={resolveTyped}
            onkeydown={onFieldKeydown}
        />

        <IconButton
            bind:ref={buttonEl}
            baseClass="date-time-picker-button"
            {label}
            aria-haspopup="dialog"
            aria-expanded={open}
            aria-controls={dialogId}
            disabled={disabled || readonly}
            onclick={() => {
                hoverButton = false;
                if (open) closeDialog();
                else openDialog();
            }}
            onkeydown={onButtonKeydown}
            onmouseenter={() => {
                hoverButton = true;
                dismissed = false;
            }}
            onmouseleave={() => {
                hoverButton = false;
            }}
            onfocus={onButtonFocus}
            onblur={() => {
                focusButton = false;
                dismissed = false;
            }}
        >
            {#if children}
                {@render children({ value: value ?? "", open, display })}
            {:else}
                <span
                    class="date-time-picker-icon"
                    aria-hidden="true">📅︎</span
                >
            {/if}
        </IconButton>

        <!-- Purely visual: the same text is already the button's aria-label,
             so it is not wired with aria-describedby (that would announce the
             name twice). -->
        <!-- svelte-ignore a11y_no_static_element_interactions -->
        <div
            class="date-time-picker-tooltip"
            role="tooltip"
            id={tooltipId}
            hidden={!tooltipVisible}
            onmouseenter={() => {
                hoverTooltip = true;
            }}
            onmouseleave={() => {
                hoverTooltip = false;
            }}
        >
            {label}
        </div>
    </div>

    {#if labels.invalid}
        <!-- Present in the DOM before it has content: a live region that
             appears at the same moment as its message is routinely not
             announced at all. Empty while the field is valid. -->
        <span
            class="date-time-picker-status"
            id={statusId}
            role="status"
        >
            {invalid ? labels.invalid : ""}
        </span>
    {/if}

    <div
        bind:this={dialogEl}
        class="date-time-picker-dialog"
        id={dialogId}
        role="dialog"
        aria-modal="true"
        aria-label={label}
        aria-describedby={labels.instructions ? instructionsId : undefined}
        tabindex="-1"
        hidden={!open}
        onkeydown={onDialogKeydown}
    >
        {#if labels.instructions}
            <!-- Spoken once when the dialog takes focus, via the dialog's
                 aria-describedby. Visible by default; a consumer who wants
                 it screen-reader-only hides it with their own CSS. -->
            <p
                class="date-time-picker-instructions"
                id={instructionsId}
            >
                {labels.instructions}
            </p>
        {/if}
        {#if usesDate}
            <div class="date-time-picker-header">
                <button
                    type="button"
                    class="date-time-picker-previous-year"
                    aria-label={labels.previousYear}
                    aria-disabled={atMinMonth ? "true" : undefined}
                    onclick={() => shiftYear(-1)}
                >
                    <span aria-hidden="true">&#171;</span>
                </button>
                <button
                    type="button"
                    class="date-time-picker-previous-month"
                    aria-label={labels.previousMonth}
                    aria-disabled={atMinMonth ? "true" : undefined}
                    onclick={() => shiftMonth(-1)}
                >
                    <span aria-hidden="true">&#8249;</span>
                </button>
                <button
                    type="button"
                    class="date-time-picker-previous-week"
                    aria-label={labels.previousWeek}
                    aria-disabled={atMinDay ? "true" : undefined}
                    onclick={() => shiftDays(-7)}
                >
                    <span aria-hidden="true">&#8249;&#8249;</span>
                </button>
                <button
                    type="button"
                    class="date-time-picker-previous-day"
                    aria-label={labels.previousDay}
                    aria-disabled={atMinDay ? "true" : undefined}
                    onclick={() => shiftDays(-1)}
                >
                    <span aria-hidden="true">&#8249;</span>
                </button>

                <!-- Polite, not assertive: paging months is the visible
                     result of the user's own keypress, so it should reach a
                     screen reader without interrupting anything. -->
                <span
                    class="date-time-picker-period"
                    id={periodId}
                    aria-live="polite"
                >
                    {periodText}
                </span>

                <button
                    type="button"
                    class="date-time-picker-next-day"
                    aria-label={labels.nextDay}
                    aria-disabled={atMaxDay ? "true" : undefined}
                    onclick={() => shiftDays(1)}
                >
                    <span aria-hidden="true">&#8250;</span>
                </button>
                <button
                    type="button"
                    class="date-time-picker-next-week"
                    aria-label={labels.nextWeek}
                    aria-disabled={atMaxDay ? "true" : undefined}
                    onclick={() => shiftDays(7)}
                >
                    <span aria-hidden="true">&#8250;&#8250;</span>
                </button>
                <button
                    type="button"
                    class="date-time-picker-next-month"
                    aria-label={labels.nextMonth}
                    aria-disabled={atMaxMonth ? "true" : undefined}
                    onclick={() => shiftMonth(1)}
                >
                    <span aria-hidden="true">&#8250;</span>
                </button>
                <button
                    type="button"
                    class="date-time-picker-next-year"
                    aria-label={labels.nextYear}
                    aria-disabled={atMaxMonth ? "true" : undefined}
                    onclick={() => shiftYear(1)}
                >
                    <span aria-hidden="true">&#187;</span>
                </button>
            </div>

            <!-- Before the grid, so the zone is chosen before the instant.
                 The empty first option is the "no zone" state: the picker
                 never guesses one from the runtime. -->
            {#if labels.timeZone}
                <div class="date-time-picker-time-zone">
                    <label
                        class="date-time-picker-time-zone-label"
                        for={timeZoneId}
                    >
                        {labels.timeZone}
                    </label>
                    <select
                        class="date-time-picker-time-zone-select"
                        id={timeZoneId}
                        value={timeZone}
                        onchange={onTimeZoneSelect}
                    >
                        <option value=""></option>
                        {#each zoneOptions as zone (zone)}
                            <option value={zone}>{timeZoneLabels[zone] ?? zone}</option>
                        {/each}
                    </select>
                </div>
            {/if}

            {#if labels.month || labels.year}
                <div class="date-time-picker-month-year">
                    {#if labels.month}
                        <label
                            class="date-time-picker-month-year-label"
                            for={monthId}
                        >
                            {labels.month}
                        </label>
                        <select
                            class="date-time-picker-month-select"
                            id={monthId}
                            bind:value={() => viewStart, (start) => showMonth(start)}
                        >
                            {#each monthOptions as option (option.value)}
                                <option
                                    value={option.value}
                                    disabled={option.disabled}>{option.label}</option
                                >
                            {/each}
                        </select>
                    {/if}
                    {#if labels.year}
                        <label
                            class="date-time-picker-month-year-label"
                            for={yearId}
                        >
                            {labels.year}
                        </label>
                        <select
                            class="date-time-picker-year-select"
                            id={yearId}
                            bind:value={() => yearStart, (start) => chooseYear(start)}
                        >
                            {#each yearOptions as option (option.value)}
                                <option value={option.value}>{option.label}</option>
                            {/each}
                        </select>
                    {/if}
                </div>
            {/if}

            <!-- The grid owns its own keyboard contract, which is why the
                 handler sits on the table rather than on each of 42 cells. -->
            <!-- svelte-ignore a11y_no_noninteractive_element_interactions -->
            <table
                bind:this={gridEl}
                class="date-time-picker-calendar"
                role="grid"
                aria-labelledby={periodId}
                onkeydown={onGridKeydown}
            >
                <thead>
                    <tr>
                        {#if showWeekNumbers}
                            <th
                                class="date-time-picker-week-heading"
                                scope="col"
                                abbr={labels.week}
                            >
                                {labels.week}
                            </th>
                        {/if}
                        {#each weekdays as weekday, i (i)}
                            <!-- `abbr` carries the full weekday name, so a
                                 screen reader announcing the column says
                                 "Monday" where the eye reads "Mo". -->
                            <th
                                class="date-time-picker-weekday"
                                scope="col"
                                abbr={weekday.long}
                            >
                                {weekday.short}
                            </th>
                        {/each}
                    </tr>
                </thead>
                <tbody>
                    {#each weeks as week (week[0])}
                        <tr>
                            {#if showWeekNumbers}
                                <th
                                    class="date-time-picker-week"
                                    scope="row"
                                    aria-label={labels.weekNumber?.(weekNumberOf(week))}
                                >
                                    {weekNumberOf(week)}
                                </th>
                            {/if}
                            {#each week as isoDate (isoDate)}
                                {@const parsed = parseIsoDate(isoDate)}
                                {@const isToday = isoDate === today}
                                {@const isSelected = isoDate === pendingDate}
                                {@const isDisabled = dayDisabled(isoDate)}
                                <td
                                    role="gridcell"
                                    aria-selected={isSelected}
                                >
                                    <!-- aria-disabled, not `disabled`: a
                                         vetoed day must stay focusable so
                                         the roving cursor can land on it
                                         and a screen reader can announce
                                         it as unavailable. A `disabled`
                                         button refuses focus, and arrowing
                                         across a blocked week goes silent
                                         while the visible focus stays
                                         behind. Activation is refused in
                                         `selectDay` instead. -->
                                    <button
                                        type="button"
                                        class="date-time-picker-day"
                                        data-date={isoDate}
                                        data-outside={isoDate < viewStart || isoDate >= viewEnd
                                            ? ""
                                            : undefined}
                                        data-today={isToday ? "" : undefined}
                                        data-selected={isSelected ? "" : undefined}
                                        data-disabled={isDisabled ? "" : undefined}
                                        tabindex={isoDate === cursor ? 0 : -1}
                                        aria-label={dayLabel(isoDate)}
                                        aria-current={isToday ? "date" : undefined}
                                        aria-disabled={isDisabled ? "true" : undefined}
                                        onclick={() => selectDay(isoDate)}
                                    >
                                        {parsed ? calendarDay(isoDate, calendar) : ""}
                                    </button>
                                </td>
                            {/each}
                        </tr>
                    {/each}
                </tbody>
            </table>

            {#if labels.rangeLimit}
                <!-- In the DOM before it has text, so the first limit is announced; inside the dialog, because a screen
                     reader does not hear what is outside a modal one. -->
                <p
                    class="date-time-picker-limit"
                    role="status"
                >
                    {limitMessage}
                </p>
            {/if}
        {/if}

        {#if usesTime}
            <div class="date-time-picker-time">
                <label
                    class="date-time-picker-time-label"
                    for={hourId}
                >
                    {labels.hour}
                </label>
                <select
                    class="date-time-picker-hour"
                    id={hourId}
                    value={pendingHour}
                    onchange={(event) => setHour(Number(event.currentTarget.value))}
                >
                    {#each hourOptions as option (option.value)}
                        <option value={option.value}>{option.label}</option>
                    {/each}
                </select>

                <label
                    class="date-time-picker-time-label"
                    for={minuteId}
                >
                    {labels.minute}
                </label>
                <select
                    class="date-time-picker-minute"
                    id={minuteId}
                    value={pendingMinute}
                    onchange={(event) => setMinute(Number(event.currentTarget.value))}
                >
                    {#each minuteOptions as minute (minute)}
                        <option value={minute}>{pad(minute)}</option>
                    {/each}
                </select>

                {#if clock12}
                    <label
                        class="date-time-picker-time-label"
                        for={meridiemId}
                    >
                        {labels.meridiem}
                    </label>
                    <select
                        class="date-time-picker-meridiem"
                        id={meridiemId}
                        value={pendingHour >= 12 ? "pm" : "am"}
                        onchange={(event) => setMeridiem(event.currentTarget.value === "pm")}
                    >
                        <!-- Stable values, localised labels: the visible
                             text is the locale's own day-period name. -->
                        <option value="am">{dayPeriodName(false)}</option>
                        <option value="pm">{dayPeriodName(true)}</option>
                    </select>
                {/if}
            </div>
        {/if}

        {#if shortcuts.length > 0}
            <div class="date-time-picker-shortcuts">
                {#each shortcuts as shortcut (shortcut.id)}
                    <button
                        type="button"
                        class="date-time-picker-shortcut"
                        data-shortcut-id={shortcut.id}
                        onclick={() => applyShortcut(shortcut)}
                    >
                        {shortcut.label}
                    </button>
                {/each}
            </div>
        {/if}

        <div class="date-time-picker-footer">
            {#if labels.clear}
                <button
                    type="button"
                    class="date-time-picker-clear"
                    onclick={clear}
                >
                    {labels.clear}
                </button>
            {/if}
            <button
                type="button"
                class="date-time-picker-cancel"
                onclick={() => closeDialog()}
            >
                {labels.cancel}
            </button>
            <button
                type="button"
                class="date-time-picker-confirm"
                aria-disabled={open && !confirmable(pendingDate, pendingTime) ? "true" : undefined}
                onclick={commit}
            >
                {labels.confirm}
            </button>
        </div>
    </div>
</div>
