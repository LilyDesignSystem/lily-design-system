<script lang="ts">
/**
 * Default button glyph: U+1F4C5 CALENDAR, followed by U+FE0E VARIATION
 * SELECTOR-15 to request text (monochrome) presentation.
 *
 * Same construction as locale-picker's globe. The variation selector is a
 * hint, not a guarantee — several platforms ignore it and render the emoji
 * anyway — but where it is honoured the glyph inherits the page's text
 * colour and stops looking like a sticker among the siblings' ◑, "A" and
 * ➤. Written as an escape, never as a bare character: a variation
 * selector has no visual form at all, so a bare one is invisible in an
 * editor and trivially lost to a careless edit.
 */
export const CALENDAR = "📅︎";

/** One quick-pick button in the dialog. */
export type DateTimeShortcut = {
    /** Stable identifier, passed back with the `shortcut` event. */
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
 * two or three strings; this one needs ten, and ten flat props is a call
 * site nobody can read. One object also maps cleanly onto a translation
 * bundle, which is how these strings actually arrive.
 *
 * The four navigation labels and the two footer labels are required: they
 * name buttons that always render, and a button whose accessible name we
 * invented in English is precisely the defect this package exists to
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

/** Arguments passed to the default scoped slot (the button glyph). */
export type SlotArgs = {
    /** The committed value, in ISO form. */
    value: string;
    /** Is the dialog open? */
    open: boolean;
    /** The value as the user sees it in the field. */
    display: string;
};

/** Alias matching the canonical Svelte helper's type name. */
export type ChildArgs = SlotArgs;

/** Public props for DateTimePicker. See `spec/index.md` §4 for the contract. */
export type Props = {
    /** Accessible name for the trigger button and the dialog. */
    label: string;
    /** Every other user-facing string. */
    labels: DateTimePickerLabels;
    /** What to collect: a date, a time, or both. */
    mode?: DateTimeMode;
    /** ISO value: `YYYY-MM-DD`, `HH:MM`, or `YYYY-MM-DDTHH:MM`. Two-way bindable via v-model:value. */
    value?: string;
    /** BCP 47 tag driving month names, weekday names and first weekday. */
    locale?: string;
    /** CLDR calendar for the day grid, such as `persian`. Default `gregory`. The value stays ISO. */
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
     * Two-way bindable via `v-model:timeZone`, matching `value`. Rides
     * its own hidden input `{name}-time-zone` and is reflected as
     * `data-time-zone` on the root. It is metadata about WHERE the civil
     * value applies, not part of the value — converting to an instant
     * stays the consumer's job. Never guessed from the runtime: the
     * picker no more picks a zone than `locale-picker` picks a locale.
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
    /** Extra CSS class on the root. */
    class?: string;
};

let uid = 0;
/** Stable per-instance id prefix; SSR-safe (no Math.random / Date.now). */
export function nextDateTimePickerId(): string {
    uid += 1;
    return `date-time-picker-${uid}`;
}
</script>

<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import { IconButton } from "@lilydesignsystem/vue-headless";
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
} from "./civil-date";
// Only the trigger button composes a headless primitive here. Vue's
// headless `Dialog` renders `v-if="open"<dialog ...>` — the element is
// unmounted on close, which would invalidate `dialogEl` and every ref
// this component keeps across opens, and it changes the documented
// markup contract (`:hidden="open ? undefined : true"`, element always
// present) to "absent when closed". This element is a
// `<div role="dialog">` drawn beside its field, so its own focus trap
// keeps what `aria-modal="true"` promises (see the code below); `Dialog`
// keeps it with `showModal()`, which centres the dialog in the top
// layer. The calendar grid is bespoke civil-date business logic
// with no generic headless equivalent to compose.

const props = withDefaults(defineProps<Props>(), {
    mode: "date",
    value: "",
    locale: undefined,
    calendar: "gregory",
    min: undefined,
    max: undefined,
    isDateDisabled: undefined,
    today: undefined,
    firstDayOfWeek: undefined,
    minuteStep: 1,
    hour12: undefined,
    showWeekNumbers: false,
    shortcuts: () => [],
    confirmOnSelect: undefined,
    name: "date-time",
    timeZone: "",
    timeZones: undefined,
    timeZoneLabels: () => ({}),
    inputId: undefined,
    describedBy: undefined,
    placeholder: undefined,
    disabled: false,
    readonly: false,
    required: false,
    formatValue: undefined,
    parseInput: undefined,
    class: "",
});

// The Svelte canonical takes `onChange` / `onShortcut` / `onInvalidInput`
// callback props; the Vue idiom for the same contract is emitted events,
// the same way `share-picker`'s `onShare` maps to `@share`. `value` is
// two-way bindable via `v-model:value`, matching `theme-picker` and
// `locale-picker`.
const emit = defineEmits<{
    (event: "update:value", value: string): void;
    (event: "change", value: string): void;
    (event: "update:timeZone", timeZone: string): void;
    (event: "shortcut", id: string, isoDate: string): void;
    (event: "invalidInput", text: string): void;
}>();

const baseId = nextDateTimePickerId();
const dialogId = `${baseId}-dialog`;
const periodId = `${baseId}-period`;
const monthId = `${baseId}-month`;
const yearId = `${baseId}-year`;
const hourId = `${baseId}-hour`;
const minuteId = `${baseId}-minute`;
const meridiemId = `${baseId}-meridiem`;
const statusId = `${baseId}-status`;
const timeZoneId = `${baseId}-time-zone`;
const instructionsId = `${baseId}-instructions`;

const open = ref(false);

const tooltipId = `${baseId}-tooltip`;

// Tooltip: shown while the pointer is over the button or the tooltip
// itself (hoverable, WCAG 1.4.13) or while the button has keyboard focus;
// Escape dismisses it without moving focus; never shown while the popup is
// open, since the popup then explains the control.
const hoverButton = ref(false);
const hoverTooltip = ref(false);
const focusButton = ref(false);
const dismissed = ref(false);
const tooltipVisible = computed(
    () =>
        !open.value &&
        !dismissed.value &&
        (hoverButton.value || hoverTooltip.value || focusButton.value),
);

function onTooltipButtonEnter(): void {
    hoverButton.value = true;
    dismissed.value = false;
}

function onTooltipButtonLeave(): void {
    hoverButton.value = false;
}

function onTooltipButtonFocus(event: FocusEvent): void {
    // Keyboard focus only: a mouse click also focuses the button in
    // Chromium, and the tooltip should not stick after a click.
    try {
        focusButton.value = (event.currentTarget as HTMLElement).matches(":focus-visible");
    } catch {
        focusButton.value = true; // engine without :focus-visible, err towards showing
    }
}

