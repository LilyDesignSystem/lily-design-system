import type { JSX } from "@solidjs/web";
import {
    omit,
    createEffect,
    createSignal,
    createUniqueId,
    onSettled,
    untrack,
    createMemo,
    onCleanup,
    For,
    Show,
} from "solid-js";
import { withDefaults } from "./defaults";
import { attr } from "./attr";
import {
    CalendarTable,
    CalendarTableBody,
    CalendarTableHead,
    CalendarTableRow,
    CalendarTableTD,
    CalendarTableTH,
    Mark,
    SearchInput,
} from "@lilydesignsystem/solid-headless";
import {
    addDays,
    addMonths,
    daysInMonth,
    firstDayOfWeekFor,
    formatIsoDate,
    isoWeek,
    monthMatrix,
    parseIsoDate,
    weekdayOf,
} from "@lilydesignsystem/solid-date-time-picker";
import {
    copyToClipboard,
    downloadBlob,
    exportBlob,
    exportFilename,
    toClipboardText,
    type ExportFormat,
} from "./export-data";
import { civilDateToDate } from "./cell-types";
import { highlightSegments, matchesSearch } from "./search-text";
import { isRtl, logicalKey } from "./direction";
import { createEditPress } from "./edit-press";
import { warnMissingProp } from "./dev-warning";
import {
    EMPTY_HISTORY,
    handOverEdit,
    historyKey,
    recordEdit,
    redoEdit,
    undoEdit,
    sameValue,
    saveErrorText,
    type EditHistory,
} from "./edit-history";
import {
    draftOf,
    evaluateEdit,
    exportFieldCell,
    exportableFields,
    fieldText as fieldTextOf,
    editorKind,
    isEditableField,
    neighbourField,
    resolveFields,
    fieldValue,
    type Draft,
    type FieldDef,
    type ResolvedField,
} from "./typed-fields";

/**
 * A typed field an event carries (a room, a status, a cost), shown after the event's title in the agenda and read from
 * `event.values[id]`. A bundle of display, sort and export defaults from the data grid's cell types.
 */
export type CalendarEventField = FieldDef;

/** What `onExport` receives. Return `false` to take over the download. */
export type CalendarExport = {
    format: ExportFormat;
    filename: string;
    eventCount: number;
    blob: Blob;
};

/** What `onFieldEdit` receives. */
export type CalendarFieldEdit = {
    eventId: string;
    fieldId: string;
    value: unknown;
    previous: unknown;
};

export type CalendarView = "day" | "week" | "four-week" | "month" | "agenda";

/** A marked range (a holiday, a closure, a school term). `label` is text a `day` render prop can show. */
export type CalendarRange = { start: string; end: string; kind?: string; label?: string };

/** The user's picked range, inclusive. */
export type SelectedRange = { start: string; end: string };

export type CalendarEvent = {
    /** Stable event identifier. */
    id: string;
    /** Single-day event date. Mutually exclusive with start/end. */
    date?: string;
    /** Multi-day event start (inclusive). */
    start?: string;
    /** Multi-day event end (inclusive). */
    end?: string;
    /** Values of the calendar's `eventFields`, by field id. */
    values?: Record<string, unknown>;
    [key: string]: unknown;
};

/**
 * Every field is optional, but its presence gates the control it names —
 * no baked-in English fallback. See spec/index.md §5.
 */
export type CalendarViewLabels = {
    /** Switcher label for the one-day view. Gates its button. */
    dayView?: string;
    weekView?: string;
    fourWeekView?: string;
    monthView?: string;
    /** Switcher label for the agenda (list) view of the month. Gates its button. */
    agendaView?: string;
    /** Agenda view: the message when the shown month has no events (and `agendaEmptyDays` is off). Gates the message. */
    agendaEmpty?: string;
    previous?: (view: CalendarView) => string;
    next?: (view: CalendarView) => string;
    today?: string;
    periodAnnouncement?: (view: CalendarView, start: string, end: string) => string;
    /** Announced when navigation stops at `minDate` or `maxDate`: (which limit, that date). Without it a stopped Previous / Next / Page key is silent. */
    rangeLimit?: (limit: "min" | "max", date: string) => string;
    /** Full weekday name. `weekday` is 0 = Sunday … 6 = Saturday. */
    weekday?: (weekday: number) => string;
    /** Short weekday form for the column header's visible text. */
    weekdayAbbr?: (weekday: number) => string;
    /** Full accessible name for one day cell. */
    day?: (isoDate: string, weekday: number, outsidePeriod: boolean) => string;
    /** Visible text for the week-number column header (e.g. "Wk"). */
    weekNumberHeader?: string;
    /** Accessible name for a week-number cell (e.g. "Week 3"). Without it the bare number is the name. */
    weekNumber?: (week: number) => string;
    /** Announced as a range is extended with Shift+arrows or confirmed. */
    rangeAnnouncement?: (start: string, end: string) => string;
    /** `selectionMode="range"`: announced when the first end is chosen, to say so and what to do next: (that date). */
    rangeStartAnnouncement?: (date: string) => string;
    /** Announced when `isRangeAllowed` refuses a range: (its start, its end). */
    rangeRefused?: (start: string, end: string) => string;
    /** Announced after an event is moved to another day. */
    eventMoveAnnouncement?: (calendarEvent: CalendarEvent, toDate: string) => string;
    /** Visible title of the shown period, rendered between the previous and next buttons. Gates the title. */
    periodTitle?: (view: CalendarView, start: string, end: string, anchorDate: string) => string;
    /** Accessible name of the export button group. Gates the group (with at least one of the three buttons). */
    export?: string;
    /** Visible text of the CSV, TSV and Excel export buttons. Each gates its button. */
    exportCsv?: string;
    exportTsv?: string;
    exportExcel?: string;
    /** Announced after an export: (format, how many events, file name). */
    exportAnnouncement?: (format: ExportFormat, eventCount: number, filename: string) => string;
    /** Visible text of the copy button, which puts the export (header row first, tab-separated) on the clipboard for pasting into a spreadsheet. Gates the button (with `exportHeaders`). */
    copy?: string;
    /** Announced after a copy: (how many rows). */
    copyAnnouncement?: (rowCount: number) => string;
    /** Announced when the clipboard could not be written. */
    copyFailed?: string;
    /** Headers of the export's own columns. An export needs `exportHeaders`; there is no English default. */
    exportHeaders?: { title: string; start: string; end: string };
    /** Announced after a field edit: (event title, field header, the new text). */
    editAnnouncement?: (eventTitle: string, fieldHeader: string, text: string) => string;
    /** Announced when an edit is refused as invalid for the field's type: (event title, field header). */
    editInvalid?: (eventTitle: string, fieldHeader: string) => string;
    /** Announced when a field's `validate` refuses a value: (event title, field header, the reason). Falls back to `editInvalid`. */
    editRefused?: (eventTitle: string, fieldHeader: string, message: string) => string;
    /** Announced when `onFieldEdit` returns a promise, and again when something is tried that has to wait for it: (event title, field header). */
    savingEdit?: (eventTitle: string, fieldHeader: string) => string;
    /** Shown by the field and announced when that promise rejects with no text of its own: (event title, field header). */
    saveFailed?: (eventTitle: string, fieldHeader: string) => string;
    /** Announced after Ctrl/Cmd+Z puts an earlier value back: (event title, field header, the restored text). */
    undoAnnouncement?: (eventTitle: string, fieldHeader: string, text: string) => string;
    /** Announced after Ctrl/Cmd+Shift+Z (or Ctrl+Y) re-applies an edit: (event title, field header, the text). */
    redoAnnouncement?: (eventTitle: string, fieldHeader: string, text: string) => string;
    /** Announced when an undo or redo is dropped, because the field changed since or can no longer be edited: (event title, field header). */
    undoSkipped?: (eventTitle: string, fieldHeader: string) => string;
    /** Accessible name of the search field. Gates the field. */
    search?: string;
    /** Announced after the search changes: (matching events, all events). */
    searchAnnouncement?: (matchCount: number, totalCount: number) => string;
};

export type DayArgs = {
    date: string;
    events: CalendarEvent[];
    /** The first `maxEvents` events (all of them without the cap). */
    visibleEvents: CalendarEvent[];
    /** How many events the cap hides, for a "+N more" control. */
    hiddenCount: number;
    isToday: boolean;
    outsidePeriod: boolean;
    selected: boolean;
    disabled: boolean;
    /** Inside the picked range. */
    inRange: boolean;
    /** The marked ranges this day falls in. */
    ranges: CalendarRange[];
    /** Call from the event's own button/click handler to fire `onEventClick`. */
    openEvent: (calendarEvent: CalendarEvent) => void;
    /** The formatted text of one event's typed field (empty when the event has no value for it). For a `day` render prop that shows fields. */
    fieldText: (calendarEvent: CalendarEvent, fieldId: string) => string;
    /** Spread onto an event's element to make it draggable and keyboard-movable: `{...eventProps(ev)}`. Empty without `onEventMove`. */
    eventProps: (
        calendarEvent: CalendarEvent,
    ) => JSX.HTMLAttributes<HTMLElement> & Record<string, unknown>;
};

/** Public props for CalendarView. See `spec/index.md` §5 for the contract. */
export type Props = Omit<JSX.HTMLAttributes<HTMLDivElement>, "onChange" | "children"> & {
    /** Accessible name for the calendar, passed through to CalendarTable. */
    label: string;
    /** Which period is shown. Controlled when given. */
    view?: CalendarView;
    defaultView?: CalendarView;
    onViewChange?: (view: CalendarView) => void;
    /** ISO date the visible period is computed around. Controlled when given. */
    anchorDate?: string;
    defaultAnchorDate?: string;
    onAnchorDateChange?: (anchorDate: string) => void;
    /** ISO date the user has picked. Controlled when given; distinct from the keyboard cursor. */
    selectedDate?: string;
    defaultSelectedDate?: string;
    onSelectedDateChange?: (selectedDate: string) => void;
    /** Show an ISO week-number column (a row header per week). */
    showWeekNumbers?: boolean;
    /** Marked ranges (holidays, closures): each day inside gets `data-range="{kind}"`. */
    ranges?: CalendarRange[];
    /** The picked range. Controlled when given. Shift+arrows extend it from the cursor; Shift+click picks one; Escape clears it. */
    selectedRange?: SelectedRange;
    defaultSelectedRange?: SelectedRange;
    onSelectedRangeChange?: (selectedRange: SelectedRange | undefined) => void;
    /** Refuse a range, for example one that crosses a closed day: return `false` and `labels.rangeRefused` is announced. */
    isRangeAllowed?: (start: string, end: string) => boolean;
    /** Fired when a range is confirmed: the second press in `"range"` mode, Enter on an extended range, or Shift+click. */
    onRangeSelect?: (start: string, end: string) => void;
    /** Events to place into day cells. */
    events?: CalendarEvent[];
    /** Search: shows only the events whose text contains every word of it (any order, ignoring case and diacritics), in every view; the agenda wraps matches in `<mark class="calendar-view-match">`. Exports hold what the search leaves. Escape in the field clears it. Controlled when given. Needs `labels.search` for the field; the prop works without. */
    search?: string;
    /** Initial search when uncontrolled. */
    defaultSearch?: string;
    /** Called with the new search after every change. */
    onSearchChange?: (search: string) => void;
    /** Hides events for which it returns false (a category, owner or status filter). Combines with `search`; both must pass. */
    filter?: (event: CalendarEvent) => boolean;
    /** Orders the events within a day (and so in the agenda). Stable. Without it events keep the order of `events`. */
    eventCompare?: (a: CalendarEvent, b: CalendarEvent) => number;
    /** The text `search` looks in. Defaults to the event's title and every field's text. */
    searchText?: (event: CalendarEvent) => string;
    /** Show the agenda on a narrow screen: a viewport narrower than this many pixels (for example `640`) reads as the agenda view, and goes back to `view` when it is wider. A view the user picks with the switcher is respected. Needs `matchMedia`; without it nothing changes. */
    agendaBelow?: number;
    /** Agenda view: show the date beside each day's events (default `true`). `false` hides it visually, keeping it for screen readers (a `<time>` with a `datetime`), for a layout that shows its own date. */
    agendaDate?: boolean;
    /** Agenda view: also list days with no events. Default false (only days with events). */
    agendaEmptyDays?: boolean;
    /** Cap on events shown per day: the `day` render prop gets `visibleEvents` and `hiddenCount`. */
    maxEvents?: number;
    /** Called when an event is moved to another day, by drag-and-drop or Alt+arrow keys on a focused event element. Setting it turns the drag-and-drop on. */
    onEventMove?: (calendarEvent: CalendarEvent, toDate: string) => void;
    /** Month view: leave days outside the shown month empty (the cell keeps `data-outside-period`). */
    hideOutsideDays?: boolean;
    /** Weekday numbers (0 or 7 = Sunday, 1 = Monday … 6 = Saturday, so ISO 8601 and `Intl` numbers work) that are the weekend; those cells get `data-weekend`. */
    weekendDays?: number[];
    /** `"multiple"`: Enter/Space or a click toggles a day in `selectedDates` instead of setting `selectedDate`. `"range"`: the first press chooses one end and the second the other, in either order, by touch, mouse or keyboard, with no Shift; the days between are previewed, and Escape drops the first end. */
    selectionMode?: "single" | "multiple" | "range";
    /** The picked days in `"multiple"` mode. Controlled when given. */
    selectedDates?: string[];
    defaultSelectedDates?: string[];
    onSelectedDatesChange?: (selectedDates: string[]) => void;
    /** ISO date marking "today"; never computed internally (stays SSR-safe). */
    today?: string;
    /** Earliest pickable ISO date. */
    minDate?: string;
    /** Latest pickable ISO date. */
    maxDate?: string;
    /** Extra disabled-day test. Disabled days stay focusable but cannot be picked. */
    isDisabled?: (isoDate: string) => boolean;
    /** BCP 47 locale, passed to firstDayOfWeekFor. */
    locale?: string;
    labels?: CalendarViewLabels;
    /** Fired whenever the visible period changes. */
    onNavigate?: (view: CalendarView, start: string, end: string) => void;
    /** Fired when an enabled day cell is activated (Enter/Space, or click). */
    onDayClick?: (isoDate: string) => void;
    /** Fired when a rendered event is activated, via the `day` render prop's `openEvent`. */
    onEventClick?: (calendarEvent: CalendarEvent) => void;
    /** Typed event fields, read from `event.values`. The default agenda shows them after each event's title; a `day` render prop gets `fieldText`. Editable types edit in the agenda (click the value; Tab moves to the next). */
    eventFields?: CalendarEventField[];
    /** Called with each accepted field edit. The consumer updates `events`. A field is editable only when this is set. Return a promise when the save can fail: the field is `aria-busy` and its editor stays open until it settles, and one that rejects keeps the draft and says so. Reject with text to give the person your own reason. */
    onFieldEdit?: (edit: CalendarFieldEdit) => unknown;
    /** Base of an export's file name (`.csv`, `.tsv` or `.xlsx` is added). Default `"calendar"`. */
    exportFilename?: string;
    /** What an export holds: `"period"` (default) is the events that touch the shown period; `"all"` is every event. */
    exportScope?: "period" | "all";
    /** Called before the download with the finished file. Return `false` to skip the built-in download. */
    onExport?: (info: CalendarExport) => boolean | void;
    /** Called before a copy puts text on the clipboard. Return `false` to take over (nothing is copied). */
    onCopy?: (copy: { text: string; rowCount: number }) => boolean | void;
    /** Renders one day cell's content. */
    day?: (args: DayArgs) => JSX.Element;
    /** Extra CSS class on the root. */
    class?: string;
};

/** Start of the week containing `isoDate`, for a given first-day-of-week (0 = Sunday). */
export function weekStart(isoDate: string, firstDayOfWeek: number): string {
    const offset = (weekdayOf(isoDate) - firstDayOfWeek + 7) % 7;
    return addDays(isoDate, -offset);
}

/** The visible days for `view`, anchored around `anchorDate`, as rows of 7. */
export function periodDays(
    view: CalendarView,
    anchorDate: string,
    firstDayOfWeek: number,
): string[][] {
    if (view === "agenda") return [];
    if (view === "month") {
        const parsed = parseIsoDate(anchorDate);
        if (!parsed) return [];
        return monthMatrix(parsed.year, parsed.month, firstDayOfWeek);
    }
    if (view === "day") return [[anchorDate]];
    const start = weekStart(anchorDate, firstDayOfWeek);
    const rows = view === "week" ? 1 : 4;
    const weeks: string[][] = [];
    for (let row = 0; row < rows; row++) {
        const week: string[] = [];
        for (let col = 0; col < 7; col++) week.push(addDays(start, row * 7 + col));
        weeks.push(week);
    }
    return weeks;
}

/** The inclusive [start, end] ISO range `view` covers. */
export function periodRange(
    view: CalendarView,
    anchorDate: string,
    firstDayOfWeek: number,
): [string, string] {
    if (view === "month" || view === "agenda") {
        const parsed = parseIsoDate(anchorDate);
        if (!parsed) return [anchorDate, anchorDate];
        return [
            formatIsoDate({ ...parsed, day: 1 }),
            formatIsoDate({ ...parsed, day: daysInMonth(parsed.year, parsed.month) }),
        ];
    }
    if (view === "day") return [anchorDate, anchorDate];
    const start = weekStart(anchorDate, firstDayOfWeek);
    const len = view === "week" ? 7 : 28;
    return [start, addDays(start, len - 1)];
}

/** Whether `isoDate` falls outside `anchorDate`'s own calendar month. Always false for week/four-week. */
export function isOutsidePeriod(view: CalendarView, isoDate: string, anchorDate: string): boolean {
    if (view !== "month") return false;
    const d = parseIsoDate(isoDate);
    const anchor = parseIsoDate(anchorDate);
    if (!d || !anchor) return false;
    return d.year !== anchor.year || d.month !== anchor.month;
}

/** Map each event to every ISO date it covers. */
export function eventsByDay(events: CalendarEvent[]): Map<string, CalendarEvent[]> {
    const map = new Map<string, CalendarEvent[]>();
    const add = (isoDate: string, event: CalendarEvent) => {
        const list = map.get(isoDate);
        if (list) list.push(event);
        else map.set(isoDate, [event]);
    };
    for (const event of events) {
        if (event.date) {
            add(event.date, event);
        } else if (event.start && event.end) {
            let cursor = event.start;
            while (cursor <= event.end) {
                add(cursor, event);
                cursor = addDays(cursor, 1);
            }
        }
    }
    return map;
}

/** Controlled-or-default state: a prop wins when given. */