function onTooltipButtonBlur(): void {
    focusButton.value = false;
    dismissed.value = false;
}

function onTooltipKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && pickerKeyAvailable(event) && tooltipVisible.value)
        dismissed.value = true;
}

// WCAG 1.4.13: while the tooltip is visible, Escape dismisses it wherever
// focus is (hover alone leaves focus elsewhere). The document listener
// exists only while visible; never preventDefault/stopPropagation, no
// focus move. SSR-safe: watch callbacks run client-side only.
function onTooltipDocumentKeydown(event: KeyboardEvent): void {
    if (event.key === "Escape" && pickerKeyAvailable(event)) dismissed.value = true;
}
let tooltipDocListening = false;
function setTooltipDocListener(on: boolean): void {
    if (typeof document === "undefined" || on === tooltipDocListening) return;
    tooltipDocListening = on;
    if (on) document.addEventListener("keydown", onTooltipDocumentKeydown);
    else document.removeEventListener("keydown", onTooltipDocumentKeydown);
}
watch(tooltipVisible, (visible) => setTooltipDocListener(visible), { flush: "sync" });
onBeforeUnmount(() => setTooltipDocListener(false));

/**
 * Internal source of truth for the committed value, so the control works
 * both controlled (consumer drives `v-model:value`) and uncontrolled (no
 * binding at all). Mirrors `locale-picker` / `theme-picker`.
 */
const current = ref(props.value ?? "");

/**
 * Text the user has typed but not yet resolved.
 *
 * `null` means "no pending edit, show the formatted value". An empty
 * string is a real state (the user cleared the field) and must not
 * collapse into `null`.
 */
const edit = ref<{ text: string; checked: boolean } | null>(null);
const typed = computed(() => edit.value?.text ?? null);
// Re-evaluate the text against current limits, locale, parser and veto (P98-T2).
const submitted = computed(() =>
    edit.value === null ? current.value : readTyped(edit.value.text),
);
const invalid = computed(() => edit.value?.checked === true && submitted.value === null);
const rootEl = ref<HTMLDivElement | null>(null);
// A rejected typed edit fails native constraint validation, so the form will not submit the last committed date behind
// it (tasks.md P72-T1). The message is labels.invalid, else the rejected text; Escape, a correction and a form reset
// clear it.
watch(
    () =>
        [
            rootEl.value,
            submitted.value === null ? props.labels.invalid || typed.value || "" : "",
        ] as const,
    ([root, message]) => {
        root?.querySelector<HTMLInputElement>(".date-time-picker-input")?.setCustomValidity(
            message,
        );
    },
    { flush: "post", immediate: true },
);
// IconButton is a composition: a template ref on it resolves to
// whatever it defineExpose (`{ el }`), not the raw DOM node.
const buttonEl = ref<{ el?: HTMLButtonElement } | null>(null);
const dialogEl = ref<HTMLDivElement | null>(null);
const gridEl = ref<HTMLTableElement | null>(null);

/**
 * The element that opened the dialog, so close can return focus to it.
 *
 * The APG rule is "focus returns to the element that invoked the
 * dialog" — which is the trigger button on a click, but the *text
 * field* when the user pressed Alt+ArrowDown. Always refocusing the
 * button strands a keyboard user one Tab stop past where they were.
 * A plain variable, not a ref: nothing renders from it.
 */
let openerEl: HTMLElement | null = null;

/**
 * The pending selection, live only while the dialog is open.
 *
 * Kept separate from `value` so Cancel and Escape can genuinely revert. A
 * picker that writes through on every arrow key has no cancel — only an
 * undo the user has to perform by hand, from memory.
 */
const pendingDate = ref("");

/**
 * `Intl.supportedValuesOf` is ES2022; this package's `lib` target is
 * ES2020 (a build-wide setting, not worth widening for one call), so the
 * lookup goes through an explicit cast rather than a direct reference.
 * Guarded at runtime too: an empty select beats a throw at mount on an
 * older embedded runtime that lacks the method entirely.
 */
function supportedTimeZones(): string[] {
    const supportedValuesOf = (Intl as unknown as { supportedValuesOf?: (key: string) => string[] })
        .supportedValuesOf;
    return typeof supportedValuesOf === "function" ? supportedValuesOf("timeZone") : [];
}

const zoneOptions = computed(() => props.timeZones ?? supportedTimeZones());
const pendingTime = ref("");

watch(
    () => props.value,
    (next) => {
        if (next !== undefined && next !== current.value) current.value = next;
    },
);

/** Same internal-source-of-truth idiom as `current`, for the time zone. */
const currentZone = ref(props.timeZone ?? "");

watch(
    () => props.timeZone,
    (next) => {
        if (next !== undefined && next !== currentZone.value) currentZone.value = next;
    },
);

/**
 * The month on screen, seeded synchronously from `value`.
 *
 * Synchronously, not in an effect, so that server-rendered markup shows
 * the month of the supplied value rather than January 1970 — the flicker
 * a consumer avoids precisely by resolving `value` on the server. Today
 * is NOT read here: `new Date()` at setup time would differ between a
 * server and a client sitting on opposite sides of midnight, which is a
 * hydration mismatch. That one waits for `onMounted`.
 */
const initialAnchor =
    parseIsoDate(splitValue(props.value ?? "", props.mode ?? "date").date) ??
    parseIsoDate(props.today ?? "");

const viewStart = ref(
    initialAnchor ? calendarMonthStart(formatIsoDate(initialAnchor), props.calendar) : "1970-01-01",
);

/** The day the grid's roving tabindex sits on. */
const cursor = ref(initialAnchor ? formatIsoDate(initialAnchor) : "");

/**
 * Today, sampled at mount and refreshed whenever the dialog opens. Not
 * re-read per cell: the grid asks "is this today?" 42 times a render, and
 * a clock read per cell buys nothing over a clock read per open.
 */
const deviceToday = ref("");
const today = computed(() => props.today ?? deviceToday.value);

const committed = computed(() => splitValue(current.value ?? "", props.mode ?? "date"));
const weekStart = computed(() => (props.firstDayOfWeek ?? firstDayOfWeekFor(props.locale)) % 7);
const commitOnDay = computed(() => props.confirmOnSelect ?? (props.mode ?? "date") === "date");
const usesDate = computed(() => (props.mode ?? "date") !== "time");
const usesTime = computed(() => (props.mode ?? "date") !== "date");
const fieldId = computed(() => props.inputId ?? `${baseId}-input`);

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

const clock12 = computed(() => props.hour12 ?? localeUsesHour12(props.locale));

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
        const parts = new Intl.DateTimeFormat(gregorian(props.locale), {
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
        return new Intl.DateTimeFormat(gregorian(props.locale), {
            hour: "2-digit",
            minute: "2-digit",
            hour12: clock12.value,
            timeZone: "UTC",
        }).format(new Date(Date.UTC(2021, 0, 1, parsed.hour, parsed.minute)));
    } catch {
        return isoTime;
    }
}

/** Render an ISO value the way this locale writes it. */
function defaultFormat(isoValue: string): string {
    if (!isoValue) return "";
    const { date, time } = splitValue(isoValue, props.mode ?? "date");
    const chunks: string[] = [];
    const parsed = date ? parseIsoDate(date) : null;
    if (parsed) {
        try {
            chunks.push(
                new Intl.DateTimeFormat(gregorian(props.locale), {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                    timeZone: "UTC",
                }).format(
                    new Date(new Date(0).setUTCFullYear(parsed.year, parsed.month - 1, parsed.day)),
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
const display = computed(() =>
    typed.value !== null ? typed.value : (props.formatValue ?? defaultFormat)(current.value ?? ""),
);

/**
 * `aria-describedby` for the field: the consumer's hint, plus — while
 * invalid, with `labels.invalid` supplied — the status region, for the
 * assistive technologies that read `aria-describedby` but not the
 * newer `aria-errormessage`.
 */
const fieldDescribedBy = computed(
    () =>
        [props.describedBy, invalid.value && props.labels.invalid ? statusId : undefined]
            .filter(Boolean)
            .join(" ") || undefined,
);

/** Accessible name for one day cell, e.g. "Sunday 1 March 2026". */
function dayLabel(isoDate: string): string {
    const parsed = parseIsoDate(isoDate);
    if (!parsed) return isoDate;
    try {
        return new Intl.DateTimeFormat(calendarLocale(props.locale, props.calendar), {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric",
            timeZone: "UTC",
        }).format(new Date(new Date(0).setUTCFullYear(parsed.year, parsed.month - 1, parsed.day)));
    } catch {
        return isoDate;
    }
}

/** The "March 2026" heading. */
const periodText = computed(() => {
    try {
        return new Intl.DateTimeFormat(calendarLocale(props.locale, props.calendar), {
            month: "long",
            year: "numeric",
            timeZone: "UTC",
        }).format(new Date(`${viewStart.value}T00:00:00Z`));
    } catch {
        return viewStart.value.slice(0, 7);
    }
});

/** Column headings, in this locale, starting on `weekStart`. */
const weekdays = computed(() => {
    const out: { short: string; long: string }[] = [];
    for (let i = 0; i < 7; i++) {
        // 2021-08-01 was a Sunday, so this walks the week from whichever
        // day the locale starts on.
        const d = new Date(Date.UTC(2021, 7, 1 + ((weekStart.value + i) % 7)));
        try {
            out.push({
                short: new Intl.DateTimeFormat(gregorian(props.locale), {
                    weekday: "short",
                    timeZone: "UTC",
                }).format(d),
                long: new Intl.DateTimeFormat(gregorian(props.locale), {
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

const weeks = computed(() => calendarMonthMatrix(viewStart.value, weekStart.value, props.calendar));
/** The ISO week of a row. Its Thursday decides: a row that starts on Sunday starts in the week before. */
const weekNumberOf = (week: string[]): number =>
    isoWeek(week.find((d) => weekdayOf(d) === 4) ?? week[0]);
const viewEnd = computed(() => calendarAddMonths(viewStart.value, 1, props.calendar));

// ---------------------------------------------------------------
// Selectability
// ---------------------------------------------------------------

function dayDisabled(isoDate: string): boolean {
    if (!withinRange(isoDate, props.min, props.max)) return true;
    return props.isDateDisabled?.(isoDate) === true;
}

/** `isoDate`, or the limit it is past. */
function clampDay(isoDate: string): string {
    const limit =
        props.min && isoDate < props.min
            ? props.min
            : props.max && isoDate > props.max
              ? props.max
              : isoDate;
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

watch(
    () => props.disabled || props.readonly,
    (locked) => {
        if (!locked) return;
        edit.value = null;
        if (!open.value) return;
        const inside = dialogEl.value?.contains(document.activeElement);
        void closeDialog(false);
        if (inside && !props.disabled)
            rootEl.value?.querySelector<HTMLInputElement>(".date-time-picker-input")?.focus();
    },
);

async function openDialog(): Promise<void> {
    if (props.disabled || props.readonly) return;
    const active = document.activeElement;
    limitMessage.value = "";
    openerEl =
        active instanceof HTMLElement && rootEl.value?.contains(active)
            ? active
            : (buttonEl.value?.el ?? null);
    deviceToday.value = todayIso();
    pendingDate.value = committed.value.date || nearestSelectable(today.value);
    pendingTime.value = committed.value.time || defaultTime();
    cursor.value = pendingDate.value || clampDay(today.value);
    const anchor = parseIsoDate(cursor.value);
    if (anchor) {
        viewStart.value = calendarMonthStart(formatIsoDate(anchor), props.calendar);
    }
    open.value = true;
    // A `hidden` element cannot take focus until the DOM has flushed.
    await nextTick();
    focusInitial();
}

/** Where an unset time starts: now, snapped down to the step. */
function defaultTime(): string {
    if (!usesTime.value) return "";
    const now = new Date();
    const step = Math.max(1, props.minuteStep ?? 1);
    return formatIsoTime({
        hour: now.getHours(),
        minute: Math.floor(now.getMinutes() / step) * step,
    });
}

/** Focus the grid cursor, or the first control when there is no grid. */
function focusInitial(): void {
    if (!open.value) return;
    if (usesDate.value) {
        focusCursor();
        return;
    }
    focusables()[0]?.focus?.();
}

async function closeDialog(refocus = true): Promise<void> {
    if (!open.value) return;
    open.value = false;
    if (refocus) {
        // Return focus to whichever element opened the dialog — the text
        // field after Alt+ArrowDown, the trigger button after a click —
        // per the APG dialog rule, falling back to the button.
        const target = openerEl ?? buttonEl.value?.el;
        await nextTick();
        target?.focus?.();
    }
}

/**
 * The value a pending day and time make, or `""` when Confirm must not commit them. An incomplete datetime is not
 * committed: half a timestamp is not a smaller truth, it is a different one. Nor is a day that the limits or
 * `isDateDisabled` refuse now, which may be since it was chosen (tasks.md P98-T3). The value already committed stays.
 */
function confirmable(date: string, time: string): string {
    const next = joinValue(date, time, props.mode ?? "date");
    if (next && next !== current.value && usesDate.value && dayDisabled(date)) return "";
    return next;
}

/** Commit the pending selection to `value` and notify. */
function commit(): void {
    if (props.disabled || props.readonly) return;
    const next = confirmable(pendingDate.value, pendingTime.value);
    if (!next) return;
    edit.value = null;
    if (next !== current.value) {
        current.value = next;
        emit("update:value", next);
        emit("change", next);
    }
    void closeDialog();
}

function clear(): void {
    if (props.disabled || props.readonly) return;
    edit.value = null;
    if (current.value !== "") {
        current.value = "";
        emit("update:value", "");
        emit("change", "");
    }
    void closeDialog();
}

// ---------------------------------------------------------------
// Grid navigation
// ---------------------------------------------------------------

/**
 * Move the cursor, paging the view when the target is off-screen.
 *
 * Disabled days are still reachable — the cursor lands on them and the
 * button is `aria-disabled` (never the `disabled` attribute, so it can
 * take real focus), so arrowing across a blocked range works. A move past
 * `min` or `max` lands on the limit and says so. Refusing it instead
 * stranded the keyboard once the cursor was outside the window (a value
 * older than `min`, say), because every move was refused.
 */
async function moveCursor(requested: string): Promise<void> {
    const next = landOn(requested);
    cursor.value = next;
    if (parseIsoDate(next)) viewStart.value = calendarMonthStart(next, props.calendar);
    await nextTick();
    focusCursor();
}

/** The limit last reached, in the consumer's words; emptied by the next move that stays inside. */
const limitMessage = ref("");

function announceLimit(limit: "min" | "max"): void {
    const date = limit === "min" ? props.min : props.max;
    limitMessage.value = (date && props.labels.rangeLimit?.(limit, date)) || "";
}

/** `isoDate`, or the limit it is past, announcing that limit. */
function landOn(isoDate: string): string {
    limitMessage.value = "";
    if (props.min && isoDate < props.min) {
        announceLimit("min");
        return props.min;
    }
    if (props.max && isoDate > props.max) {
        announceLimit("max");
        return props.max;
    }
    return isoDate;
}

// Which step buttons can go no further. They stay focusable (aria-disabled), so reaching a limit never drops focus.
const atMinMonth = computed(() => !!props.min && viewStart.value <= props.min);
const atMaxMonth = computed(() => !!props.max && viewEnd.value > props.max);
const atMinDay = computed(() => !!props.min && !!cursor.value && cursor.value <= props.min);
const atMaxDay = computed(() => !!props.max && !!cursor.value && cursor.value >= props.max);

function focusCursor(): void {
    if (!open.value) return;
    if (!dialogEl.value || !cursor.value) return;
    // An attribute selector, not `#id`: the id is not on this element, and
    // a value we generated as `YYYY-MM-DD` needs no escaping.
    const el = dialogEl.value.querySelector<HTMLElement>(`[data-date="${cursor.value}"]`);
    // Guard the METHODS, not only the element. jsdom implements no
    // `scrollIntoView`, and an unguarded call throws from inside a keydown
    // handler — where it stays invisible to a green suite. This is the
    // third time this shape has bitten these helpers.
    el?.focus?.();
    el?.scrollIntoView?.({ block: "nearest" });
}

function selectDay(isoDate: string): void {
    if (props.disabled || props.readonly) return;
    if (dayDisabled(isoDate)) return;
    pendingDate.value = isoDate;
    cursor.value = isoDate;
    if (commitOnDay.value) commit();
}

async function shiftMonth(delta: number): Promise<void> {
    // Refocus the cursor only when focus is already in the grid: grid
    // paging (PageUp/PageDown, or a browser that focused nothing on
    // click) must carry focus, or it dies with the unrendered cell —
    // but a header button must keep focus, or its user is yanked into
    // the grid after one activation and cannot page twice.
    const hadGridFocus = gridEl.value?.contains(document.activeElement) === true;
    // A button whose limit is already on screen stops there. A page key in the grid goes on to the limit itself.
    if (!hadGridFocus && (delta < 0 ? atMinMonth.value : atMaxMonth.value)) {
        announceLimit(delta < 0 ? "min" : "max");
        return;
    }
    showMonth(calendarAddMonths(viewStart.value, delta, props.calendar));
    if (hadGridFocus) {
        await nextTick();
        focusCursor();
    }
}

/**
 * Show the month starting on `start`, carrying the cursor into it rather than leaving the roving tabindex on a cell
 * that is no longer rendered, and never past `min` or `max`.
 */
function showMonth(start: string): void {
    const dayOfMonth = parseIsoDate(cursor.value)
        ? Math.min(
              calendarDay(cursor.value, props.calendar),
              calendarMonthLength(start, props.calendar),
          )
        : 1;
    cursor.value = landOn(addDays(start, dayOfMonth - 1));
    viewStart.value = calendarMonthStart(cursor.value, props.calendar);
}

// The month and year selects, in the picker's own calendar, limited by `min` and `max`. Nothing is worked out
// until the dialog is open and their labels are given.

/** How far the years go either side of the one shown, where `min` or `max` does not say. */
const YEARS_EACH_WAY = 100;

const yearStart = computed(() => calendarYearStart(viewStart.value, props.calendar));

function calendarText(isoDate: string, options: Intl.DateTimeFormatOptions): string {
    return new Intl.DateTimeFormat(calendarLocale(props.locale, props.calendar), {
        ...options,
        timeZone: "UTC",
    }).format(new Date(`${isoDate}T00:00:00Z`));
}
const monthName = (start: string): string => calendarText(start, { month: "long" });

const monthOptions = computed(() =>
    open.value && props.labels.month
        ? calendarYearMonths(yearStart.value, props.calendar).map((start) => ({
              value: start,
              label: monthName(start),
              disabled:
                  (!!props.max && start > props.max) ||
                  (!!props.min && calendarAddMonths(start, 1, props.calendar) <= props.min),
          }))
        : [],
);

const yearOptions = computed(() => {
    if (!open.value || !props.labels.year) return [];
    const { min, max, calendar } = props;
    const years = [yearStart.value];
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
    const months = calendarYearMonths(start, props.calendar);
    const place = calendarYearMonths(yearStart.value, props.calendar).indexOf(viewStart.value);
    const name = monthName(viewStart.value);
    showMonth(
        months.find((month) => monthName(month) === name) ??
            months[Math.min(place, months.length - 1)],
    );
}

function onMonthChange(event: Event): void {
    showMonth((event.target as HTMLSelectElement).value);
}

function onYearChange(event: Event): void {
    chooseYear((event.target as HTMLSelectElement).value);
}

function shiftYear(delta: number): void {
    void shiftMonth(delta * 12);
}

/**
 * Week/day steps are the fine end of the header: unlike month/year, which
 * move the GRID and merely carry the cursor, these move the pending day
 * itself by ±7 / ±1 civil days and page the grid only when the new day
 * leaves the shown month. A step past `min` or `max` lands on the
 * limit, as an arrow key does; a step onto a vetoed day moves the cursor — vetoed days are
 * reachable, as with the arrow keys — but leaves the pending selection
 * where it was. No commit even under `confirmOnSelect`.
 */
async function shiftDays(delta: number): Promise<void> {
    const from = parseIsoDate(cursor.value) ? cursor.value : pendingDate.value;
    if (!from) return;
    if (delta < 0 ? atMinDay.value : atMaxDay.value) {
        announceLimit(delta < 0 ? "min" : "max");
        return;
    }
    const next = landOn(addDays(from, delta));
    const hadGridFocus = gridEl.value?.contains(document.activeElement) === true;
    const parsed = parseIsoDate(next);
    if (parsed) {
        viewStart.value = calendarMonthStart(formatIsoDate(parsed), props.calendar);
    }
    cursor.value = next;
    if (!dayDisabled(next)) pendingDate.value = next;
    if (hadGridFocus) {
        await nextTick();
        focusCursor();
    }
}

function onTimeZoneChange(event: Event): void {
    if (props.disabled || props.readonly) {
        (event.target as HTMLSelectElement).value = currentZone.value;
        return;
    }
    const next = (event.target as HTMLSelectElement).value;
    currentZone.value = next;
    emit("update:timeZone", next);
}

function onGridKeydown(event: KeyboardEvent): void {
    if (!pickerKeyAvailable(event)) return;
    // ArrowLeft and ArrowRight are visual: in a right-to-left layout the next day is on the left.
    switch (logicalKey(event.key, isRtl(gridEl.value))) {
        case "ArrowLeft":
            event.preventDefault();
            void moveCursor(addDays(cursor.value, -1));
            break;
        case "ArrowRight":
            event.preventDefault();
            void moveCursor(addDays(cursor.value, 1));
            break;
        case "ArrowUp":
            event.preventDefault();
            void moveCursor(addDays(cursor.value, -7));
            break;
        case "ArrowDown":
            event.preventDefault();
            void moveCursor(addDays(cursor.value, 7));
            break;
        case "Home": {
            event.preventDefault();
            const offset = (weekdayOf(cursor.value) - weekStart.value + 7) % 7;
            void moveCursor(addDays(cursor.value, -offset));
            break;
        }
        case "End": {
            event.preventDefault();
            const offset = (weekdayOf(cursor.value) - weekStart.value + 7) % 7;
            void moveCursor(addDays(cursor.value, 6 - offset));
            break;
        }
        case "PageUp":
            event.preventDefault();
            if (event.shiftKey) shiftYear(-1);
            else void shiftMonth(-1);
            break;
        case "PageDown":
            event.preventDefault();
            if (event.shiftKey) shiftYear(1);
            else void shiftMonth(1);
            break;
        case "Enter":
        case " ":
            event.preventDefault();
            selectDay(cursor.value);
            break;
    }
}

// ---------------------------------------------------------------
// Dialog keys and the focus trap
// ---------------------------------------------------------------

/** Everything tabbable inside the dialog, in DOM order. */
function focusables(): HTMLElement[] {
    if (!dialogEl.value) return [];
    return Array.from(
        dialogEl.value.querySelectorAll<HTMLElement>(
            'button:not([disabled]):not([tabindex="-1"]), select:not([disabled])',
        ),
    );
}

function onDialogKeydown(event: KeyboardEvent): void {
    if (!pickerKeyAvailable(event)) return;
    if (event.key === "Escape") {
        event.preventDefault();
        // Escape discards: `value` is untouched, so the field still shows
        // whatever was committed before the dialog opened.
        void closeDialog();
        return;
    }
    if (event.key !== "Tab") return;

    // The trap. `aria-modal="true"` is a promise that focus cannot reach
    // the page behind the dialog, and it is a promise the browser does
    // not keep for us: an untrapped aria-modal dialog tells a screen
    // reader the rest of the page is inert while Tab quietly walks into
    // it. DHCW's picker declares aria-modal and traps nothing, which is
    // the bug this block exists to not have.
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
    if (props.disabled || props.readonly) return;
    edit.value = { text: (event.currentTarget as HTMLInputElement).value, checked: false };
}

/** Default text parsing, per mode. */
function parseTypedForMode(text: string): string | null {
    if (props.mode === "time") return parseTimeInput(text, props.locale);
    if (props.mode === "datetime") {
        // Both halves, split by parseDateTimeInput (tasks.md P72-T7); see `commit` on why half is refused.
        return parseDateTimeInput(text, props.locale);
    }
    return parseDateInput(text, props.locale);
}

/** Typed text as an ISO value: `""` when blank, `null` when it is not a date and time this picker takes. */
function readTyped(text: string): string | null {
    if (!text.trim()) return "";
    const parsed = props.parseInput ? props.parseInput(text) : parseTypedForMode(text);
    if (!parsed) return null;
    // Parseable but out of bounds has the same outcome as unparseable: the text stays put and the field is marked
    // invalid, rather than being silently snapped to some nearby legal date the user never typed.
    const { date } = splitValue(parsed, props.mode ?? "date");
    return usesDate.value && date && dayDisabled(date) ? null : parsed;
}

/** Resolve typed text on blur or Enter. */
function resolveTyped(): void {
    if (props.disabled || props.readonly) return;
    if (typed.value === null) return;
    const next = readTyped(typed.value);
    if (next === null) {
        edit.value = { text: typed.value, checked: true };
        emit("invalidInput", typed.value);
        return;
    }
    edit.value = null;
    if (next !== current.value) {
        current.value = next;
        emit("update:value", next);
        emit("change", next);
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
        void openDialog();
    } else if (event.key === "Escape" && typed.value !== null) {
        // Discard the pending edit and show the committed value again —
        // the same contract Escape has inside the dialog. Stops
        // propagating so a surrounding dialog does not also close on
        // what was, to the user, a text-editing keystroke. When no edit
        // is pending the key is left alone.
        event.preventDefault();
        event.stopPropagation();
        edit.value = null;
    }
}

// ---------------------------------------------------------------
// Time selects
// ---------------------------------------------------------------

const pendingHour = computed(() => parseIsoTime(pendingTime.value)?.hour ?? 0);
const pendingMinute = computed(() => parseIsoTime(pendingTime.value)?.minute ?? 0);

/**
 * The hours offered.
 *
 * On a 12-hour clock this lists only the half of the day the meridiem
 * select is currently on, so the two controls together name exactly one
 * hour. Listing 1-12 once and letting the meridiem reinterpret it is the
 * same thing, but it makes "12 AM" ambiguous at precisely the point where
 * users already get it wrong.
 */
const hourOptions = computed(() => {
    const out: { value: number; label: string }[] = [];
    for (let h = 0; h < 24; h++) {
        if (clock12.value && h < 12 !== pendingHour.value < 12) continue;
        out.push({
            value: h,
            label: clock12.value ? String(((h + 11) % 12) + 1) : pad(h),
        });
    }
    return out;
});

const minuteOptions = computed(() => {
    const out: number[] = [];
    for (let m = 0; m < 60; m += Math.max(1, props.minuteStep ?? 1)) out.push(m);
    return out;
});

function setHour(hour: number): void {
    pendingTime.value = formatIsoTime({ hour, minute: pendingMinute.value });
}

function setMinute(minute: number): void {
    pendingTime.value = formatIsoTime({ hour: pendingHour.value, minute });
}

/** Cross between AM and PM without changing the minute of the hour. */
function setMeridiem(pm: boolean): void {
    setHour((pendingHour.value % 12) + (pm ? 12 : 0));
}

function onHourChange(event: Event): void {
    setHour(Number((event.target as HTMLSelectElement).value));
}

function onMinuteChange(event: Event): void {
    setMinute(Number((event.target as HTMLSelectElement).value));
}

function onMeridiemChange(event: Event): void {
    setMeridiem((event.target as HTMLSelectElement).value === "pm");
}

// ---------------------------------------------------------------
// Void-safe click wrappers
//
// `openDialog` / `closeDialog` / `shiftMonth` / `applyShortcut` are all
// async (they `await nextTick()` before moving focus), but a template
// `@click` handler that returns a promise is a floating promise under a
// strict lint config. These small synchronous wrappers are the named-
// handler idiom the sibling helpers use throughout, rather than an inline
// `void` in the template expression.
// ---------------------------------------------------------------

function onTriggerClick(): void {
    hoverButton.value = false;
    void (open.value ? closeDialog() : openDialog());
}

function onPreviousYearClick(): void {
    shiftYear(-1);
}

function onPreviousMonthClick(): void {
    void shiftMonth(-1);
}

function onPreviousWeekClick(): void {
    void shiftDays(-7);
}

function onPreviousDayClick(): void {
    void shiftDays(-1);
}

function onNextDayClick(): void {
    void shiftDays(1);
}

function onNextWeekClick(): void {
    void shiftDays(7);
}

function onNextMonthClick(): void {
    void shiftMonth(1);
}

function onNextYearClick(): void {
    shiftYear(1);
}

function onCancelClick(): void {
    void closeDialog();
}

function onShortcutClick(shortcut: DateTimeShortcut): void {
    void applyShortcut(shortcut);
}

// ---------------------------------------------------------------
// Shortcuts
// ---------------------------------------------------------------

async function applyShortcut(shortcut: DateTimeShortcut): Promise<void> {
    if (props.disabled || props.readonly) return;
    const base = props.today ?? todayIso();
    let target = shortcut.date ?? base;
    if (shortcut.days !== undefined) target = addDays(base, shortcut.days);
    else if (shortcut.months !== undefined) {
        target = addMonths(base, shortcut.months);
    }
    // A shortcut to a blocked date does nothing rather than landing
    // somewhere near it: "+4 weeks" that quietly means "+27 days" is a
    // booking error waiting to happen.
    if (dayDisabled(target)) return;

    pendingDate.value = target;
    cursor.value = target;
    const parsed = parseIsoDate(target);
    if (parsed) {
        viewStart.value = calendarMonthStart(formatIsoDate(parsed), props.calendar);
    }
    emit("shortcut", shortcut.id, target);
    if (commitOnDay.value) commit();
    else {
        await nextTick();
        focusCursor();
    }
}

// ---------------------------------------------------------------
// Outside click + first mount
// ---------------------------------------------------------------

function onDocumentClick(event: MouseEvent): void {
    if (!open.value) return;
    const target = event.target as Node | null;
    if (!target) return;
    // Anything outside the dialog closes it — including the component's
    // own text field. The dialog says aria-modal="true", and a modal
    // that stays open while the user edits the field behind it is
    // telling assistive technology one thing and doing another. The
    // trigger button is exempt because its own handler already toggles.
    if (dialogEl.value?.contains(target) || buttonEl.value?.el?.contains(target)) return;
    void closeDialog(false);
}

onMounted(() => {
    document.addEventListener("click", onDocumentClick);

    deviceToday.value = todayIso();
    const anchor = parseIsoDate(committed.value.date) ?? parseIsoDate(today.value);
    if (anchor) {
        viewStart.value = calendarMonthStart(formatIsoDate(anchor), props.calendar);
        cursor.value = formatIsoDate(anchor);
    }
});

onBeforeUnmount(() => {
    document.removeEventListener("click", onDocumentClick);
});

// Form reset. The visible field takes a one-way `:value`, so a reset blanked it
// while the model — and the hidden input the form submits — kept the date: the
// field showed nothing and the form still sent the old value. Restore the
// initial value instead, one tick later (after the browser has reset the DOM)
// and not when the reset was cancelled. Like a native reset it emits no
// `change`; `v-model` is kept in step through `update:value`.
const initialValue = current.value;
const initialZone = currentZone.value;
let detachReset: (() => void) | undefined;
onMounted(() => {
    const form = rootEl.value?.closest("form");
    if (!form) return;
    detachReset = afterFormReset(
        form,
        () => {
            void closeDialog(false);
            edit.value = null;
            if (current.value !== initialValue) {
                current.value = initialValue;
                emit("update:value", initialValue);
            }
            if (currentZone.value !== initialZone) {
                currentZone.value = initialZone;
                emit("update:timeZone", initialZone);
            }
            const field = rootEl.value?.querySelector<HTMLInputElement>(".date-time-picker-input");
            if (field) field.value = (props.formatValue ?? defaultFormat)(initialValue ?? "");
        },
        rootEl.value?.querySelector(".date-time-picker-input") ?? undefined,
    );
});
onBeforeUnmount(() => detachReset?.());
</script>

<template>
    <div
        ref="rootEl"
        :class="`date-time-picker ${props.class}`.trim()"
        :data-mode="mode"
        :data-time-zone="currentZone || undefined"
    >
        <input
            type="hidden"
            :name="name"
            :value="submitted ?? current"
            :disabled="disabled || submitted === null"
        />
        <input
            v-if="labels.timeZone"
            type="hidden"
            :name="`${name}-time-zone`"
            :value="currentZone"
            :disabled="disabled || submitted === null"
        />

        <div class="date-time-picker-field">
            <input
                class="date-time-picker-input"
                :id="fieldId"
                type="text"
                autocomplete="off"
                :value="display"
                :placeholder="placeholder"
                :disabled="disabled"
                :readonly="readonly"
                :required="required"
                :aria-describedby="fieldDescribedBy"
                :aria-invalid="invalid ? 'true' : undefined"
                :aria-errormessage="invalid && labels.invalid ? statusId : undefined"
                @input="onInput"
                @blur="resolveTyped"
                @keydown="onFieldKeydown"
            />

            <IconButton
                ref="buttonEl"
                baseClass="date-time-picker-button"
                :label="label"
                aria-haspopup="dialog"
                :aria-expanded="open ? 'true' : 'false'"
                :aria-controls="dialogId"
                :disabled="disabled || readonly"
                @click="onTriggerClick"
                @mouseenter="onTooltipButtonEnter"
                @mouseleave="onTooltipButtonLeave"
                @focus="onTooltipButtonFocus"
                @blur="onTooltipButtonBlur"
                @keydown="onTooltipKeydown"
            >
                <slot v-bind="{ value: current, open, display }">
                    <span
                        class="date-time-picker-icon"
                        aria-hidden="true"
                        >📅︎</span
                    >
                </slot>
            </IconButton>

            <!-- Purely visual: the same text is already the button's aria-label,
                 so it is not wired with aria-describedby (that would announce
                 the name twice). -->
            <div
                class="date-time-picker-tooltip"
                role="tooltip"
                :id="tooltipId"
                :hidden="tooltipVisible ? undefined : true"
                @mouseenter="hoverTooltip = true"
                @mouseleave="hoverTooltip = false"
            >
                {{ label }}
            </div>
        </div>

        <!-- Present in the DOM before it has content: a live region that
             appears at the same moment as its message is routinely not
             announced at all. Empty while the field is valid. -->
        <span
            v-if="labels.invalid"
            class="date-time-picker-status"
            :id="statusId"
            role="status"
            >{{ invalid ? labels.invalid : "" }}</span
        >

        <div
            ref="dialogEl"
            class="date-time-picker-dialog"
            :id="dialogId"
            role="dialog"
            aria-modal="true"
            :aria-label="label"
            :aria-describedby="labels.instructions ? instructionsId : undefined"
            tabindex="-1"
            :hidden="open ? undefined : true"
            @keydown="onDialogKeydown"
        >
            <!-- Spoken once when the dialog takes focus, via the dialog's
                 aria-describedby. Visible by default; a consumer who wants
                 it screen-reader-only hides it with their own CSS. -->
            <p
                v-if="labels.instructions"
                class="date-time-picker-instructions"
                :id="instructionsId"
            >
                {{ labels.instructions }}
            </p>
            <div
                v-if="usesDate"
                class="date-time-picker-header"
            >
                <button
                    type="button"
                    class="date-time-picker-previous-year"
                    :aria-label="labels.previousYear"
                    :aria-disabled="atMinMonth ? 'true' : undefined"
                    @click="onPreviousYearClick"
                >
                    <span aria-hidden="true">&#171;</span>
                </button>
                <button
                    type="button"
                    class="date-time-picker-previous-month"
                    :aria-label="labels.previousMonth"
                    :aria-disabled="atMinMonth ? 'true' : undefined"
                    @click="onPreviousMonthClick"
                >
                    <span aria-hidden="true">&#8249;</span>
                </button>
                <button
                    type="button"
                    class="date-time-picker-previous-week"
                    :aria-label="labels.previousWeek"
                    :aria-disabled="atMinDay ? 'true' : undefined"
                    @click="onPreviousWeekClick"
                >
                    <span aria-hidden="true">&#8249;&#8249;</span>
                </button>
                <button
                    type="button"
                    class="date-time-picker-previous-day"
                    :aria-label="labels.previousDay"
                    :aria-disabled="atMinDay ? 'true' : undefined"
                    @click="onPreviousDayClick"
                >
                    <span aria-hidden="true">&#8249;</span>
                </button>

                <!-- Polite, not assertive: paging months is the visible
                     result of the user's own keypress, so it should reach
                     a screen reader without interrupting anything. -->
                <span
                    class="date-time-picker-period"
                    :id="periodId"
                    aria-live="polite"
                >
                    {{ periodText }}
                </span>

                <button
                    type="button"
                    class="date-time-picker-next-day"
                    :aria-label="labels.nextDay"
                    :aria-disabled="atMaxDay ? 'true' : undefined"
                    @click="onNextDayClick"
                >
                    <span aria-hidden="true">&#8250;</span>
                </button>
                <button
                    type="button"
                    class="date-time-picker-next-week"
                    :aria-label="labels.nextWeek"
                    :aria-disabled="atMaxDay ? 'true' : undefined"
                    @click="onNextWeekClick"
                >
                    <span aria-hidden="true">&#8250;&#8250;</span>
                </button>
                <button
                    type="button"
                    class="date-time-picker-next-month"
                    :aria-label="labels.nextMonth"
                    :aria-disabled="atMaxMonth ? 'true' : undefined"
                    @click="onNextMonthClick"
                >
                    <span aria-hidden="true">&#8250;</span>
                </button>
                <button
                    type="button"
                    class="date-time-picker-next-year"
                    :aria-label="labels.nextYear"
                    :aria-disabled="atMaxMonth ? 'true' : undefined"
                    @click="onNextYearClick"
                >
                    <span aria-hidden="true">&#187;</span>
                </button>
            </div>

            <!-- Before the grid, so the zone is chosen before the instant.
                 The empty first option is the "no zone" state: the picker
                 never guesses one from the runtime. -->
            <div
                v-if="labels.timeZone"
                class="date-time-picker-time-zone"
            >
                <label
                    class="date-time-picker-time-zone-label"
                    :for="timeZoneId"
                >
                    {{ labels.timeZone }}
                </label>
                <select
                    class="date-time-picker-time-zone-select"
                    :id="timeZoneId"
                    :value="currentZone"
                    @change="onTimeZoneChange"
                >
                    <option value=""></option>
                    <option
                        v-for="zone in zoneOptions"
                        :key="zone"
                        :value="zone"
                    >
                        {{ timeZoneLabels[zone] ?? zone }}
                    </option>
                </select>
            </div>

            <div
                v-if="usesDate && (labels.month || labels.year)"
                class="date-time-picker-month-year"
            >
                <template v-if="labels.month">
                    <label
                        class="date-time-picker-month-year-label"
                        :for="monthId"
                    >
                        {{ labels.month }}
                    </label>
                    <select
                        class="date-time-picker-month-select"
                        :id="monthId"
                        :value="viewStart"
                        @change="onMonthChange"
                    >
                        <option
                            v-for="option in monthOptions"
                            :key="option.value"
                            :value="option.value"
                            :disabled="option.disabled"
                        >
                            {{ option.label }}
                        </option>
                    </select>
                </template>
                <template v-if="labels.year">
                    <label
                        class="date-time-picker-month-year-label"
                        :for="yearId"
                    >
                        {{ labels.year }}
                    </label>
                    <select
                        class="date-time-picker-year-select"
                        :id="yearId"
                        :value="yearStart"
                        @change="onYearChange"
                    >
                        <option
                            v-for="option in yearOptions"
                            :key="option.value"
                            :value="option.value"
                        >
                            {{ option.label }}
                        </option>
                    </select>
                </template>
            </div>

            <!-- The grid owns its own keyboard contract, which is why the
                 handler sits on the table rather than on each of 42 cells. -->
            <table
                v-if="usesDate"
                ref="gridEl"
                class="date-time-picker-calendar"
                role="grid"
                :aria-labelledby="periodId"
                @keydown="onGridKeydown"
            >
                <thead>
                    <tr>
                        <th
                            v-if="showWeekNumbers"
                            class="date-time-picker-week-heading"
                            scope="col"
                            :abbr="labels.week"
                        >
                            {{ labels.week }}
                        </th>
                        <!-- `abbr` carries the full weekday name, so a
                             screen reader announcing the column says
                             "Monday" where the eye reads "Mo". -->
                        <th
                            v-for="(weekday, i) in weekdays"
                            :key="i"
                            class="date-time-picker-weekday"
                            scope="col"
                            :abbr="weekday.long"
                        >
                            {{ weekday.short }}
                        </th>
                    </tr>
                </thead>
                <tbody>
                    <tr
                        v-for="week in weeks"
                        :key="week[0]"
                    >
                        <th
                            v-if="showWeekNumbers"
                            class="date-time-picker-week"
                            scope="row"
                            :aria-label="labels.weekNumber?.(weekNumberOf(week))"
                        >
                            {{ weekNumberOf(week) }}
                        </th>
                        <td
                            v-for="isoDate in week"
                            :key="isoDate"
                            role="gridcell"
                            :aria-selected="isoDate === pendingDate ? 'true' : 'false'"
                        >
                            <!-- aria-disabled, not `disabled`: a vetoed
                                 day must stay focusable so the roving
                                 cursor can land on it and a screen
                                 reader can announce it as unavailable.
                                 A `disabled` button refuses focus, and
                                 arrowing across a blocked week goes
                                 silent while the visible focus stays
                                 behind. Activation is refused in
                                 `selectDay` instead. -->
                            <button
                                type="button"
                                class="date-time-picker-day"
                                :data-date="isoDate"
                                :data-outside="
                                    isoDate < viewStart ||
                                    isoDate >= calendarAddMonths(viewStart, 1, props.calendar)
                                        ? ''
                                        : undefined
                                "
                                :data-today="isoDate === today ? '' : undefined"
                                :data-selected="isoDate === pendingDate ? '' : undefined"
                                :data-disabled="dayDisabled(isoDate) ? '' : undefined"
                                :tabindex="isoDate === cursor ? 0 : -1"
                                :aria-label="dayLabel(isoDate)"
                                :aria-current="isoDate === today ? 'date' : undefined"
                                :aria-disabled="dayDisabled(isoDate) ? 'true' : undefined"
                                @click="selectDay(isoDate)"
                            >
                                {{
                                    parseIsoDate(isoDate)
                                        ? calendarDay(isoDate, props.calendar)
                                        : ""
                                }}
                            </button>
                        </td>
                    </tr>
                </tbody>
            </table>

            <!-- In the DOM before it has text, so the first limit is announced; inside the dialog, because a screen
                 reader does not hear what is outside a modal one. -->
            <p
                v-if="usesDate && labels.rangeLimit"
                class="date-time-picker-limit"
                role="status"
            >
                {{ limitMessage }}
            </p>

            <div
                v-if="usesTime"
                class="date-time-picker-time"
            >
                <label
                    class="date-time-picker-time-label"
                    :for="hourId"
                >
                    {{ labels.hour }}
                </label>
                <select
                    class="date-time-picker-hour"
                    :id="hourId"
                    :value="pendingHour"
                    @change="onHourChange"
                >
                    <option
                        v-for="option in hourOptions"
                        :key="option.value"
                        :value="option.value"
                    >
                        {{ option.label }}
                    </option>
                </select>

                <label
                    class="date-time-picker-time-label"
                    :for="minuteId"
                >
                    {{ labels.minute }}
                </label>
                <select
                    class="date-time-picker-minute"
                    :id="minuteId"
                    :value="pendingMinute"
                    @change="onMinuteChange"
                >
                    <option
                        v-for="minute in minuteOptions"
                        :key="minute"
                        :value="minute"
                    >
                        {{ pad(minute) }}
                    </option>
                </select>

                <template v-if="clock12">
                    <label
                        class="date-time-picker-time-label"
                        :for="meridiemId"
                    >
                        {{ labels.meridiem }}
                    </label>
                    <select
                        class="date-time-picker-meridiem"
                        :id="meridiemId"
                        :value="pendingHour >= 12 ? 'pm' : 'am'"
                        @change="onMeridiemChange"
                    >
                        <!-- Stable values, localised labels: the visible
                             text is the locale's own day-period name. -->
                        <option value="am">{{ dayPeriodName(false) }}</option>
                        <option value="pm">{{ dayPeriodName(true) }}</option>
                    </select>
                </template>
            </div>

            <div
                v-if="shortcuts.length > 0"
                class="date-time-picker-shortcuts"
            >
                <button
                    v-for="shortcut in shortcuts"
                    :key="shortcut.id"
                    type="button"
                    class="date-time-picker-shortcut"
                    :data-shortcut-id="shortcut.id"
                    @click="onShortcutClick(shortcut)"
                >
                    {{ shortcut.label }}
                </button>
            </div>

            <div class="date-time-picker-footer">
                <button
                    v-if="labels.clear"
                    type="button"
                    class="date-time-picker-clear"
                    @click="clear"
                >
                    {{ labels.clear }}
                </button>
                <button
                    type="button"
                    class="date-time-picker-cancel"
                    @click="onCancelClick"
                >
                    {{ labels.cancel }}
                </button>
                <button
                    type="button"
                    class="date-time-picker-confirm"
                    :aria-disabled="
                        open && !confirmable(pendingDate, pendingTime) ? 'true' : undefined
                    "
                    @click="commit"
                >
                    {{ labels.confirm }}
                </button>
            </div>
        </div>
    </div>
</template>