export function CalendarView(props: Props) {
    const p = withDefaults(
        {
            defaultView: "month" as const,
            showWeekNumbers: false,
            ranges: [] as CalendarRange[],
            events: [] as CalendarEvent[],
            defaultSearch: "" as const,
            agendaDate: true,
            agendaEmptyDays: false,
            hideOutsideDays: false,
            selectionMode: "single" as const,
            exportFilename: "calendar" as const,
            exportScope: "period" as const,
            class: "" as const,
        },
        props,
    );
    const restProps = omit(
        p,
        "label",
        "view",
        "defaultView",
        "onViewChange",
        "anchorDate",
        "defaultAnchorDate",
        "onAnchorDateChange",
        "selectedDate",
        "defaultSelectedDate",
        "onSelectedDateChange",
        "showWeekNumbers",
        "ranges",
        "selectedRange",
        "defaultSelectedRange",
        "onSelectedRangeChange",
        "onRangeSelect",
        "isRangeAllowed",
        "events",
        "search",
        "defaultSearch",
        "onSearchChange",
        "searchText",
        "filter",
        "eventCompare",
        "agendaBelow",
        "agendaDate",
        "maxEvents",
        "agendaEmptyDays",
        "onEventMove",
        "hideOutsideDays",
        "weekendDays",
        "selectionMode",
        "selectedDates",
        "defaultSelectedDates",
        "onSelectedDatesChange",
        "today",
        "minDate",
        "maxDate",
        "isDisabled",
        "locale",
        "labels",
        "onNavigate",
        "onDayClick",
        "onEventClick",
        "eventFields",
        "onFieldEdit",
        "exportFilename",
        "exportScope",
        "onExport",
        "onCopy",
        "day",
        "class",
    );
    /** Keep an uncontrolled value here, and tell the consumer, who holds a controlled one. */
    const change =
        <T,>(
            isControlled: () => boolean,
            set: (next: () => T) => unknown,
            say: (next: T) => void,
        ) =>
        (next: T): void => {
            if (!isControlled()) set(() => next);
            say(next);
        };
    const [viewStateInner, setViewInner] = createSignal<CalendarView>(untrack(() => p.defaultView));
    const viewState = () => (p.view !== undefined ? p.view : viewStateInner());
    const setView = change<CalendarView>(
        () => p.view !== undefined,
        setViewInner,
        (next) => p.onViewChange?.(next),
    );
    // A narrow screen shows the agenda: with `agendaBelow` set, a viewport narrower than that many pixels reads as the agenda view
    // (the `view` prop is untouched, so a wide screen goes back to it). A view the user picks on purpose is respected.
    const [narrow, setNarrow] = createSignal(false);
    const [pickedOnPurpose, setPickedOnPurpose] = createSignal(false);
    const view = (): CalendarView => (narrow() && !pickedOnPurpose() ? "agenda" : viewState());
    createEffect(
        () => [p.agendaBelow],
        () =>
            untrack(() => {
                if (p.agendaBelow === undefined || typeof matchMedia !== "function") {
                    setNarrow(false);
                    return;
                }
                const query = matchMedia(`(max-width: ${p.agendaBelow - 1}px)`);
                const update = () => {
                    setNarrow(query.matches);
                    if (!query.matches) setPickedOnPurpose(false);
                };
                update();
                query.addEventListener?.("change", update);
                return () => query.removeEventListener?.("change", update);
            }),
    );
    const [anchorDateInner, setAnchorDateInner] = createSignal<string>(
        untrack(() => p.defaultAnchorDate ?? p.today ?? "1970-01-01"),
    );
    const anchorDate = () => (p.anchorDate !== undefined ? p.anchorDate : anchorDateInner());
    const [selectedDateInner, setSelectedDateInner] = createSignal<string | undefined>(
        untrack(() => p.defaultSelectedDate),
    );
    const selectedDate = () =>
        p.selectedDate !== undefined ? p.selectedDate : selectedDateInner();

    const [selectedRangeInner, setSelectedRangeInner] = createSignal<SelectedRange | undefined>(
        untrack(() => p.defaultSelectedRange),
    );
    const selectedRange = () =>
        p.selectedRange !== undefined ? p.selectedRange : selectedRangeInner();
    const [selectedDatesInner, setSelectedDatesInner] = createSignal<string[]>(
        untrack(() => p.defaultSelectedDates ?? []),
    );
    const selectedDates = () =>
        p.selectedDates !== undefined ? p.selectedDates : selectedDatesInner();
    const setAnchorDate = change<string>(
        () => p.anchorDate !== undefined,
        setAnchorDateInner,
        (next) => p.onAnchorDateChange?.(next),
    );
    const setSelectedDate = change<string>(
        () => p.selectedDate !== undefined,
        setSelectedDateInner,
        (next) => p.onSelectedDateChange?.(next),
    );
    const setSelectedRange = change<SelectedRange | undefined>(
        () => p.selectedRange !== undefined,
        setSelectedRangeInner,
        (next) => p.onSelectedRangeChange?.(next),
    );
    const setSelectedDates = change<string[]>(
        () => p.selectedDates !== undefined,
        setSelectedDatesInner,
        (next) => p.onSelectedDatesChange?.(next),
    );
    /** Where Shift+arrows started extending from; null when not extending. */
    const rangeAnchor: { current: string | null | null } = { current: null };
    // selectionMode="range": the end chosen first, while the second is awaited, and the day under the pointer.
    // `selectedRange` changes only when the range is complete, so Escape leaves the earlier one in place.
    const [rangeFrom, setRangeFrom] = createSignal<string | null>(null);
    const [hoveredDay, setHoveredDay] = createSignal<string | null>(null);

    const rootRef: { current: HTMLDivElement | null | null } = { current: null };
    const [cursor, setCursor] = createSignal(anchorDate());
    const [statusMessage, setStatusMessage] = createSignal("");
    const [cellFocusRequest, setCellFocusRequest] = createSignal<object | null>(null);
    const focusPending = {
        set current(want: boolean) {
            setCellFocusRequest(want ? {} : null);
        },
        get current(): boolean {
            return untrack(cellFocusRequest) !== null;
        },
    };

    const firstDayOfWeek = () => firstDayOfWeekFor(p.locale);
    const days = () => periodDays(view(), anchorDate(), firstDayOfWeek());
    const flatDays = () => days().flat();
    // Type defaults (format, compare, export value) resolved once per `eventFields` / `locale` change, never per event or keystroke.
    const resolvedFields = createMemo(() => resolveFields(p.eventFields, p.locale));
    const [searchInner, setSearchInner] = createSignal(untrack(() => p.defaultSearch));
    const search = () => p.search ?? searchInner();
    const searching = () => search().trim() !== "";
    const defaultSearchText = (e: CalendarEvent): string =>
        [
            typeof e.title === "string" ? e.title : e.id,
            ...resolvedFields().map((f) => fieldTextOf(f, e.values)),
        ].join(" ");
    /** The events the search leaves (all of them without one), found once per query / event change. */
    const events = createMemo(() => {
        const narrowed =
            searching() || p.filter
                ? p.events.filter(
                      (e) =>
                          (!p.filter || p.filter(e)) &&
                          (!searching() ||
                              matchesSearch((p.searchText ?? defaultSearchText)(e), search())),
                  )
                : p.events;
        return p.eventCompare ? [...narrowed].sort(p.eventCompare) : narrowed;
    });
    // Announce how many events match after the search changes (not on the first render).
    const searchAnnouncedRef = { current: false };
    createEffect(
        () => [search()],
        () =>
            untrack(() => {
                if (!searchAnnouncedRef.current) {
                    searchAnnouncedRef.current = true;
                    return;
                }
                const message = p.labels?.searchAnnouncement?.(events().length, p.events.length);
                if (message) setStatusMessage(message);
            }),
    );
    const eventMap = createMemo(() => eventsByDay(events()));

    // Agenda: the days of the shown month that have events (all of them with `agendaEmptyDays`).
    const agendaDays = createMemo((): string[] => {
        const days: string[] = [];
        if (view() === "agenda") {
            const [start, end] = periodRange("agenda", anchorDate(), firstDayOfWeek());
            for (let d = start; d <= end; d = addDays(d, 1)) {
                if (p.agendaEmptyDays || (eventMap().get(d)?.length ?? 0) > 0) days.push(d);
            }
        }
        return days;
    });

    // Keep the roving cursor inside the visible days when the period changes
    // from outside (a prop change, not our own keyboard navigation).
    const effectiveCursor = () =>
        flatDays().includes(cursor())
            ? cursor()
            : flatDays().includes(anchorDate())
              ? anchorDate()
              : flatDays()[0];

    type FieldFocus =
        | { kind: "editor" }
        | { kind: "edit"; eventId: string; fieldId: string }
        | { kind: "field"; eventId: string; fieldId: string }
        | null;
    // Focus requests are signals, so the effect below runs once the DOM has updated; each request is a new value.
    const [fieldFocusRequest, setFieldFocusRequest] = createSignal<FieldFocus>(null);
    const pendingFieldFocus = {
        set current(want: FieldFocus) {
            setFieldFocusRequest(want ? { ...want } : null);
        },
        get current(): FieldFocus {
            return untrack(fieldFocusRequest);
        },
    };
    const baseId = createUniqueId();

    createEffect(fieldFocusRequest, (pendingField) => {
        untrack(() => {
            if (pendingField) {
                const root = rootRef.current;
                if (pendingField.kind === "edit") {
                    const calendarEvent = eventById().get(pendingField.eventId);
                    const f = resolvedFields().find((x) => x.id === pendingField.fieldId);
                    if (calendarEvent && f) startFieldEdit(calendarEvent, f);
                } else if (pendingField.kind === "editor") {
                    const editor = root?.querySelector<HTMLInputElement>(
                        ".calendar-view-field-editor",
                    );
                    editor?.focus({ preventScroll: true });
                    if (
                        editor &&
                        "select" in editor &&
                        editor.type !== "number" &&
                        editor.type !== "date" &&
                        editor.type !== "time"
                    )
                        editor.select();
                } else {
                    const li = Array.from(
                        root?.querySelectorAll<HTMLElement>("[data-event-key]") ?? [],
                    ).find((el) => el.dataset.eventKey === pendingField.eventId);
                    const button = Array.from(
                        li?.querySelectorAll<HTMLElement>("[data-field]") ?? [],
                    ).find((el) => el.dataset.field === pendingField.fieldId);
                    button
                        ?.querySelector<HTMLElement>(".calendar-view-field-button")
                        ?.focus({ preventScroll: true });
                }
            }
        });
    });

    // New data draws the events again, so an open editor is a new element without the focus it had, and Chromium blurs the old one as it
    // goes. The focus and the caret are given back, and that blur commits nothing.
    let redrawing = false;
    createEffect(
        () => {
            void p.events;
            const active = document.activeElement as HTMLInputElement | null;
            redrawing =
                !!rootRef.current?.contains(active) &&
                !!active?.matches(".calendar-view-field-editor");
            // A new object each time: an effect given the same value again does not run.
            return { hadEditor: redrawing, caret: active?.selectionStart ?? null };
        },
        ({ hadEditor, caret }) => {
            redrawing = false;
            const root = rootRef.current;
            if (!hadEditor || !root || root.contains(document.activeElement)) return;
            const editor = root.querySelector<HTMLInputElement>(".calendar-view-field-editor");
            editor?.focus({ preventScroll: true });
            if (caret !== null) editor?.setSelectionRange(caret, caret);
        },
    );

    createEffect(cellFocusRequest, (request) => {
        if (!request) return;
        untrack(() =>
            rootRef.current
                ?.querySelector<HTMLElement>('.calendar-table-td[tabindex="0"]')
                ?.focus({ preventScroll: true }),
        );
    });

    /** The labels of the ranges a day is in, joined for a cell's description; undefined when none has one. */
    const rangeLabels = (dayRanges: CalendarRange[]): string | undefined => {
        const text = dayRanges
            .map((r) => r.label)
            .filter((l): l is string => !!l)
            .join(", ");
        return text === "" ? undefined : text;
    };

    function disabledDay(isoDate: string): boolean {
        if (p.minDate && isoDate < p.minDate) return true;
        if (p.maxDate && isoDate > p.maxDate) return true;
        return p.isDisabled?.(isoDate) ?? false;
    }

    function setRange(a: string, b: string): void {
        const [start, end] = a <= b ? [a, b] : [b, a];
        setSelectedRange({ start, end });
        const message = p.labels?.rangeAnnouncement?.(start, end);
        if (message) setStatusMessage(message);
    }

    /** Whether the consumer accepts the range; a refusal is announced. */
    function rangeAllowed(start: string, end: string): boolean {
        if (!p.isRangeAllowed || p.isRangeAllowed(start, end)) return true;
        const message = p.labels?.rangeRefused?.(start, end);
        if (message) setStatusMessage(message);
        return false;
    }

    const inOrder = (a: string, b: string): SelectedRange =>
        a <= b ? { start: a, end: b } : { start: b, end: a };
    const shownRange = createMemo((): SelectedRange | undefined => {
        const from = rangeFrom();
        return from === null ? selectedRange() : inOrder(from, hoveredDay() ?? effectiveCursor());
    });

    function pickRangeEnd(isoDate: string): void {
        const from = rangeFrom();
        setHoveredDay(null);
        if (from === null) {
            setRangeFrom(isoDate);
            const message = p.labels?.rangeStartAnnouncement?.(isoDate);
            if (message) setStatusMessage(message);
            return;
        }
        const range = inOrder(from, isoDate);
        if (!rangeAllowed(range.start, range.end)) return;
        setRangeFrom(null);
        setRange(range.start, range.end);
        confirmRange(range);
    }

    function confirmRange(range: SelectedRange): void {
        rangeAnchor.current = null;
        p.onRangeSelect?.(range.start, range.end);
    }

    /** Whether more than one day can be chosen: a set, or a range made with Shift. */
    const multiselectable = () => p.selectionMode !== "single" || !!shownRange();
    const inSelectedRange = (isoDate: string) => {
        const range = shownRange();
        return !!range && isoDate >= range.start && isoDate <= range.end;
    };
    // Weekdays are 0 to 6 in here; a consumer's 7 (ISO 8601 and Intl's Sunday) is the same day as 0.
    const isWeekend = (weekday: number): boolean =>
        p.weekendDays?.some((day) => day % 7 === weekday) ?? false;

    // The marked ranges per visible day, found once per `ranges` / period change rather than once per cell per render.
    const rangesByDay = createMemo(() => {
        const map = new Map<string, CalendarRange[]>();
        if (p.ranges.length === 0) return map;
        const shown = view() === "agenda" ? agendaDays() : flatDays();
        for (const d of shown) {
            const hit = p.ranges.filter((r) => d >= r.start && d <= r.end);
            if (hit.length > 0) map.set(d, hit);
        }
        return map;
    });
    const NO_RANGES: CalendarRange[] = [];
    const rangesFor = (isoDate: string) => rangesByDay().get(isoDate) ?? NO_RANGES;
    const selectedDateSet = createMemo(() => new Set(selectedDates()));
    const eventById = createMemo(() => new Map(p.events.map((e) => [e.id, e])));

    /** The ISO week number of the week shown in `row` (its Thursday decides, as ISO 8601 says). */
    function weekNumberOf(row: string[]): number {
        return isoWeek(row.find((d) => weekdayOf(d) === 4) ?? row[0]);
    }

    function pick(isoDate: string): void {
        if (disabledDay(isoDate)) return;
        if (p.selectionMode === "range") {
            pickRangeEnd(isoDate);
        } else if (p.selectionMode === "multiple") {
            setSelectedDates(
                selectedDates().includes(isoDate)
                    ? selectedDates().filter((d) => d !== isoDate)
                    : [...selectedDates(), isoDate].sort(),
            );
        } else {
            setSelectedDate(isoDate);
        }
        p.onDayClick?.(isoDate);
    }

    // minDate / maxDate bound navigation as well as picking.
    const periodStart = () => periodRange(view(), anchorDate(), firstDayOfWeek())[0];
    const periodEnd = () => periodRange(view(), anchorDate(), firstDayOfWeek())[1];
    const atMinLimit = () => !!p.minDate && periodStart() <= p.minDate;
    const atMaxLimit = () => !!p.maxDate && periodEnd() >= p.maxDate;
    const todayOutOfRange = () =>
        p.today == null ||
        (!!p.minDate && p.today < p.minDate) ||
        (!!p.maxDate && p.today > p.maxDate);
    const clampDate = (isoDate: string): string =>
        p.minDate && isoDate < p.minDate
            ? p.minDate
            : p.maxDate && isoDate > p.maxDate
              ? p.maxDate
              : isoDate;
    function announceLimit(limit: "min" | "max"): void {
        const date = limit === "min" ? p.minDate : p.maxDate;
        const message = date ? p.labels?.rangeLimit?.(limit, date) : undefined;
        if (message) setStatusMessage(message);
    }

    // The period is announced whenever it changes, whatever changed it: Previous / Next / Today, a view switch, a keyboard move
    // across the edge, or the consumer setting `anchorDate` or `view`. The first render says nothing.
    const announcedPeriod: { current: string | undefined } = { current: undefined };
    createEffect(
        () => [view(), periodStart(), periodEnd()],
        () =>
            untrack(() => {
                const key = `${view()}|${periodStart()}|${periodEnd()}`;
                if (announcedPeriod.current === undefined) {
                    announcedPeriod.current = key;
                    return;
                }
                if (key === announcedPeriod.current) return;
                announcedPeriod.current = key;
                if (p.labels?.periodAnnouncement)
                    setStatusMessage(
                        p.labels.periodAnnouncement(view(), periodStart(), periodEnd()),
                    );
            }),
    );

    function navigateTo(nextAnchor: string, nextView: CalendarView = view()): void {
        setAnchorDate(nextAnchor);
        const [start, end] = periodRange(nextView, nextAnchor, firstDayOfWeek());
        p.onNavigate?.(nextView, start, end);
    }

    function stepView(delta: 1 | -1): void {
        if (delta < 0 && atMinLimit()) return announceLimit("min");
        if (delta > 0 && atMaxLimit()) return announceLimit("max");
        if (view() === "day") navigateTo(addDays(anchorDate(), delta));
        else if (view() === "week") navigateTo(addDays(anchorDate(), delta * 7));
        else if (view() === "four-week") navigateTo(addDays(anchorDate(), delta * 28));
        else navigateTo(addMonths(anchorDate(), delta));
    }

    function goToday(): void {
        if (p.today == null || todayOutOfRange()) return;
        navigateTo(p.today);
    }

    function changeView(next: CalendarView): void {
        setView(next);
        setPickedOnPurpose(true);
        const [start, end] = periodRange(next, anchorDate(), firstDayOfWeek());
        p.onNavigate?.(next, start, end);
    }

    /** Move the cursor, re-paging the visible period when it leaves it. */
    function moveCursor(requested: string): void {
        const next = clampDate(requested);
        if (next !== requested) announceLimit(requested < next ? "min" : "max");
        setCursor(next);
        if (view() === "month") {
            const cp = parseIsoDate(next);
            const anchor = parseIsoDate(anchorDate());
            if (cp && anchor && (cp.year !== anchor.year || cp.month !== anchor.month)) {
                navigateTo(formatIsoDate({ year: cp.year, month: cp.month, day: 1 }));
            }
        } else if (view() === "day") {
            if (next !== anchorDate()) navigateTo(next);
        } else {
            const len = view() === "week" ? 7 : 28;
            let start = weekStart(anchorDate(), firstDayOfWeek());
            if (next < start) {
                while (next < start) start = addDays(start, -7);
                navigateTo(start);
            } else {
                let end = addDays(start, len - 1);
                if (next > end) {
                    while (next > end) {
                        start = addDays(start, 7);
                        end = addDays(start, len - 1);
                    }
                    navigateTo(start);
                }
            }
        }
        focusPending.current = true;
    }

    function pagedCursor(delta: 1 | -1): string {
        if (view() === "day") return addDays(effectiveCursor(), delta);
        if (view() === "week") return addDays(effectiveCursor(), delta * 7);
        if (view() === "four-week") return addDays(effectiveCursor(), delta * 28);
        return addMonths(effectiveCursor(), delta);
    }

    function pageCursor(delta: 1 | -1): void {
        if (view() === "day") moveCursor(addDays(effectiveCursor(), delta));
        else if (view() === "week") moveCursor(addDays(effectiveCursor(), delta * 7));
        else if (view() === "four-week") moveCursor(addDays(effectiveCursor(), delta * 28));
        else moveCursor(addMonths(effectiveCursor(), delta));
    }

    const MOVE_KEYS = () =>
        new Set([
            "ArrowLeft",
            "ArrowRight",
            "ArrowUp",
            "ArrowDown",
            "Home",
            "End",
            "PageUp",
            "PageDown",
        ]);

    // ---- Event drag-and-drop (supplementary pointer path) + Alt+arrow keys ----
    const draggingEventId: { current: string | null | null } = { current: null };

    function eventProps(
        calendarEvent: CalendarEvent,
    ): JSX.HTMLAttributes<HTMLElement> & Record<string, unknown> {
        if (!p.onEventMove) return {};
        return {
            draggable: "true",
            "data-event-id": calendarEvent.id,
            onDragStart: (e: DragEvent) => {
                draggingEventId.current = calendarEvent.id;
                e.dataTransfer?.setData("text/plain", calendarEvent.id);
            },
        };
    }

    function moveEventTo(calendarEvent: CalendarEvent, toDate: string): void {
        if (!p.onEventMove || disabledDay(toDate)) return;
        p.onEventMove(calendarEvent, toDate);
        const message = p.labels?.eventMoveAnnouncement?.(calendarEvent, toDate);
        if (message) setStatusMessage(message);
    }

    function onDayDrop(isoDate: string, event: DragEvent): void {
        event.preventDefault();
        const id = draggingEventId.current ?? event.dataTransfer?.getData("text/plain");
        draggingEventId.current = null;
        const calendarEvent = id ? eventById().get(id) : undefined;
        if (calendarEvent) moveEventTo(calendarEvent, isoDate);
    }

    function onGridKeyDown(event: KeyboardEvent): void {
        // The horizontal arrows are visual: in a right-to-left layout the next day is on the left, so ArrowLeft goes forward.
        const key = logicalKey(event.key, isRtl(event.target as Element));
        if (
            p.onEventMove &&
            event.altKey &&
            ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
        ) {
            const el = (event.target as HTMLElement).closest<HTMLElement>("[data-event-id]");
            const fromDate = el?.closest<HTMLElement>("[data-date]")?.dataset.date;
            const calendarEvent = el?.dataset.eventId
                ? eventById().get(el.dataset.eventId)
                : undefined;
            if (el && fromDate && calendarEvent) {
                event.preventDefault();
                const week = view() === "day" ? 1 : 7;
                const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -week, ArrowDown: week }[
                    key
                ]!;
                moveEventTo(calendarEvent, addDays(fromDate, delta));
                return;
            }
        }
        const offset =
            view() === "day" ? 0 : (weekdayOf(effectiveCursor()) - firstDayOfWeek() + 7) % 7;
        if (MOVE_KEYS().has(event.key)) setHoveredDay(null);
        // Between the two presses of "range" mode every move previews the range, so Shift adds nothing.
        const extending = event.shiftKey && rangeFrom() === null && MOVE_KEYS().has(event.key);
        let extendTo: string | null = null;
        if (extending && rangeAnchor.current === null) {
            rangeAnchor.current =
                (selectedDate() && !selectedRange() ? selectedDate() : effectiveCursor()) ?? null;
        }
        if (!extending && MOVE_KEYS().has(event.key)) rangeAnchor.current = null;
        const move = (next: string) => {
            if (extending) extendTo = next;
            moveCursor(next);
        };
        switch (key) {
            case "ArrowLeft":
                event.preventDefault();
                move(addDays(effectiveCursor(), -1));
                break;
            case "ArrowRight":
                event.preventDefault();
                move(addDays(effectiveCursor(), 1));
                break;
            case "ArrowUp":
                event.preventDefault();
                move(addDays(effectiveCursor(), view() === "day" ? -1 : -7));
                break;
            case "ArrowDown":
                event.preventDefault();
                move(addDays(effectiveCursor(), view() === "day" ? 1 : 7));
                break;
            case "Home":
                event.preventDefault();
                move(addDays(effectiveCursor(), -offset));
                break;
            case "End":
                event.preventDefault();
                move(addDays(effectiveCursor(), view() === "day" ? 0 : 6 - offset));
                break;
            case "PageUp":
                event.preventDefault();
                if (extending) extendTo = pagedCursor(-1);
                pageCursor(-1);
                break;
            case "PageDown":
                event.preventDefault();
                if (extending) extendTo = pagedCursor(1);
                pageCursor(1);
                break;
            case "Enter":
            case " ": {
                event.preventDefault();
                const extended = rangeAnchor.current === null ? undefined : selectedRange();
                if (extended) {
                    if (rangeAllowed(extended.start, extended.end)) confirmRange(extended);
                } else pick(effectiveCursor());
                break;
            }
            case "Escape":
                if (rangeFrom() !== null) {
                    event.preventDefault();
                    setRangeFrom(null);
                    setHoveredDay(null);
                } else if (selectedRange() || rangeAnchor.current !== null) {
                    event.preventDefault();
                    rangeAnchor.current = null;
                    setSelectedRange(undefined);
                }
                break;
            case "t":
            case "T":
                if (p.today == null || event.ctrlKey || event.metaKey || event.altKey) break;
                event.preventDefault();
                navigateTo(p.today);
                moveCursor(p.today);
                break;
        }
        if (extending && extendTo !== null && rangeAnchor.current !== null)
            setRange(rangeAnchor.current, extendTo);
    }

    function onDayCellClick(isoDate: string, event: MouseEvent): void {
        if (event.shiftKey && rangeFrom() === null && !disabledDay(isoDate)) {
            // Shift+click picks a range from the picked day (or the cursor) to here, and confirms it.
            const a = (
                selectedDate() && !selectedRange() ? selectedDate() : effectiveCursor()
            ) as string;
            const range = inOrder(a, isoDate);
            setCursor(isoDate);
            if (!rangeAllowed(range.start, range.end)) return;
            setRange(range.start, range.end);
            confirmRange(range);
            return;
        }
        setCursor(isoDate);
        rangeAnchor.current = null;
        pick(isoDate);
    }

    const openEvent = (calendarEvent: CalendarEvent) => p.onEventClick?.(calendarEvent);

    // ---------------------------------------------------------------
    // Typed fields, inline editing (agenda), export
    // ---------------------------------------------------------------

    const isFieldEditable = (f: CalendarEventField) => !!p.onFieldEdit && isEditableField(f);
    const eventFieldText = (f: ResolvedField, calendarEvent: CalendarEvent): string =>
        fieldTextOf(f, calendarEvent.values);
    function fieldText(calendarEvent: CalendarEvent, fieldId: string): string {
        const f = resolvedFields().find((x) => x.id === fieldId);
        return f ? eventFieldText(f, calendarEvent) : "";
    }
    function announce(message: string | undefined): void {
        if (message) setStatusMessage(message);
    }
    const eventTitle = (calendarEvent: CalendarEvent): string =>
        typeof calendarEvent.title === "string" ? calendarEvent.title : calendarEvent.id;

    /** The field being edited, if any: the draft is the editor's text. A ref mirrors it so a blur that lands in the same event as Enter sees it cleared. */
    type Editing = {
        eventId: string;
        fieldId: string;
        draft: Draft;
        invalid?: boolean;
        error?: string;
    };
    const [editing, setEditingState] = createSignal<Editing | null>(null);
    const editingRef: { current: Editing | null | null } = { current: null };
    function setEditing(next: Editing | null): void {
        editingRef.current = next;
        setEditingState(next);
    }

    /** A field, and what it says when its save failed with no editor open (an undo). */
    type SaveAt = { eventId: string; fieldId: string; error?: string };
    // One save at a time, so its answer always has a field to go back to (P89-T1b). Handlers read the ref; the signal draws.
    const savingRef: { current: SaveAt | null } = { current: null };
    const [saving, setSavingState] = createSignal<SaveAt | null>(null);
    const [saveError, setSaveError] = createSignal<SaveAt | null>(null);
    function setSaving(next: SaveAt | null): void {
        savingRef.current = next;
        setSavingState(next);
    }
    const isAt = (at: SaveAt | null | undefined, eventId: string, fieldId: string): at is SaveAt =>
        at?.eventId === eventId && at.fieldId === fieldId;
    /** A press on another control of this component leaves the editor; the edit is saved once its click has arrived (P89-T1c). */
    const press = createEditPress();
    onSettled(() => press.watch(rootRef.current!));
    let gone = false;
    onCleanup(() => {
        gone = true;
    });

    /** Whether an edit has to wait for the save under way; says which one it waits for. */
    function waitsForSave(): boolean {
        const at = savingRef.current;
        if (!at) return false;
        const calendarEvent = eventById().get(at.eventId);
        const f = resolvedFields().find((x) => x.id === at.fieldId);
        if (calendarEvent && f)
            announce(p.labels?.savingEdit?.(eventTitle(calendarEvent), f.header));
        return true;
    }

    /**
     * Hands an edit to `onFieldEdit`. `saved` runs once the edit is certain, and then `after`, unless the person has moved on from
     * the editor while the save ran.
     */
    function report(
        calendarEvent: CalendarEvent,
        f: ResolvedField,
        value: unknown,
        previous: unknown,
        saved: () => void,
        after?: () => void,
    ): void {
        const at = { eventId: calendarEvent.id, fieldId: f.id };
        setSaveError(null);
        const certain = handOverEdit(() => p.onFieldEdit?.({ ...at, value, previous }), {
            busy: (on) => setSaving(on ? at : null),
            // Cleared first, so the same failure twice is announced twice.
            waiting: () =>
                setStatusMessage(p.labels?.savingEdit?.(eventTitle(calendarEvent), f.header) ?? ""),
            settle: (finish) => settle(".calendar-view-field-editor", finish, after),
            saved,
            refused: (reason) => {
                const text = saveErrorText(
                    reason,
                    p.labels?.saveFailed?.(eventTitle(calendarEvent), f.header),
                );
                const current = editingRef.current;
                if (current && isAt(current, at.eventId, at.fieldId))
                    setEditing({ ...current, error: text, invalid: true });
                else setSaveError({ ...at, error: text });
                announce(
                    text === reason
                        ? (p.labels?.editRefused?.(eventTitle(calendarEvent), f.header, text) ??
                              text)
                        : text,
                );
                warnMissingProp(
                    "CalendarView",
                    "labels.saveFailed",
                    text,
                    "A save failed and nothing says so.",
                );
            },
        });
        if (certain) after?.();
    }

    /** What a settled save does: nothing once the component is gone, and `after` only if the person is still in the editor. */
    function settle(editor: string, finish: () => void, after?: () => void): void {
        if (gone) return;
        const inEditor = rootRef.current?.querySelector(editor) === document.activeElement;
        finish();
        if (inEditor && !editingRef.current) after?.();
    }

    /** Typing in the editor answers its message. */
    function setDraft(draft: Draft): void {
        const current = editingRef.current;
        if (!current) return;
        setEditing({ eventId: current.eventId, fieldId: current.fieldId, draft });
    }

    /** A choice commits at once. A select has no read-only state, so one made during a save is put back. */
    function onSelectChange(select: HTMLSelectElement): void {
        if (waitsForSave()) {
            select.value = String(editingRef.current?.draft ?? "");
            return;
        }
        setDraft(select.value);
        commitAndFocus();
    }

    /** What a field says beside it when its save failed. */
    const errorAt = (eventId: string, fieldId: string): string | undefined =>
        [editing(), saveError()].find((x) => isAt(x, eventId, fieldId))?.error;
    const fieldError = (eventId: string, fieldId: string) => (
        <Show when={errorAt(eventId, fieldId)}>
            <span
                class="calendar-view-field-error"
                id={`${baseId}-fe-${eventId}-${fieldId}`}
            >
                {errorAt(eventId, fieldId)}
            </span>
        </Show>
    );

    function startFieldEdit(calendarEvent: CalendarEvent, f: ResolvedField): void {
        if (!isFieldEditable(f) || waitsForSave()) return;
        setSaveError(null);
        setEditing({
            eventId: calendarEvent.id,
            fieldId: f.id,
            draft: draftOf(f, calendarEvent.values),
        });
        pendingFieldFocus.current = { kind: "editor" };
    }

    /** Accept the edit and go back to the field's button. */
    function commitAndFocus(): void {
        const current = editingRef.current;
        if (!current) return;
        const { eventId, fieldId } = current;
        commitFieldEdit(() => {
            pendingFieldFocus.current = { kind: "field", eventId, fieldId };
        });
    }

    /** Accept the edit, or refuse it (keeping the editor open) when the value does not fit the field's type. `after` runs once it is accepted or unchanged. */
    function commitFieldEdit(after?: () => void): void {
        if (waitsForSave()) return;
        const current = editingRef.current;
        if (!current) return;
        const { eventId, fieldId, draft } = current;
        const calendarEvent = eventById().get(eventId);
        const f = resolvedFields().find((x) => x.id === fieldId);
        if (!calendarEvent || !f) {
            setEditing(null);
            return after?.();
        }
        const outcome = evaluateEdit(f, calendarEvent.values, draft);
        if (outcome.invalid) {
            setEditing({ ...current, invalid: true });
            announce(
                (outcome.message
                    ? p.labels?.editRefused?.(eventTitle(calendarEvent), f.header, outcome.message)
                    : undefined) ?? p.labels?.editInvalid?.(eventTitle(calendarEvent), f.header),
            );
            return;
        }
        if (!outcome.changed) {
            setEditing(null);
            return after?.();
        }
        const { value, previous, text } = outcome;
        report(
            calendarEvent,
            f,
            value,
            previous,
            () => {
                setEditing(null);
                historyRef.current = recordEdit(historyRef.current, {
                    ownerId: eventId,
                    fieldId,
                    value,
                    previous,
                });
                announce(p.labels?.editAnnouncement?.(eventTitle(calendarEvent), f.header, text));
            },
            after,
        );
    }

    function cancelFieldEdit(): void {
        const current = editingRef.current;
        // A save under way cannot be called back, so its editor waits for the answer.
        if (!current || waitsForSave()) return;
        setEditing(null);
        pendingFieldFocus.current = {
            kind: "field",
            eventId: current.eventId,
            fieldId: current.fieldId,
        };
    }

    /** Accepted field edits, for Ctrl/Cmd+Z. The consumer owns the data, so an undo is reported through `onFieldEdit` like any edit. */
    const historyRef: { current: EditHistory } = { current: EMPTY_HISTORY };

    /** Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z (Ctrl+Y): put an earlier value back, or re-apply it, through `onFieldEdit`. */
    function stepHistory(direction: "undo" | "redo"): void {
        // Never over a later change (P80-T2): the field must still hold what the step left, and still be editable
        // (P98-T5), or the step is dropped.
        if (waitsForSave()) return;
        const stack = direction === "undo" ? historyRef.current.undo : historyRef.current.redo;
        const top = stack[stack.length - 1];
        if (!top) return;
        const calendarEvent = eventById().get(top.ownerId);
        const f = resolvedFields().find((x) => x.id === top.fieldId);
        const now =
            calendarEvent && f
                ? {
                      current: fieldValue(f, calendarEvent.values),
                      equals: isFieldEditable(f) ? sameValue : () => false,
                  }
                : undefined;
        const step =
            direction === "undo"
                ? undoEdit(historyRef.current, now)
                : redoEdit(historyRef.current, now);
        if (step.skipped) {
            historyRef.current = step.history;
            const skipped =
                calendarEvent && f
                    ? p.labels?.undoSkipped?.(eventTitle(calendarEvent), f.header)
                    : undefined;
            if (skipped) setStatusMessage(skipped);
            return;
        }
        if (!step.record || !calendarEvent || !f) return;
        const { fieldId, value, previous } = step.record;
        const restored = direction === "undo" ? previous : value;
        const replaced = direction === "undo" ? value : previous;
        const text =
            restored === null || restored === undefined
                ? ""
                : f.format
                  ? f.format(restored, { ...(calendarEvent.values ?? {}), [fieldId]: restored })
                  : String(restored);
        report(calendarEvent, f, restored, replaced, () => {
            // A step whose save failed is still there to try again.
            historyRef.current = step.history;
            announce(
                (direction === "undo" ? p.labels?.undoAnnouncement : p.labels?.redoAnnouncement)?.(
                    eventTitle(calendarEvent),
                    f.header,
                    text,
                ),
            );
        });
    }

    /** Undo / redo from anywhere in the calendar except inside a field editor (which keeps the browser's own undo). */
    function onRootKeyDown(event: KeyboardEvent): void {
        if (
            !p.onFieldEdit ||
            (event.target as HTMLElement).closest(
                ".calendar-view-field-editor, input, select, textarea",
            )
        )
            return;
        const action = historyKey(event);
        if (!action) return;
        event.preventDefault();
        stepHistory(action);
    }

    function onFieldEditorKeyDown(event: KeyboardEvent): void {
        // The editor owns its keys. While an IME composes, Enter, Escape and Tab belong to the IME: some browsers
        // report the confirming Enter with `isComposing` already false but keyCode 229.
        event.stopPropagation();
        if (event.isComposing || event.keyCode === 229) return;
        if (event.key === "Enter") {
            event.preventDefault();
            commitAndFocus();
        } else if (event.key === "Escape") {
            event.preventDefault();
            cancelFieldEdit();
        } else if (event.key === "Tab" && editingRef.current) {
            // Tab commits and moves to the event's next (Shift+Tab: previous) editable field; past the last, it moves on.
            const current = editingRef.current;
            const calendarEvent = eventById().get(current.eventId);
            const next = neighbourField(
                resolvedFields().filter(isFieldEditable),
                current.fieldId,
                event.shiftKey,
            );
            if (calendarEvent && next) {
                event.preventDefault();
                const { eventId } = current;
                // Opened once the DOM is up to date, so it starts from what the save left, not from what it began with.
                commitFieldEdit(() => {
                    pendingFieldFocus.current = { kind: "edit", eventId, fieldId: next.id };
                });
            } else {
                commitFieldEdit();
            }
        }
    }

    /** The first and last day an event covers. */
    const eventSpan = (calendarEvent: CalendarEvent): { start: string; end: string } | null =>
        calendarEvent.date
            ? { start: calendarEvent.date, end: calendarEvent.date }
            : calendarEvent.start && calendarEvent.end
              ? { start: calendarEvent.start, end: calendarEvent.end }
              : null;

    const exportEvents = () =>
        (() => {
            const dated = events().filter((e) => eventSpan(e) !== null);
            const kept =
                p.exportScope === "all"
                    ? dated
                    : dated.filter((e) => {
                          const span = eventSpan(e)!;
                          return span.start <= periodEnd() && span.end >= periodStart();
                      });
            return kept.sort((a, b) => eventSpan(a)!.start.localeCompare(eventSpan(b)!.start));
        })();
    const hasExportButtons = () =>
        !!p.labels?.exportHeaders &&
        !!(p.labels.copy || p.labels.exportCsv || p.labels.exportTsv || p.labels.exportExcel);
    const exportFieldList = () => exportableFields(resolvedFields());

    async function finishCopy(table: { headers: string[]; rows: unknown[][] }): Promise<void> {
        const text = toClipboardText(table);
        if (p.onCopy?.({ text, rowCount: table.rows.length }) === false) return;
        const ok = await copyToClipboard(text);
        const message = ok ? p.labels?.copyAnnouncement?.(table.rows.length) : p.labels?.copyFailed;
        if (message) setStatusMessage(message);
    }

    function runExport(format: ExportFormat | "copy"): void {
        const h = p.labels?.exportHeaders;
        if (!h) return;
        const headers = [h.title, h.start, h.end, ...exportFieldList().map((f) => f.header)];
        const body = exportEvents().map((calendarEvent) => {
            const span = eventSpan(calendarEvent)!;
            return [
                eventTitle(calendarEvent),
                civilDateToDate(span.start),
                civilDateToDate(span.end),
                ...exportFieldList().map((f) => exportFieldCell(f, calendarEvent.values)),
            ];
        });
        if (format === "copy") {
            void finishCopy({ headers, rows: body });
            return;
        }
        const filename = exportFilename(p.exportFilename, format);
        const blob = exportBlob({ headers, rows: body }, format, { sheetName: p.exportFilename });
        if (p.onExport?.({ format, filename, eventCount: body.length, blob }) === false) return;
        downloadBlob(blob, filename);
        const message = p.labels?.exportAnnouncement?.(format, body.length, filename);
        if (message) setStatusMessage(message);
    }

    return (
        <div
            ref={(el) => (rootRef.current = el)}
            class={`calendar-view ${p.class}`.trim()}
            onKeyDown={onRootKeyDown}
            {...restProps}
        >
            {(p.labels?.periodTitle ||
                p.labels?.dayView ||
                p.labels?.weekView ||
                p.labels?.fourWeekView ||
                p.labels?.monthView ||
                p.labels?.agendaView) && (
                <div class="calendar-view-toolbar">
                    <div
                        class="calendar-view-switcher"
                        role="group"
                    >
                        {p.labels?.dayView && (
                            <button
                                type="button"
                                class="calendar-view-switcher-button calendar-view-switcher-button-day"
                                aria-pressed={attr(view() === "day")}
                                onClick={() => changeView("day")}
                            >
                                {p.labels.dayView}
                            </button>
                        )}
                        {p.labels?.weekView && (
                            <button
                                type="button"
                                class="calendar-view-switcher-button calendar-view-switcher-button-week"
                                aria-pressed={attr(view() === "week")}
                                onClick={() => changeView("week")}
                            >
                                {p.labels.weekView}
                            </button>
                        )}
                        {p.labels?.fourWeekView && (
                            <button
                                type="button"
                                class="calendar-view-switcher-button calendar-view-switcher-button-four-week"
                                aria-pressed={attr(view() === "four-week")}
                                onClick={() => changeView("four-week")}
                            >
                                {p.labels.fourWeekView}
                            </button>
                        )}
                        {p.labels?.monthView && (
                            <button
                                type="button"
                                class="calendar-view-switcher-button calendar-view-switcher-button-month"
                                aria-pressed={attr(view() === "month")}
                                onClick={() => changeView("month")}
                            >
                                {p.labels.monthView}
                            </button>
                        )}
                        {p.labels?.agendaView && (
                            <button
                                type="button"
                                class="calendar-view-switcher-button calendar-view-switcher-button-agenda"
                                aria-pressed={attr(view() === "agenda")}
                                onClick={() => changeView("agenda")}
                            >
                                {p.labels.agendaView}
                            </button>
                        )}
                    </div>
                    <div class="calendar-view-nav">
                        <button
                            type="button"
                            class="calendar-view-previous-button"
                            aria-label={p.labels?.previous?.(view())}
                            aria-disabled={attr(atMinLimit() ? true : undefined)}
                            onClick={() => stepView(-1)}
                        >
                            ‹
                        </button>
                        {p.labels?.periodTitle && (
                            <span class="calendar-view-title">
                                {p.labels.periodTitle(
                                    view(),
                                    periodStart(),
                                    periodEnd(),
                                    anchorDate(),
                                )}
                            </span>
                        )}
                        {p.labels?.today && (
                            <button
                                type="button"
                                class="calendar-view-today-button"
                                disabled={p.today == null}
                                aria-disabled={attr(
                                    p.today != null && todayOutOfRange() ? true : undefined,
                                )}
                                onClick={goToday}
                            >
                                {p.labels.today}
                            </button>
                        )}
                        <button
                            type="button"
                            class="calendar-view-next-button"
                            aria-label={p.labels?.next?.(view())}
                            aria-disabled={attr(atMaxLimit() ? true : undefined)}
                            onClick={() => stepView(1)}
                        >
                            ›
                        </button>
                    </div>
                </div>
            )}

            {p.labels?.search && (
                <SearchInput
                    class="calendar-view-search"
                    label={p.labels.search}
                    value={search()}
                    onChange={(next) => {
                        setSearchInner(next);
                        p.onSearchChange?.(next);
                    }}
                    onKeyDown={(e: KeyboardEvent) => {
                        if (e.key === "Escape" && search() !== "") {
                            e.preventDefault();
                            setSearchInner("");
                            p.onSearchChange?.("");
                        }
                    }}
                />
            )}

            {hasExportButtons() && (
                <div
                    class="calendar-view-export"
                    role="group"
                    aria-label={p.labels?.export}
                >
                    {p.labels?.copy && (
                        <button
                            type="button"
                            class="calendar-view-export-button"
                            data-calendar-export-format="copy"
                            disabled={exportEvents().length === 0}
                            onClick={() => runExport("copy")}
                        >
                            {p.labels.copy}
                        </button>
                    )}
                    {p.labels?.exportCsv && (
                        <button
                            type="button"
                            class="calendar-view-export-button"
                            data-calendar-export-format="csv"
                            disabled={exportEvents().length === 0}
                            onClick={() => runExport("csv")}
                        >
                            {p.labels.exportCsv}
                        </button>
                    )}
                    {p.labels?.exportTsv && (
                        <button
                            type="button"
                            class="calendar-view-export-button"
                            data-calendar-export-format="tsv"
                            disabled={exportEvents().length === 0}
                            onClick={() => runExport("tsv")}
                        >
                            {p.labels.exportTsv}
                        </button>
                    )}
                    {p.labels?.exportExcel && (
                        <button
                            type="button"
                            class="calendar-view-export-button"
                            data-calendar-export-format="xlsx"
                            disabled={exportEvents().length === 0}
                            onClick={() => runExport("xlsx")}
                        >
                            {p.labels.exportExcel}
                        </button>
                    )}
                </div>
            )}

            {view() === "agenda" ? (
                <>
                    {/* The agenda is a plain list of days, not a grid: ordinary tab stops, no roving cursor. */}
                    <ol
                        class="calendar-view-agenda"
                        aria-label={p.label}
                    >
                        <For each={agendaDays()}>
                            {(d) => {
                                const weekday = () => weekdayOf(d);
                                const dayEvents = () => eventMap().get(d) ?? [];
                                const isToday = () => p.today != null && d === p.today;
                                const dayRanges = () => rangesFor(d);
                                const disabled = () => disabledDay(d);
                                return (
                                    <li
                                        class="calendar-view-agenda-day"
                                        data-date={attr(d)}
                                        data-today={attr(isToday() ? "" : undefined)}
                                        data-weekend={attr(isWeekend(weekday()) ? "" : undefined)}
                                        data-range={attr(
                                            dayRanges().length
                                                ? dayRanges()
                                                      .map((r) => r.kind ?? "range")
                                                      .join(" ")
                                                : undefined,
                                        )}
                                        aria-current={attr(isToday() ? "date" : undefined)}
                                    >
                                        <time
                                            class="calendar-view-agenda-date"
                                            datetime={d}
                                            data-visually-hidden={attr(
                                                p.agendaDate ? undefined : "",
                                            )}
                                            style={
                                                p.agendaDate
                                                    ? undefined
                                                    : {
                                                          position: "absolute",
                                                          width: "1px",
                                                          height: "1px",
                                                          overflow: "hidden",
                                                          "clip-path": "inset(50%)",
                                                          "white-space": "nowrap",
                                                      }
                                            }
                                        >
                                            {p.labels?.day?.(d, weekday(), false) ?? d}
                                        </time>
                                        {dayRanges().map(
                                            (range) =>
                                                range.label && (
                                                    <span class="calendar-view-range-label">
                                                        {range.label}
                                                    </span>
                                                ),
                                        )}
                                        {p.day ? (
                                            p.day({
                                                date: d,
                                                events: dayEvents(),
                                                visibleEvents:
                                                    p.maxEvents == null
                                                        ? dayEvents()
                                                        : dayEvents().slice(
                                                              0,
                                                              Math.max(0, p.maxEvents),
                                                          ),
                                                hiddenCount:
                                                    p.maxEvents == null
                                                        ? 0
                                                        : Math.max(
                                                              0,
                                                              dayEvents().length -
                                                                  Math.max(0, p.maxEvents),
                                                          ),
                                                isToday: isToday(),
                                                outsidePeriod: false,
                                                selected: false,
                                                disabled: disabled(),
                                                inRange: false,
                                                ranges: dayRanges(),
                                                openEvent,
                                                fieldText,
                                                eventProps,
                                            })
                                        ) : dayEvents().length > 0 ? (
                                            <ul class="calendar-view-agenda-events">
                                                <For
                                                    each={dayEvents()}
                                                    keyed={(calendarEvent) => calendarEvent.id}
                                                >
                                                    {(calendarEvent) => (
                                                        <li data-event-key={calendarEvent().id}>
                                                            <button
                                                                type="button"
                                                                class="calendar-view-event"
                                                                onClick={() =>
                                                                    openEvent(calendarEvent())
                                                                }
                                                            >
                                                                {searching()
                                                                    ? highlightSegments(
                                                                          eventTitle(
                                                                              calendarEvent(),
                                                                          ),
                                                                          search(),
                                                                      ).map((part, i) =>
                                                                          part.match ? (
                                                                              <Mark class="calendar-view-match">
                                                                                  {part.text}
                                                                              </Mark>
                                                                          ) : (
                                                                              <>{part.text}</>
                                                                          ),
                                                                      )
                                                                    : eventTitle(calendarEvent())}
                                                            </button>
                                                            {resolvedFields().length > 0 && (
                                                                <span class="calendar-view-event-fields">
                                                                    <For
                                                                        each={resolvedFields()}
                                                                        keyed={(f) => f.id}
                                                                    >
                                                                        {(f) => {
                                                                            // Rebuilt only when this item starts or stops editing, never on a keystroke in its editor.
                                                                            const editingThis =
                                                                                createMemo(
                                                                                    () =>
                                                                                        editing()
                                                                                            ?.eventId ===
                                                                                            calendarEvent()
                                                                                                .id &&
                                                                                        editing()
                                                                                            ?.fieldId ===
                                                                                            f().id,
                                                                                );
                                                                            // Read where they are drawn, so new data shows without a rebuild.
                                                                            const text = () =>
                                                                                eventFieldText(
                                                                                    f(),
                                                                                    calendarEvent(),
                                                                                );
                                                                            const editable = () =>
                                                                                isFieldEditable(
                                                                                    f(),
                                                                                );
                                                                            const drawn =
                                                                                createMemo(
                                                                                    () =>
                                                                                        text() !==
                                                                                            "" ||
                                                                                        editable(),
                                                                                );
                                                                            return (
                                                                                <>
                                                                                    {(() => {
                                                                                        editingThis();
                                                                                        drawn();
                                                                                        return untrack(
                                                                                            () => {
                                                                                                const nameId = `${baseId}-fn-${calendarEvent().id}-${f().id}`;
                                                                                                const valueId = `${baseId}-fv-${calendarEvent().id}-${f().id}`;
                                                                                                if (
                                                                                                    editing() &&
                                                                                                    editing()!
                                                                                                        .eventId ===
                                                                                                        calendarEvent()
                                                                                                            .id &&
                                                                                                    editing()!
                                                                                                        .fieldId ===
                                                                                                        f()
                                                                                                            .id
                                                                                                ) {
                                                                                                    const kind =
                                                                                                        editorKind(
                                                                                                            f(),
                                                                                                        );
                                                                                                    return (
                                                                                                        <span
                                                                                                            class="calendar-view-event-field"
                                                                                                            data-field={attr(
                                                                                                                f()
                                                                                                                    .id,
                                                                                                            )}
                                                                                                            aria-busy={attr(
                                                                                                                isAt(
                                                                                                                    saving(),
                                                                                                                    calendarEvent()
                                                                                                                        .id,
                                                                                                                    f()
                                                                                                                        .id,
                                                                                                                )
                                                                                                                    ? "true"
                                                                                                                    : undefined,
                                                                                                            )}
                                                                                                            data-editing=""
                                                                                                        >
                                                                                                            <span
                                                                                                                class="calendar-view-event-field-name"
                                                                                                                id={
                                                                                                                    nameId
                                                                                                                }
                                                                                                            >
                                                                                                                {
                                                                                                                    f()
                                                                                                                        .header
                                                                                                                }
                                                                                                            </span>{" "}
                                                                                                            {kind ===
                                                                                                                "select" ||
                                                                                                            kind ===
                                                                                                                "radio" ? (
                                                                                                                <select
                                                                                                                    class="calendar-view-field-editor"
                                                                                                                    aria-label={
                                                                                                                        f()
                                                                                                                            .editLabel ??
                                                                                                                        f()
                                                                                                                            .header
                                                                                                                    }
                                                                                                                    aria-invalid={attr(
                                                                                                                        editing()!
                                                                                                                            .invalid
                                                                                                                            ? true
                                                                                                                            : undefined,
                                                                                                                    )}
                                                                                                                    aria-describedby={attr(
                                                                                                                        editing()
                                                                                                                            ?.error
                                                                                                                            ? `${baseId}-fe-${calendarEvent().id}-${f().id}`
                                                                                                                            : undefined,
                                                                                                                    )}
                                                                                                                    value={String(
                                                                                                                        editing()!
                                                                                                                            .draft ??
                                                                                                                            "",
                                                                                                                    )}
                                                                                                                    aria-disabled={attr(
                                                                                                                        saving()
                                                                                                                            ? "true"
                                                                                                                            : undefined,
                                                                                                                    )}
                                                                                                                    onChange={(
                                                                                                                        e,
                                                                                                                    ) =>
                                                                                                                        onSelectChange(
                                                                                                                            e.currentTarget,
                                                                                                                        )
                                                                                                                    }
                                                                                                                    onKeyDown={
                                                                                                                        onFieldEditorKeyDown
                                                                                                                    }
                                                                                                                    onBlur={() => {
                                                                                                                        if (
                                                                                                                            !redrawing
                                                                                                                        )
                                                                                                                            press.left(
                                                                                                                                () =>
                                                                                                                                    commitFieldEdit(),
                                                                                                                            );
                                                                                                                    }}
                                                                                                                >
                                                                                                                    <option value="" />
                                                                                                                    {(
                                                                                                                        f()
                                                                                                                            .options ??
                                                                                                                        []
                                                                                                                    ).map(
                                                                                                                        (
                                                                                                                            option,
                                                                                                                        ) => (
                                                                                                                            <option
                                                                                                                                value={
                                                                                                                                    option.id
                                                                                                                                }
                                                                                                                                disabled={
                                                                                                                                    option.disabled
                                                                                                                                }
                                                                                                                            >
                                                                                                                                {
                                                                                                                                    option.label
                                                                                                                                }
                                                                                                                            </option>
                                                                                                                        ),
                                                                                                                    )}
                                                                                                                </select>
                                                                                                            ) : (
                                                                                                                <input
                                                                                                                    class="calendar-view-field-editor"
                                                                                                                    aria-label={
                                                                                                                        f()
                                                                                                                            .editLabel ??
                                                                                                                        f()
                                                                                                                            .header
                                                                                                                    }
                                                                                                                    aria-invalid={attr(
                                                                                                                        editing()!
                                                                                                                            .invalid
                                                                                                                            ? true
                                                                                                                            : undefined,
                                                                                                                    )}
                                                                                                                    aria-describedby={attr(
                                                                                                                        editing()
                                                                                                                            ?.error
                                                                                                                            ? `${baseId}-fe-${calendarEvent().id}-${f().id}`
                                                                                                                            : undefined,
                                                                                                                    )}
                                                                                                                    type={
                                                                                                                        kind ===
                                                                                                                        "number"
                                                                                                                            ? "number"
                                                                                                                            : kind ===
                                                                                                                                "date"
                                                                                                                              ? "date"
                                                                                                                              : kind ===
                                                                                                                                  "time"
                                                                                                                                ? "time"
                                                                                                                                : "text"
                                                                                                                    }
                                                                                                                    inputmode={
                                                                                                                        kind ===
                                                                                                                        "number"
                                                                                                                            ? "decimal"
                                                                                                                            : undefined
                                                                                                                    }
                                                                                                                    value={String(
                                                                                                                        editing()!
                                                                                                                            .draft ??
                                                                                                                            "",
                                                                                                                    )}
                                                                                                                    defaultValue={String(
                                                                                                                        editing()!
                                                                                                                            .draft ??
                                                                                                                            "",
                                                                                                                    )}
                                                                                                                    readonly={
                                                                                                                        !!saving()
                                                                                                                    }
                                                                                                                    onInput={(
                                                                                                                        e,
                                                                                                                    ) =>
                                                                                                                        setDraft(
                                                                                                                            e
                                                                                                                                .currentTarget
                                                                                                                                .value,
                                                                                                                        )
                                                                                                                    }
                                                                                                                    onKeyDown={
                                                                                                                        onFieldEditorKeyDown
                                                                                                                    }
                                                                                                                    onBlur={() => {
                                                                                                                        if (
                                                                                                                            !redrawing
                                                                                                                        )
                                                                                                                            press.left(
                                                                                                                                () =>
                                                                                                                                    commitFieldEdit(),
                                                                                                                            );
                                                                                                                    }}
                                                                                                                />
                                                                                                            )}
                                                                                                            {fieldError(
                                                                                                                calendarEvent()
                                                                                                                    .id,
                                                                                                                f()
                                                                                                                    .id,
                                                                                                            )}
                                                                                                        </span>
                                                                                                    );
                                                                                                }
                                                                                                if (
                                                                                                    !drawn()
                                                                                                )
                                                                                                    return null;
                                                                                                return (
                                                                                                    <span
                                                                                                        class="calendar-view-event-field"
                                                                                                        data-field={attr(
                                                                                                            f()
                                                                                                                .id,
                                                                                                        )}
                                                                                                        aria-busy={attr(
                                                                                                            isAt(
                                                                                                                saving(),
                                                                                                                calendarEvent()
                                                                                                                    .id,
                                                                                                                f()
                                                                                                                    .id,
                                                                                                            )
                                                                                                                ? "true"
                                                                                                                : undefined,
                                                                                                        )}
                                                                                                        data-type={attr(
                                                                                                            f()
                                                                                                                .type ??
                                                                                                                "text",
                                                                                                        )}
                                                                                                    >
                                                                                                        <span
                                                                                                            class="calendar-view-event-field-name"
                                                                                                            id={
                                                                                                                nameId
                                                                                                            }
                                                                                                        >
                                                                                                            {
                                                                                                                f()
                                                                                                                    .header
                                                                                                            }
                                                                                                        </span>{" "}
                                                                                                        {editable() ? (
                                                                                                            <button
                                                                                                                type="button"
                                                                                                                class="calendar-view-field-button"
                                                                                                                id={
                                                                                                                    valueId
                                                                                                                }
                                                                                                                aria-labelledby={`${nameId} ${valueId}`}
                                                                                                                onClick={() =>
                                                                                                                    startFieldEdit(
                                                                                                                        calendarEvent(),
                                                                                                                        f(),
                                                                                                                    )
                                                                                                                }
                                                                                                            >
                                                                                                                {text()}
                                                                                                            </button>
                                                                                                        ) : (
                                                                                                            <span class="calendar-view-event-field-value">
                                                                                                                {text()}
                                                                                                            </span>
                                                                                                        )}
                                                                                                        {fieldError(
                                                                                                            calendarEvent()
                                                                                                                .id,
                                                                                                            f()
                                                                                                                .id,
                                                                                                        )}
                                                                                                    </span>
                                                                                                );
                                                                                            },
                                                                                        );
                                                                                    })()}
                                                                                </>
                                                                            );
                                                                        }}
                                                                    </For>
                                                                </span>
                                                            )}
                                                        </li>
                                                    )}
                                                </For>
                                            </ul>
                                        ) : null}
                                    </li>
                                );
                            }}
                        </For>
                    </ol>
                    {agendaDays().length === 0 && p.labels?.agendaEmpty && (
                        <p class="calendar-view-agenda-empty">{p.labels.agendaEmpty}</p>
                    )}
                </>
            ) : (
                <CalendarTable
                    label={p.label}
                    data-consumer-keys="true"
                    aria-multiselectable={multiselectable() ? "true" : undefined}
                    class="calendar-view-table"
                    onKeyDown={onGridKeyDown}
                >
                    <CalendarTableHead>
                        <CalendarTableRow>
                            {p.showWeekNumbers && (
                                <CalendarTableTH
                                    scope="col"
                                    data-week-number-header=""
                                >
                                    {p.labels?.weekNumberHeader ?? ""}
                                </CalendarTableTH>
                            )}
                            {Array.from({ length: view() === "day" ? 1 : 7 }, (_, i) => {
                                const weekday =
                                    view() === "day"
                                        ? weekdayOf(anchorDate())
                                        : (firstDayOfWeek() + i) % 7;
                                return (
                                    <CalendarTableTH
                                        scope="col"
                                        data-weekend={attr(isWeekend(weekday) ? "" : undefined)}
                                    >
                                        {p.labels?.weekdayAbbr ? (
                                            <abbr
                                                title={
                                                    p.labels.weekday?.(weekday) ??
                                                    p.labels.weekdayAbbr(weekday)
                                                }
                                            >
                                                {p.labels.weekdayAbbr(weekday)}
                                            </abbr>
                                        ) : p.labels?.weekday ? (
                                            p.labels.weekday(weekday)
                                        ) : null}
                                    </CalendarTableTH>
                                );
                            })}
                        </CalendarTableRow>
                    </CalendarTableHead>
                    <CalendarTableBody>
                        {days().map((week, rowIndex) => (
                            <CalendarTableRow>
                                {p.showWeekNumbers && (
                                    <CalendarTableTH
                                        scope="row"
                                        data-week-number={attr(weekNumberOf(week))}
                                        aria-label={p.labels?.weekNumber?.(weekNumberOf(week))}
                                    >
                                        {weekNumberOf(week)}
                                    </CalendarTableTH>
                                )}
                                {week.map((d) => {
                                    const weekday = () => weekdayOf(d);
                                    const outside = () => isOutsidePeriod(view(), d, anchorDate());
                                    const isToday = () => p.today != null && d === p.today;
                                    const dayEvents = () => eventMap().get(d) ?? [];
                                    const disabled = () => disabledDay(d);
                                    const picked = () =>
                                        p.selectionMode === "multiple"
                                            ? selectedDateSet().has(d)
                                            : p.selectionMode === "single" && selectedDate() === d;
                                    const inRange = () => inSelectedRange(d);
                                    const dayRanges = () => rangesFor(d);
                                    return (
                                        <CalendarTableTD
                                            selected={d === effectiveCursor()}
                                            today={isToday()}
                                            data-date={attr(d)}
                                            data-outside-period={attr(outside() ? "" : undefined)}
                                            data-weekend={attr(
                                                isWeekend(weekday()) ? "" : undefined,
                                            )}
                                            data-selected={attr(picked() ? "" : undefined)}
                                            aria-selected={
                                                picked() || inRange()
                                                    ? "true"
                                                    : multiselectable()
                                                      ? "false"
                                                      : undefined
                                            }
                                            data-disabled={attr(disabled() ? "" : undefined)}
                                            data-in-range={attr(inRange() ? "" : undefined)}
                                            data-range-start={attr(
                                                shownRange()?.start === d ? "" : undefined,
                                            )}
                                            data-range-end={attr(
                                                shownRange()?.end === d ? "" : undefined,
                                            )}
                                            data-range-preview={attr(
                                                rangeFrom() !== null && inRange() ? "" : undefined,
                                            )}
                                            onMouseEnter={() => {
                                                if (rangeFrom() !== null) setHoveredDay(d);
                                            }}
                                            data-range={attr(
                                                dayRanges().length
                                                    ? dayRanges()
                                                          .map((r) => r.kind ?? "range")
                                                          .join(" ")
                                                    : undefined,
                                            )}
                                            aria-disabled={attr(disabled() || undefined)}
                                            aria-label={p.labels?.day?.(d, weekday(), outside())}
                                            aria-describedby={
                                                rangeLabels(dayRanges())
                                                    ? `${baseId}-rg-${d}`
                                                    : undefined
                                            }
                                            onClick={(e: MouseEvent) => onDayCellClick(d, e)}
                                            onDragOver={(e: DragEvent) => {
                                                if (draggingEventId.current && p.onEventMove)
                                                    e.preventDefault();
                                            }}
                                            onDrop={(e: DragEvent) => onDayDrop(d, e)}
                                        >
                                            {rangeLabels(dayRanges()) ? (
                                                <span
                                                    id={`${baseId}-rg-${d}`}
                                                    hidden
                                                >
                                                    {rangeLabels(dayRanges())}
                                                </span>
                                            ) : null}
                                            {p.hideOutsideDays && outside() ? null : p.day ? (
                                                p.day({
                                                    date: d,
                                                    events: dayEvents(),
                                                    visibleEvents:
                                                        p.maxEvents == null
                                                            ? dayEvents()
                                                            : dayEvents().slice(
                                                                  0,
                                                                  Math.max(0, p.maxEvents),
                                                              ),
                                                    hiddenCount:
                                                        p.maxEvents == null
                                                            ? 0
                                                            : Math.max(
                                                                  0,
                                                                  dayEvents().length -
                                                                      Math.max(0, p.maxEvents),
                                                              ),
                                                    isToday: isToday(),
                                                    outsidePeriod: outside(),
                                                    selected: picked(),
                                                    disabled: disabled(),
                                                    inRange: inRange(),
                                                    ranges: dayRanges(),
                                                    openEvent,
                                                    fieldText,
                                                    eventProps,
                                                })
                                            ) : (
                                                <>
                                                    {parseIsoDate(d)?.day}
                                                    {dayRanges().map(
                                                        (range) =>
                                                            range.label && (
                                                                <span class="calendar-view-range-label">
                                                                    {range.label}
                                                                </span>
                                                            ),
                                                    )}
                                                    {/* With no day render prop each event is a button in its day, as in the Angular, HTML, Nunjucks,
                                                        Blazor and Alpine catalogs, so a grid never hides events the agenda lists (tasks.md P51-T7). */}
                                                    <For
                                                        each={dayEvents()}
                                                        keyed={(calendarEvent) => calendarEvent.id}
                                                    >
                                                        {(calendarEvent) => (
                                                            <button
                                                                type="button"
                                                                class="calendar-view-event"
                                                                data-event-key={calendarEvent().id}
                                                                {...(eventProps(
                                                                    calendarEvent(),
                                                                ) as JSX.ButtonHTMLAttributes<HTMLButtonElement>)}
                                                                onClick={(e: MouseEvent) => {
                                                                    e.stopPropagation();
                                                                    openEvent(calendarEvent());
                                                                }}
                                                            >
                                                                {eventTitle(calendarEvent())}
                                                            </button>
                                                        )}
                                                    </For>
                                                </>
                                            )}
                                        </CalendarTableTD>
                                    );
                                })}
                            </CalendarTableRow>
                        ))}
                    </CalendarTableBody>
                </CalendarTable>
            )}

            <div
                class="calendar-view-status"
                aria-live="polite"
            >
                {statusMessage()}
            </div>
        </div>
    );
}

export default CalendarView;
