<script
    lang="ts"
    module
>
    import {
        CalendarTable,
        CalendarTableBody,
        CalendarTableHead,
        CalendarTableRow,
        CalendarTableTD,
        CalendarTableTH,
        Mark,
        SearchInput,
    } from "@lilydesignsystem/svelte-headless";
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
    } from "@lilydesignsystem/svelte-date-time-picker";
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
        draftOf as fieldDraft,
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

    /** A marked range (a holiday, a closure, a school term). `label` is text a `day` snippet can render. */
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
     * Every field is optional, but its presence gates the control it
     * names — no baked-in English fallback, matching every other
     * helper's label-gating convention. See spec/index.md §5.
     */
    export type CalendarViewMessages = {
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
        /** Full accessible name for one day cell, e.g. "11, Tuesday, 6 January 2026". */
        day?: (isoDate: string, weekday: number, outsidePeriod: boolean) => string;
        /** Visible text for the week-number column header (e.g. "Wk"). */
        weekNumberHeader?: string;
        /** Accessible name for a week-number cell (e.g. "Week 3"). Without it the bare number is the name. */
        weekNumber?: (week: number) => string;
        /** `selectionMode="range"`: announced when the first end is chosen, to say so and what to do next: (that date). */
        rangeStartAnnouncement?: (date: string) => string;
        /** Announced when `isRangeAllowed` refuses a range: (its start, its end). */
        rangeRefused?: (start: string, end: string) => string;
        /** Announced as a range is extended with Shift+arrows or confirmed. */
        rangeAnnouncement?: (start: string, end: string) => string;
        /** Visible title of the shown period (e.g. "January 2026"; `anchorDate` is the date the view is anchored on, so a month or agenda title can name its month), rendered between the previous and next buttons. Gates the title. */
        periodTitle?: (
            view: CalendarView,
            start: string,
            end: string,
            anchorDate: string,
        ) => string;
        /** Announced after an event is moved to another day. */
        eventMoveAnnouncement?: (calendarEvent: CalendarEvent, toDate: string) => string;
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

    export type Props = {
        /** Accessible name for the calendar, passed through to CalendarTable. */
        label: string;
        /** Which period is shown. */
        view: CalendarView;
        /** ISO date the visible period is computed around. */
        anchorDate: string;
        /** Events to place into day cells. */
        events?: CalendarEvent[];
        /** Search, bindable: shows only the events whose text contains every word of it (any order, ignoring case and diacritics), in every view; the agenda wraps matches in `<mark class="calendar-view-match">`. Exports hold what the search leaves. Escape in the field clears it. Needs `messages.search` for the field; the prop works without. */
        search?: string;
        /** Hides events for which it returns false (a category, owner or status filter). Combines with `search`; both must pass. */
        filter?: (event: CalendarEvent) => boolean;
        /** Orders the events within a day (and so in the agenda). Stable. Without it events keep the order of `events`. */
        eventCompare?: (a: CalendarEvent, b: CalendarEvent) => number;
        /** The text `search` looks in. Defaults to the event's title and every field's text. */
        searchText?: (event: CalendarEvent) => string;
        /** Show the agenda on a narrow screen: a viewport narrower than this many pixels (for example `640`) reads as the agenda view, and goes back to `view` when it is wider. A view the user picks with the switcher is respected. SSR renders `view`; the switch happens on mount. Needs `matchMedia`; without it nothing changes. */
        agendaBelow?: number;
        /** Agenda view: show the date beside each day's events (default `true`). `false` hides it visually, keeping it for screen readers (a `<time>` with a `datetime`), for a layout that shows its own date. */
        agendaDate?: boolean;
        /** Agenda view: also list days with no events. Default false (only days with events). */
        agendaEmptyDays?: boolean;
        /** Cap on events shown per day: the day snippet gets `visibleEvents` (the first `maxEvents`) and `hiddenCount` for a "+N more" control. */
        maxEvents?: number;
        /** Month view: leave days outside the shown month empty (no number, no events; the cell keeps `data-outside-period`). */
        hideOutsideDays?: boolean;
        /** Weekday numbers (0 or 7 = Sunday, 1 = Monday … 6 = Saturday, so ISO 8601 and `Intl` numbers work) that are the weekend; those cells get `data-weekend`. Lily assumes none, since weekends differ by country. */
        weekendDays?: number[];
        /** Called when an event is moved to another day, by pointer drag-and-drop or Alt+arrow keys (a day, or a week with Up/Down) on a focused event element. The consumer updates `events`. Setting it turns the drag-and-drop on. */
        onEventMove?: (calendarEvent: CalendarEvent, toDate: string) => void;
        /** ISO date marking "today"; never computed internally (stays SSR-safe). */
        today?: string;
        /** BCP 47 locale, passed to firstDayOfWeekFor. */
        locale?: string;
        messages?: CalendarViewMessages;
        /** Fired whenever the visible period changes: view switch, previous/next/today, or a keyboard re-page. */
        onNavigate?: (view: CalendarView, start: string, end: string) => void;
        /** ISO date the user has picked (Enter/Space or click). Bindable; distinct from the keyboard cursor. */
        selectedDate?: string;
        /** `"multiple"`: Enter/Space or a click toggles a day in `selectedDates` instead of setting `selectedDate`. `"range"`: the first press chooses one end and the second the other, in either order, by touch, mouse or keyboard, with no Shift; the days between are previewed, and Escape drops the first end. Default `"single"`. */
        selectionMode?: "single" | "multiple" | "range";
        /** The picked days in `"multiple"` mode. Two-way bindable. */
        selectedDates?: string[];
        /** Earliest pickable ISO date; earlier days get `aria-disabled`, Previous stops (`aria-disabled`, still focusable) once no earlier day exists, Today and keyboard moves are clamped to it, and `messages.rangeLimit` announces the stop. */
        minDate?: string;
        /** Latest pickable ISO date; later days get `aria-disabled`, Next stops once no later day exists, and moves are clamped to it as for `minDate`. */
        maxDate?: string;
        /** Extra disabled-day test (holidays, closed days). Disabled days stay focusable but cannot be picked. */
        isDisabled?: (isoDate: string) => boolean;
        /** Show an ISO week-number column (a row header per week). */
        showWeekNumbers?: boolean;
        /** Marked ranges (holidays, time off, closures): each day inside gets `data-range="{kind}"`. A range's `label` is real text — shown beside the day number (and the agenda date) when there is no `day` snippet, and read as the cell's description (`aria-describedby`) — so a marked day is never colour-only. Shading is CSS. */
        ranges?: CalendarRange[];
        /** The picked range, bindable. Shift+arrows extend it from the cursor; Shift+click picks one; Escape clears it. */
        selectedRange?: SelectedRange;
        /** Refuse a range, for example one that crosses a closed day: return `false` and `messages.rangeRefused` is announced. */
        isRangeAllowed?: (start: string, end: string) => boolean;
        /** Fired when a range is confirmed: the second press in `"range"` mode, Enter on an extended range, or Shift+click. */
        onRangeSelect?: (start: string, end: string) => void;
        /** Fired when an enabled day cell is activated (Enter/Space, or click). */
        onDayClick?: (isoDate: string) => void;
        /** Fired when a rendered event is activated. Consumer wires this to the `day` snippet's own click handler. */
        onEventClick?: (calendarEvent: CalendarEvent) => void;
        /** Typed event fields, read from `event.values`. The default agenda shows them after each event's title; a `day` snippet gets `fieldText`. Editable types edit in the agenda (click the value; Tab moves to the next). */
        eventFields?: CalendarEventField[];
        /** Called with each accepted field edit. The consumer updates `events`. A field is editable only when this is set. Return a promise when the save can fail: the field is `aria-busy` and its editor stays open until it settles, and one that rejects keeps the draft and says so. Reject with text to give the person your own reason. */
        onFieldEdit?: (edit: CalendarFieldEdit) => unknown;
        /** Base of an export's file name (`.csv`, `.tsv` or `.xlsx` is added). Default `"calendar"`. */
        exportFilename?: string;
        /** What an export holds: `"period"` (default) is the events that touch the shown period; `"all"` is every event. */
        exportScope?: "period" | "all";
        /** Called before a copy puts text on the clipboard. Return `false` to take over (nothing is copied). */
        onCopy?: (copy: { text: string; rowCount: number }) => boolean | void;
        /** Called before the download with the finished file. Return `false` to skip the built-in download. */
        onExport?: (info: CalendarExport) => boolean | void;
        [key: string]: unknown;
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
        /** The formatted text of one event's typed field (empty when the event has no value for it). For a `day` snippet that shows fields. */
        fieldText: (calendarEvent: CalendarEvent, fieldId: string) => string;
        /** Spread onto an event's element to make it draggable and keyboard-movable: `{...eventProps(ev)}`. Empty without `onEventMove`. */
        eventProps: (calendarEvent: CalendarEvent) => Record<string, unknown>;
    };

    /** Start of the week containing `isoDate`, for a given first-day-of-week (0 = Sunday). */
    export function weekStart(isoDate: string, firstDayOfWeek: number): string {
        const offset = (weekdayOf(isoDate) - firstDayOfWeek + 7) % 7;
        return addDays(isoDate, -offset);
    }

    /**
     * The visible days for `view`, anchored around `anchorDate`, as rows of 7.
     * Week: 1 row. Four-week: 4 rows. Month: the fixed 6-row `monthMatrix`.
     */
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

    /** The inclusive [start, end] ISO range `view` covers, anchored around `anchorDate`. */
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

    /** Whether `isoDate` falls outside `anchorDate`'s own calendar month. Always false for week/four-week (no padding). */
    export function isOutsidePeriod(
        view: CalendarView,
        isoDate: string,
        anchorDate: string,
    ): boolean {
        if (view !== "month") return false;
        const day = parseIsoDate(isoDate);
        const anchor = parseIsoDate(anchorDate);
        if (!day || !anchor) return false;
        return day.year !== anchor.year || day.month !== anchor.month;
    }

    /** Map each event to every ISO date it covers (its own `date`, or every day in `[start, end]`). */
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
</script>

<script lang="ts">
    import { tick, untrack, type Snippet } from "svelte";
    import { createEditPress } from "./edit-press";
    import { warnMissingProp, warnRenamedProp } from "./dev-warning";

    let {
        class: className = "",
        label,
        view: viewProp = $bindable("month"),
        agendaBelow = undefined,
        agendaDate = true,
        anchorDate = $bindable(),
        events: allEvents = [],
        search = $bindable(""),
        searchText = undefined,
        filter = undefined,
        eventCompare = undefined,
        maxEvents = undefined,
        agendaEmptyDays = false,
        hideOutsideDays = false,
        weekendDays = undefined,
        onEventMove = undefined,
        today = undefined,
        selectedDate = $bindable(undefined),
        selectionMode = "single",
        selectedDates = $bindable([]),
        minDate = undefined,
        maxDate = undefined,
        isDisabled = undefined,
        showWeekNumbers = false,
        ranges = [],
        selectedRange = $bindable(undefined),
        onRangeSelect = undefined,
        isRangeAllowed = undefined,
        locale = undefined,
        messages: labels = undefined,
        onNavigate = undefined,
        onDayClick = undefined,
        onEventClick = undefined,
        eventFields = undefined,
        onFieldEdit = undefined,
        exportFilename: exportBase = "calendar",
        exportScope = "period",
        onCopy = undefined,
        onExport = undefined,
        day,
        ...restProps
    }: Props & { day?: Snippet<[DayArgs]> } = $props();

    // `labels` is now `messages` (tasks.md P87-T5, P99-T17). Said before anything reads `messages`, which may be missing.
    untrack(() => warnRenamedProp("CalendarView", "labels", "messages", restProps));

    // $props.id() is the same on the server and in the browser, so the ids hydrate; a module-level counter ran on
    // across server requests while the browser started again at 1 (P86-T1).
    const instanceId = $props.id();
    const baseId = `calendar-view-${instanceId}`;
    let rootEl: HTMLDivElement | undefined = $state();
    let cursor = $state(anchorDate);
    let statusMessage = $state("");

    const firstDayOfWeek = $derived(firstDayOfWeekFor(locale));
    // Weekdays are 0 to 6 in here; a consumer's 7 (ISO 8601 and Intl's Sunday) is the same day as 0.
    const isWeekend = (weekday: number): boolean =>
        weekendDays?.some((d) => d % 7 === weekday) ?? false;
    // A narrow screen shows the agenda: with `agendaBelow` set, a viewport narrower than that many pixels reads as the agenda view
    // (the `view` prop is untouched, so a wide screen goes back to it). A view the user picks on purpose is respected.
    let narrow = $state(false);
    let pickedOnPurpose = $state(false);
    const view = $derived<CalendarView>(narrow && !pickedOnPurpose ? "agenda" : viewProp);
    $effect(() => {
        if (agendaBelow === undefined || typeof matchMedia !== "function") {
            narrow = false;
            return;
        }
        const query = matchMedia(`(max-width: ${agendaBelow - 1}px)`);
        const update = () => {
            narrow = query.matches;
            if (!query.matches) pickedOnPurpose = false;
        };
        update();
        query.addEventListener?.("change", update);
        return () => query.removeEventListener?.("change", update);
    });

    const days = $derived.by(() => periodDays(view, anchorDate, firstDayOfWeek));
    const flatDays = $derived(days.flat());
    const searching = $derived(search.trim() !== "");
    const defaultSearchText = (e: CalendarEvent): string =>
        [eventTitle(e), ...resolvedFields.map((f) => eventFieldText(f, e))].join(" ");
    /** The events the search leaves (all of them without one), found once per query / event change. */
    const narrowed = $derived(
        searching || filter
            ? allEvents.filter(
                  (e) =>
                      (!filter || filter(e)) &&
                      (!searching || matchesSearch((searchText ?? defaultSearchText)(e), search)),
              )
            : allEvents,
    );
    const events = $derived(eventCompare ? [...narrowed].sort(eventCompare) : narrowed);
    let searchAnnounced = $state(false);
    $effect(() => {
        const query = search;
        const matched = events.length;
        if (!searchAnnounced) {
            searchAnnounced = true;
            return;
        }
        void query;
        const message = labels?.searchAnnouncement?.(matched, allEvents.length);
        if (message) statusMessage = message;
    });
    const eventMap = $derived.by(() => eventsByDay(events));

    // Agenda: the days of the shown month that have events (all of them with `agendaEmptyDays`).
    const agendaDays = $derived.by(() => {
        if (view !== "agenda") return [] as string[];
        const [start, end] = periodRange("agenda", anchorDate, firstDayOfWeek);
        const out: string[] = [];
        for (let d = start; d <= end; d = addDays(d, 1)) {
            if (agendaEmptyDays || (eventMap.get(d)?.length ?? 0) > 0) out.push(d);
        }
        return out;
    });

    // Keep the roving-tabindex cursor inside the currently visible days
    // whenever the period changes from outside (a prop change, not our
    // own keyboard navigation, which already keeps `cursor` in sync).
    $effect(() => {
        if (flatDays.length === 0) return;
        if (flatDays.includes(cursor)) return;
        cursor = flatDays.includes(anchorDate) ? anchorDate : flatDays[0];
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
        if (minDate && isoDate < minDate) return true;
        if (maxDate && isoDate > maxDate) return true;
        return isDisabled?.(isoDate) ?? false;
    }

    // ---------------------------------------------------------------
    // Range selection: Shift+arrows extend from an anchor; Enter confirms.
    // ---------------------------------------------------------------

    let rangeAnchor: string | null = null;
    const MOVE_KEYS = new Set([
        "ArrowLeft",
        "ArrowRight",
        "ArrowUp",
        "ArrowDown",
        "Home",
        "End",
        "PageUp",
        "PageDown",
    ]);

    function setRange(a: string, b: string): void {
        const [start, end] = a <= b ? [a, b] : [b, a];
        selectedRange = { start, end };
        const message = labels?.rangeAnnouncement?.(start, end);
        if (message) statusMessage = message;
    }

    /** Whether the consumer accepts the range; a refusal is announced. */
    function rangeAllowed(start: string, end: string): boolean {
        if (!isRangeAllowed || isRangeAllowed(start, end)) return true;
        const message = labels?.rangeRefused?.(start, end);
        if (message) statusMessage = message;
        return false;
    }

    // selectionMode="range": the end chosen first, while the second is awaited, and the day under the pointer. The bound
    // `selectedRange` changes only when the range is complete, so Escape leaves the earlier one in place.
    let rangeFrom = $state<string | null>(null);
    let hoveredDay = $state<string | null>(null);
    const inOrder = (a: string, b: string): SelectedRange =>
        a <= b ? { start: a, end: b } : { start: b, end: a };
    const shownRange = $derived(
        rangeFrom === null ? selectedRange : inOrder(rangeFrom, hoveredDay ?? cursor),
    );

    function pickRangeEnd(isoDate: string): void {
        hoveredDay = null;
        if (rangeFrom === null) {
            rangeFrom = isoDate;
            const message = labels?.rangeStartAnnouncement?.(isoDate);
            if (message) statusMessage = message;
            return;
        }
        const { start, end } = inOrder(rangeFrom, isoDate);
        if (!rangeAllowed(start, end)) return;
        rangeFrom = null;
        setRange(start, end);
        confirmRange();
    }

    function confirmRange(): void {
        if (!selectedRange) return;
        rangeAnchor = null;
        onRangeSelect?.(selectedRange.start, selectedRange.end);
    }

    const inSelectedRange = (isoDate: string) =>
        !!shownRange && isoDate >= shownRange.start && isoDate <= shownRange.end;

    // The marked ranges per visible day, found once per `ranges` / period change rather than once per cell per render.
    const rangesByDay = $derived.by(() => {
        const map = new Map<string, CalendarRange[]>();
        if (ranges.length === 0) return map;
        const shown = view === "agenda" ? agendaDays : flatDays;
        for (const d of shown) {
            const hit = ranges.filter((r) => d >= r.start && d <= r.end);
            if (hit.length > 0) map.set(d, hit);
        }
        return map;
    });
    const NO_RANGES: CalendarRange[] = [];
    const rangesFor = (isoDate: string) => rangesByDay.get(isoDate) ?? NO_RANGES;
    const selectedDateSet = $derived(new Set(selectedDates));
    const eventById = $derived(new Map(events.map((e) => [e.id, e])));

    /** The ISO week number of the week shown in `row` (its Thursday decides, as ISO 8601 says). */
    function weekNumberOf(row: string[]): number {
        const thursday = row.find((d) => weekdayOf(d) === 4) ?? row[0];
        return isoWeek(thursday);
    }

    /** Whether more than one day can be chosen: a set, or a range (one made with Shift in `"single"` mode included). */
    const multiselectable = $derived(selectionMode !== "single" || !!shownRange);

    function pick(isoDate: string): void {
        if (disabledDay(isoDate)) return;
        if (selectionMode === "range") {
            pickRangeEnd(isoDate);
        } else if (selectionMode === "multiple") {
            selectedDates = selectedDates.includes(isoDate)
                ? selectedDates.filter((d) => d !== isoDate)
                : [...selectedDates, isoDate].sort();
        } else {
            selectedDate = isoDate;
        }
        onDayClick?.(isoDate);
    }

    // ---------------------------------------------------------------
    // Typed fields, inline editing (agenda), export
    // ---------------------------------------------------------------

    // Type defaults (format, compare, export value) resolved once per `eventFields` / `locale` change, never per event or keystroke.
    const resolvedFields = $derived(resolveFields(eventFields, locale));
    const isFieldEditable = (f: CalendarEventField) => !!onFieldEdit && isEditableField(f);
    const eventFieldText = (f: ResolvedField, calendarEvent: CalendarEvent): string =>
        fieldTextOf(f, calendarEvent.values);
    function fieldText(calendarEvent: CalendarEvent, fieldId: string): string {
        const f = resolvedFields.find((x) => x.id === fieldId);
        return f ? eventFieldText(f, calendarEvent) : "";
    }
    const eventTitle = (calendarEvent: CalendarEvent): string =>
        typeof calendarEvent.title === "string" ? calendarEvent.title : calendarEvent.id;

    /** The field being edited, if any: the draft is the editor's text. */
    let editing = $state<{
        eventId: string;
        fieldId: string;
        draft: Draft;
        invalid?: boolean;
        error?: string;
    } | null>(null);
    // One save at a time, so its answer always has a field to go back to (P89-T1b).
    let saving = $state<{ eventId: string; fieldId: string } | null>(null);
    /** What a field with no editor open says when its save failed (an undo). */
    let saveError = $state<{ eventId: string; fieldId: string; text: string } | null>(null);
    /** Accepted field edits, for Ctrl/Cmd+Z. The consumer owns the data, so an undo is reported through `onFieldEdit` like any edit. */
    let history: EditHistory = EMPTY_HISTORY;

    function announce(message: string | undefined): void {
        if (message) statusMessage = message;
    }

    /** Whether an edit has to wait for the save under way; says which one it waits for. */
    function waitsForSave(): boolean {
        if (!saving) return false;
        const { eventId, fieldId } = saving;
        const calendarEvent = eventById.get(eventId);
        const f = resolvedFields.find((x) => x.id === fieldId);
        if (calendarEvent && f) announce(labels?.savingEdit?.(eventTitle(calendarEvent), f.header));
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
        saveError = null;
        const certain = handOverEdit(() => onFieldEdit?.({ ...at, value, previous }), {
            busy: (on) => (saving = on ? at : null),
            // Cleared first, so the same failure twice is announced twice.
            waiting: () =>
                (statusMessage = labels?.savingEdit?.(eventTitle(calendarEvent), f.header) ?? ""),
            settle: (finish) => settle(".calendar-view-field-editor", finish, after),
            saved,
            refused: (reason) => {
                const text = saveErrorText(
                    reason,
                    labels?.saveFailed?.(eventTitle(calendarEvent), f.header),
                );
                if (editing?.eventId === at.eventId && editing.fieldId === at.fieldId)
                    editing = { ...editing, error: text, invalid: true };
                else saveError = { ...at, text };
                announce(
                    text === reason
                        ? (labels?.editRefused?.(eventTitle(calendarEvent), f.header, text) ?? text)
                        : text,
                );
                warnMissingProp(
                    "CalendarView",
                    "messages.saveFailed",
                    text,
                    "A save failed and nothing says so.",
                );
            },
        });
        if (certain) after?.();
    }

    /** What a settled save does: nothing once the component is gone, and `after` only if the person is still in the editor. */
    function settle(editor: string, finish: () => void, after?: () => void): void {
        if (!rootEl) return;
        const inEditor = rootEl.querySelector(editor) === document.activeElement;
        finish();
        if (inEditor && !editing) after?.();
    }

    /** A choice commits at once. A select has no read-only state, so one made during a save is put back. */
    function onSelectChange(event: Event): void {
        if (editing && waitsForSave())
            (event.currentTarget as HTMLSelectElement).value = String(editing.draft ?? "");
        else commitAndFocus();
    }

    /** A press on another control of this component leaves the editor; the edit is saved once its click has arrived (P89-T1c). */
    const press = createEditPress();
    $effect(() => {
        if (rootEl) return press.watch(rootEl);
    });

    /** Leaving the editor commits it. Chromium also sends a blur when the editor is removed, by when another field may be open. */
    function onEditorBlur(eventId: string, fieldId: string): void {
        press.left(() => {
            if (editing?.eventId === eventId && editing.fieldId === fieldId) commitFieldEdit();
        });
    }

    /** Typing in the editor answers its message. */
    function clearInvalid(): void {
        if (!editing || saving) return;
        editing.invalid = false;
        editing.error = undefined;
    }

    async function startFieldEdit(calendarEvent: CalendarEvent, f: ResolvedField): Promise<void> {
        if (!isFieldEditable(f) || waitsForSave()) return;
        saveError = null;
        editing = {
            eventId: calendarEvent.id,
            fieldId: f.id,
            draft: fieldDraft(f, calendarEvent.values),
        };
        await tick();
        const editor = rootEl?.querySelector<HTMLInputElement>(".calendar-view-field-editor");
        editor?.focus({ preventScroll: true });
        if (
            editor &&
            "select" in editor &&
            editor.type !== "number" &&
            editor.type !== "date" &&
            editor.type !== "time"
        )
            editor.select();
    }

    /** Accept the edit and go back to the field's button. */
    function commitAndFocus(): void {
        if (!editing) return;
        const { eventId, fieldId } = editing;
        commitFieldEdit(() => void focusFieldButton(eventId, fieldId));
    }

    /** Accept the edit, or refuse it (keeping the editor open) when the value does not fit the field's type. `after` runs once it is accepted or unchanged. */
    function commitFieldEdit(after?: () => void): void {
        if (waitsForSave()) return;
        if (!editing) return after?.();
        const { eventId, fieldId, draft } = editing;
        const calendarEvent = eventById.get(eventId);
        const f = resolvedFields.find((x) => x.id === fieldId);
        if (!calendarEvent || !f) {
            editing = null;
            return after?.();
        }
        const outcome = evaluateEdit(f, calendarEvent.values, draft);
        if (outcome.invalid) {
            editing.invalid = true;
            announce(
                (outcome.message
                    ? labels?.editRefused?.(eventTitle(calendarEvent), f.header, outcome.message)
                    : undefined) ?? labels?.editInvalid?.(eventTitle(calendarEvent), f.header),
            );
            return;
        }
        if (!outcome.changed) {
            editing = null;
            return after?.();
        }
        const { value, previous, text } = outcome;
        report(
            calendarEvent,
            f,
            value,
            previous,
            () => {
                editing = null;
                history = recordEdit(history, { ownerId: eventId, fieldId, value, previous });
                announce(labels?.editAnnouncement?.(eventTitle(calendarEvent), f.header, text));
            },
            after,
        );
    }

    /** Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z (Ctrl+Y): put an earlier value back, or re-apply it, through `onFieldEdit`. */
    function stepHistory(direction: "undo" | "redo"): void {
        // Never over a later change (P80-T2): the field must still hold what the step left, and still be editable
        // (P98-T5), or the step is dropped.
        if (waitsForSave()) return;
        const stack = direction === "undo" ? history.undo : history.redo;
        const top = stack[stack.length - 1];
        if (!top) return;
        const calendarEvent = eventById.get(top.ownerId);
        const f = resolvedFields.find((x) => x.id === top.fieldId);
        const now =
            calendarEvent && f
                ? {
                      current: fieldValue(f, calendarEvent.values),
                      equals: isFieldEditable(f) ? sameValue : () => false,
                  }
                : undefined;
        const step = direction === "undo" ? undoEdit(history, now) : redoEdit(history, now);
        if (step.skipped) {
            history = step.history;
            const skipped =
                calendarEvent && f
                    ? labels?.undoSkipped?.(eventTitle(calendarEvent), f.header)
                    : undefined;
            announce(skipped);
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
            history = step.history;
            announce(
                (direction === "undo" ? labels?.undoAnnouncement : labels?.redoAnnouncement)?.(
                    eventTitle(calendarEvent),
                    f.header,
                    text,
                ),
            );
        });
    }

    /** Undo / redo from anywhere in the calendar except inside a field editor (which keeps the browser's own undo). */
    function onRootKeydown(event: KeyboardEvent): void {
        if (
            !onFieldEdit ||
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

    function cancelFieldEdit(): void {
        // A save under way cannot be called back, so its editor waits for the answer.
        if (!editing || waitsForSave()) return;
        const { eventId, fieldId } = editing;
        editing = null;
        void focusFieldButton(eventId, fieldId);
    }

    async function focusFieldButton(eventId: string, fieldId: string): Promise<void> {
        await tick();
        rootEl
            ?.querySelector<HTMLElement>(
                `[data-event-key="${CSS.escape(eventId)}"] [data-field="${CSS.escape(fieldId)}"] .calendar-view-field-button`,
            )
            ?.focus({ preventScroll: true });
    }

    function onFieldEditorKeydown(event: KeyboardEvent): void {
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
        } else if (event.key === "Tab" && editing) {
            // Tab commits and moves to the event's next (Shift+Tab: previous) editable field; past the last, it moves on.
            const calendarEvent = eventById.get(editing.eventId);
            const next = neighbourField(
                resolvedFields.filter(isFieldEditable),
                editing.fieldId,
                event.shiftKey,
            );
            if (calendarEvent && next) {
                event.preventDefault();
                commitFieldEdit(() => {
                    // Looked up again: it starts from what the save left, not from what it began with.
                    const now = eventById.get(calendarEvent.id);
                    if (now) void startFieldEdit(now, next);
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

    const exportEvents = $derived.by(() => {
        const dated = events.filter((e) => eventSpan(e) !== null);
        const kept =
            exportScope === "all"
                ? dated
                : dated.filter((e) => {
                      const span = eventSpan(e)!;
                      return span.start <= periodEnd && span.end >= periodStart;
                  });
        return kept.sort((a, b) => eventSpan(a)!.start.localeCompare(eventSpan(b)!.start));
    });
    const hasExportButtons = $derived(
        !!labels?.exportHeaders &&
            !!(labels.copy || labels.exportCsv || labels.exportTsv || labels.exportExcel),
    );
    const exportFieldList = $derived(exportableFields(resolvedFields));

    async function finishCopy(table: { headers: string[]; rows: unknown[][] }): Promise<void> {
        const text = toClipboardText(table);
        if (onCopy?.({ text, rowCount: table.rows.length }) === false) return;
        const ok = await copyToClipboard(text);
        const message = ok ? labels?.copyAnnouncement?.(table.rows.length) : labels?.copyFailed;
        if (message) statusMessage = message;
    }

    function runExport(format: ExportFormat | "copy"): void {
        const h = labels?.exportHeaders;
        if (!h) return;
        const headers = [h.title, h.start, h.end, ...exportFieldList.map((f) => f.header)];
        const body = exportEvents.map((calendarEvent) => {
            const span = eventSpan(calendarEvent)!;
            return [
                eventTitle(calendarEvent),
                civilDateToDate(span.start),
                civilDateToDate(span.end),
                ...exportFieldList.map((f) => exportFieldCell(f, calendarEvent.values)),
            ];
        });
        if (format === "copy") {
            void finishCopy({ headers, rows: body });
            return;
        }
        const filename = exportFilename(exportBase, format);
        const blob = exportBlob({ headers, rows: body }, format, { sheetName: exportBase });
        if (onExport?.({ format, filename, eventCount: body.length, blob }) === false) return;
        downloadBlob(blob, filename);
        const message = labels?.exportAnnouncement?.(format, body.length, filename);
        if (message) statusMessage = message;
    }

    function openEvent(calendarEvent: CalendarEvent): void {
        onEventClick?.(calendarEvent);
    }

    // ---------------------------------------------------------------
    // Event drag-and-drop (supplementary pointer path) + Alt+arrow keys
    // ---------------------------------------------------------------

    let draggingEventId: string | null = null;

    function eventProps(calendarEvent: CalendarEvent): Record<string, unknown> {
        if (!onEventMove) return {};
        return {
            draggable: "true",
            "data-event-id": calendarEvent.id,
            ondragstart: (e: DragEvent) => {
                draggingEventId = calendarEvent.id;
                e.dataTransfer?.setData("text/plain", calendarEvent.id);
            },
        };
    }

    function moveEventTo(calendarEvent: CalendarEvent, toDate: string): void {
        if (!onEventMove || disabledDay(toDate)) return;
        onEventMove(calendarEvent, toDate);
        const message = labels?.eventMoveAnnouncement?.(calendarEvent, toDate);
        if (message) statusMessage = message;
    }

    function onDayDragOver(event: DragEvent): void {
        if (draggingEventId && onEventMove) event.preventDefault();
    }

    function onDayDrop(isoDate: string, event: DragEvent): void {
        event.preventDefault();
        const id = draggingEventId ?? event.dataTransfer?.getData("text/plain");
        draggingEventId = null;
        const calendarEvent = id ? eventById.get(id) : undefined;
        if (calendarEvent) moveEventTo(calendarEvent, isoDate);
    }

    const periodStart = $derived(periodRange(view, anchorDate, firstDayOfWeek)[0]);
    const periodEnd = $derived(periodRange(view, anchorDate, firstDayOfWeek)[1]);

    // The period is announced whenever it changes, whatever changed it: Previous / Next / Today, a view switch, a keyboard move
    // across the edge, or the consumer setting `anchorDate` or `view`. The first render says nothing.
    let announcedPeriod: string | undefined;
    $effect(() => {
        const key = `${view}|${periodStart}|${periodEnd}`;
        if (announcedPeriod === undefined) {
            announcedPeriod = key;
            return;
        }
        if (key === announcedPeriod) return;
        announcedPeriod = key;
        if (labels?.periodAnnouncement)
            statusMessage = labels.periodAnnouncement(view, periodStart, periodEnd);
    });

    // minDate / maxDate bound navigation as well as picking.
    const atMinLimit = $derived(!!minDate && periodStart <= minDate);
    const atMaxLimit = $derived(!!maxDate && periodEnd >= maxDate);
    const todayOutOfRange = $derived(
        today == null || (!!minDate && today < minDate) || (!!maxDate && today > maxDate),
    );
    const clampDate = (isoDate: string): string =>
        minDate && isoDate < minDate ? minDate : maxDate && isoDate > maxDate ? maxDate : isoDate;
    function announceLimit(limit: "min" | "max"): void {
        const date = limit === "min" ? minDate : maxDate;
        const message = date ? labels?.rangeLimit?.(limit, date) : undefined;
        if (message) statusMessage = message;
    }

    function navigateTo(nextAnchor: string): void {
        anchorDate = nextAnchor;
        const [start, end] = periodRange(view, anchorDate, firstDayOfWeek);
        onNavigate?.(view, start, end);
    }

    function stepView(delta: 1 | -1): void {
        if (delta < 0 && atMinLimit) return announceLimit("min");
        if (delta > 0 && atMaxLimit) return announceLimit("max");
        if (view === "day") navigateTo(addDays(anchorDate, delta));
        else if (view === "week") navigateTo(addDays(anchorDate, delta * 7));
        else if (view === "four-week") navigateTo(addDays(anchorDate, delta * 28));
        else navigateTo(addMonths(anchorDate, delta));
    }

    function goToday(): void {
        if (today == null || todayOutOfRange) return;
        navigateTo(today);
    }

    function setView(next: CalendarView): void {
        viewProp = next;
        pickedOnPurpose = true;
        const [start, end] = periodRange(view, anchorDate, firstDayOfWeek);
        onNavigate?.(view, start, end);
    }

    function focusCursor(): void {
        queueMicrotask(() => {
            rootEl
                ?.querySelector<HTMLElement>('.calendar-table-td[tabindex="0"]')
                ?.focus({ preventScroll: true });
        });
    }

    /**
     * Move the cursor, re-paging the visible period when the new cursor
     * date falls outside it — mirrors `date-time-picker`'s own
     * `moveCursor`/`shiftMonth`/`shiftDays` re-paging for its calendar
     * dialog (spec/index.md §6.3).
     */
    function moveCursor(requested: string): void {
        const next = clampDate(requested);
        if (next !== requested) announceLimit(requested < next ? "min" : "max");
        cursor = next;
        if (view === "month") {
            const cp = parseIsoDate(next);
            const anchor = parseIsoDate(anchorDate);
            if (cp && anchor && (cp.year !== anchor.year || cp.month !== anchor.month)) {
                navigateTo(formatIsoDate({ year: cp.year, month: cp.month, day: 1 }));
            }
        } else if (view === "day") {
            if (next !== anchorDate) navigateTo(next);
        } else {
            const len = view === "week" ? 7 : 28;
            let start = weekStart(anchorDate, firstDayOfWeek);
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
        focusCursor();
    }

    function pageCursor(delta: 1 | -1): void {
        if (view === "day") moveCursor(addDays(cursor, delta));
        else if (view === "week") moveCursor(addDays(cursor, delta * 7));
        else if (view === "four-week") moveCursor(addDays(cursor, delta * 28));
        else moveCursor(addMonths(cursor, delta));
    }

    function onGridKeydown(event: KeyboardEvent): void {
        // The horizontal arrows are visual: in a right-to-left layout the next day is on the left, so ArrowLeft goes forward.
        const key = logicalKey(event.key, isRtl(event.target as Element));
        if (
            onEventMove &&
            event.altKey &&
            ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)
        ) {
            const el = (event.target as HTMLElement).closest<HTMLElement>("[data-event-id]");
            const fromDate = el?.closest<HTMLElement>("[data-date]")?.dataset.date;
            const calendarEvent = el?.dataset.eventId
                ? eventById.get(el.dataset.eventId)
                : undefined;
            if (el && fromDate && calendarEvent) {
                event.preventDefault();
                const week = view === "day" ? 1 : 7;
                const delta = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -week, ArrowDown: week }[
                    key
                ]!;
                moveEventTo(calendarEvent, addDays(fromDate, delta));
                return;
            }
        }
        if (MOVE_KEYS.has(event.key)) hoveredDay = null;
        // Between the two presses of "range" mode every move previews the range, so Shift adds nothing.
        const extending = event.shiftKey && rangeFrom === null && MOVE_KEYS.has(event.key);
        if (extending && rangeAnchor === null)
            rangeAnchor = selectedDate && !selectedRange ? selectedDate : cursor;
        if (!extending && MOVE_KEYS.has(event.key)) rangeAnchor = null;
        switch (key) {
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
                moveCursor(addDays(cursor, view === "day" ? -1 : -7));
                break;
            case "ArrowDown":
                event.preventDefault();
                moveCursor(addDays(cursor, view === "day" ? 1 : 7));
                break;
            case "Home": {
                event.preventDefault();
                const offset = view === "day" ? 0 : (weekdayOf(cursor) - firstDayOfWeek + 7) % 7;
                moveCursor(addDays(cursor, -offset));
                break;
            }
            case "End": {
                event.preventDefault();
                const offset = view === "day" ? 6 : (weekdayOf(cursor) - firstDayOfWeek + 7) % 7;
                moveCursor(addDays(cursor, 6 - offset));
                break;
            }
            case "PageUp":
                event.preventDefault();
                pageCursor(-1);
                break;
            case "PageDown":
                event.preventDefault();
                pageCursor(1);
                break;
            case "Enter":
            case " ":
                event.preventDefault();
                if (rangeAnchor !== null && selectedRange) {
                    if (rangeAllowed(selectedRange.start, selectedRange.end)) confirmRange();
                } else pick(cursor);
                break;
            case "Escape":
                if (rangeFrom !== null) {
                    event.preventDefault();
                    rangeFrom = null;
                    hoveredDay = null;
                } else if (selectedRange || rangeAnchor !== null) {
                    event.preventDefault();
                    rangeAnchor = null;
                    selectedRange = undefined;
                }
                break;
            case "t":
            case "T":
                if (today == null || event.ctrlKey || event.metaKey || event.altKey) break;
                event.preventDefault();
                navigateTo(today);
                moveCursor(today);
                break;
        }
        if (extending && rangeAnchor !== null) setRange(rangeAnchor, cursor);
    }

    function onDayCellClick(isoDate: string, event: MouseEvent): void {
        if (event.shiftKey && rangeFrom === null && !disabledDay(isoDate)) {
            // Shift+click picks a range from the picked day (or the cursor) to here, and confirms it.
            const { start, end } = inOrder(
                selectedDate && !selectedRange ? selectedDate : cursor,
                isoDate,
            );
            cursor = isoDate;
            if (!rangeAllowed(start, end)) return;
            setRange(start, end);
            confirmRange();
            return;
        }
        cursor = isoDate;
        rangeAnchor = null;
        pick(isoDate);
    }
</script>

<!-- CalendarView.svelte -->
<div
    bind:this={rootEl}
    class={`calendar-view ${className}`.trim()}
    onkeydown={onRootKeydown}
    {...restProps}
>
    {#if labels?.periodTitle || labels?.dayView || labels?.weekView || labels?.fourWeekView || labels?.monthView || labels?.agendaView}
        <div class="calendar-view-toolbar">
            <div
                class="calendar-view-switcher"
                role="group"
            >
                {#if labels?.dayView}
                    <button
                        type="button"
                        class="calendar-view-switcher-button calendar-view-switcher-button-day"
                        aria-pressed={view === "day"}
                        onclick={() => setView("day")}>{labels.dayView}</button
                    >
                {/if}
                {#if labels?.weekView}
                    <button
                        type="button"
                        class="calendar-view-switcher-button calendar-view-switcher-button-week"
                        aria-pressed={view === "week"}
                        onclick={() => setView("week")}>{labels.weekView}</button
                    >
                {/if}
                {#if labels?.fourWeekView}
                    <button
                        type="button"
                        class="calendar-view-switcher-button calendar-view-switcher-button-four-week"
                        aria-pressed={view === "four-week"}
                        onclick={() => setView("four-week")}>{labels.fourWeekView}</button
                    >
                {/if}
                {#if labels?.monthView}
                    <button
                        type="button"
                        class="calendar-view-switcher-button calendar-view-switcher-button-month"
                        aria-pressed={view === "month"}
                        onclick={() => setView("month")}>{labels.monthView}</button
                    >
                {/if}
                {#if labels?.agendaView}
                    <button
                        type="button"
                        class="calendar-view-switcher-button calendar-view-switcher-button-agenda"
                        aria-pressed={view === "agenda"}
                        onclick={() => setView("agenda")}>{labels.agendaView}</button
                    >
                {/if}
            </div>
            <div class="calendar-view-nav">
                <button
                    type="button"
                    class="calendar-view-previous-button"
                    aria-label={labels?.previous?.(view)}
                    aria-disabled={atMinLimit ? "true" : undefined}
                    onclick={() => stepView(-1)}>‹</button
                >
                {#if labels?.periodTitle}
                    <span class="calendar-view-title"
                        >{labels.periodTitle(view, periodStart, periodEnd, anchorDate)}</span
                    >
                {/if}
                {#if labels?.today}
                    <button
                        type="button"
                        class="calendar-view-today-button"
                        disabled={today == null}
                        aria-disabled={today != null && todayOutOfRange ? "true" : undefined}
                        onclick={goToday}>{labels.today}</button
                    >
                {/if}
                <button
                    type="button"
                    class="calendar-view-next-button"
                    aria-label={labels?.next?.(view)}
                    aria-disabled={atMaxLimit ? "true" : undefined}
                    onclick={() => stepView(1)}>›</button
                >
            </div>
        </div>
    {/if}

    {#if labels?.search}
        <SearchInput
            class="calendar-view-search"
            label={labels.search}
            bind:value={search}
            onkeydown={(e: KeyboardEvent) => {
                if (e.key === "Escape" && search !== "") {
                    e.preventDefault();
                    search = "";
                }
            }}
        />
    {/if}

    {#if hasExportButtons}
        <div
            class="calendar-view-export"
            role="group"
            aria-label={labels?.export}
        >
            {#if labels?.copy}
                <button
                    type="button"
                    class="calendar-view-export-button"
                    data-calendar-export-format="copy"
                    disabled={exportEvents.length === 0}
                    onclick={() => runExport("copy")}>{labels?.copy}</button
                >
            {/if}
            {#if labels?.exportCsv}
                <button
                    type="button"
                    class="calendar-view-export-button"
                    data-calendar-export-format="csv"
                    disabled={exportEvents.length === 0}
                    onclick={() => runExport("csv")}>{labels.exportCsv}</button
                >
            {/if}
            {#if labels?.exportTsv}
                <button
                    type="button"
                    class="calendar-view-export-button"
                    data-calendar-export-format="tsv"
                    disabled={exportEvents.length === 0}
                    onclick={() => runExport("tsv")}>{labels.exportTsv}</button
                >
            {/if}
            {#if labels?.exportExcel}
                <button
                    type="button"
                    class="calendar-view-export-button"
                    data-calendar-export-format="xlsx"
                    disabled={exportEvents.length === 0}
                    onclick={() => runExport("xlsx")}>{labels.exportExcel}</button
                >
            {/if}
        </div>
    {/if}

    {#if view === "agenda"}
        <!-- The agenda is a plain list of days, not a grid: ordinary tab stops, no roving cursor. -->
        <ol
            class="calendar-view-agenda"
            aria-label={label}
        >
            {#each agendaDays as d (d)}
                {@const weekday = weekdayOf(d)}
                {@const dayEvents = eventMap.get(d) ?? []}
                {@const isToday = today != null && d === today}
                {@const dayRanges = rangesFor(d)}
                {@const disabled = disabledDay(d)}
                <li
                    class="calendar-view-agenda-day"
                    data-date={d}
                    data-today={isToday ? "" : undefined}
                    data-weekend={weekendDays?.includes(weekday) ? "" : undefined}
                    data-range={dayRanges.length
                        ? dayRanges.map((r) => r.kind ?? "range").join(" ")
                        : undefined}
                    aria-current={isToday ? "date" : undefined}
                >
                    <time
                        class="calendar-view-agenda-date"
                        datetime={d}
                        data-visually-hidden={agendaDate ? undefined : ""}
                        style={agendaDate
                            ? undefined
                            : "position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap"}
                        >{labels?.day?.(d, weekday, false) ?? d}</time
                    >
                    {#each dayRanges as range (range.start + range.end + (range.kind ?? "") + (range.label ?? ""))}
                        {#if range.label}<span class="calendar-view-range-label">{range.label}</span
                            >{/if}
                    {/each}
                    {#if day}
                        {@render day({
                            date: d,
                            events: dayEvents,
                            visibleEvents:
                                maxEvents == null
                                    ? dayEvents
                                    : dayEvents.slice(0, Math.max(0, maxEvents)),
                            hiddenCount:
                                maxEvents == null
                                    ? 0
                                    : Math.max(0, dayEvents.length - Math.max(0, maxEvents)),
                            isToday,
                            outsidePeriod: false,
                            selected: false,
                            disabled,
                            inRange: false,
                            ranges: dayRanges,
                            openEvent,
                            fieldText,
                            eventProps,
                        })}
                    {:else if dayEvents.length > 0}
                        <ul class="calendar-view-agenda-events">
                            {#each dayEvents as calendarEvent (calendarEvent.id)}
                                <li data-event-key={calendarEvent.id}>
                                    <button
                                        type="button"
                                        class="calendar-view-event"
                                        onclick={() => openEvent(calendarEvent)}
                                        >{#if searching}{#each highlightSegments(eventTitle(calendarEvent), search) as part, i (i)}{#if part.match}<Mark
                                                        class="calendar-view-match"
                                                        >{part.text}</Mark
                                                    >{:else}{part.text}{/if}{/each}{:else}{eventTitle(
                                                calendarEvent,
                                            )}{/if}</button
                                    >
                                    {#if resolvedFields.length > 0}
                                        <span class="calendar-view-event-fields">
                                            {#each resolvedFields as f (f.id)}
                                                {@const text = eventFieldText(f, calendarEvent)}
                                                {@const editable = isFieldEditable(f)}
                                                {@const nameId = `${baseId}-fn-${calendarEvent.id}-${f.id}`}
                                                {@const valueId = `${baseId}-fv-${calendarEvent.id}-${f.id}`}
                                                {#if editing && editing.eventId === calendarEvent.id && editing.fieldId === f.id}
                                                    <span
                                                        class="calendar-view-event-field"
                                                        data-field={f.id}
                                                        aria-busy={saving?.eventId ===
                                                            calendarEvent.id &&
                                                        saving.fieldId === f.id
                                                            ? "true"
                                                            : undefined}
                                                        data-editing=""
                                                    >
                                                        <span
                                                            class="calendar-view-event-field-name"
                                                            id={nameId}>{f.header}</span
                                                        >
                                                        {#if editorKind(f) === "select" || editorKind(f) === "radio"}
                                                            <select
                                                                class="calendar-view-field-editor"
                                                                aria-label={f.editLabel ?? f.header}
                                                                aria-invalid={editing.invalid
                                                                    ? "true"
                                                                    : undefined}
                                                                oninput={clearInvalid}
                                                                aria-describedby={editing.error
                                                                    ? `${baseId}-field-error`
                                                                    : undefined}
                                                                aria-disabled={saving
                                                                    ? "true"
                                                                    : undefined}
                                                                bind:value={
                                                                    () => editing?.draft,
                                                                    (draft) => {
                                                                        if (editing && !saving)
                                                                            editing.draft =
                                                                                draft ?? null;
                                                                    }
                                                                }
                                                                onkeydown={onFieldEditorKeydown}
                                                                onchange={onSelectChange}
                                                                onblur={() =>
                                                                    onEditorBlur(
                                                                        calendarEvent.id,
                                                                        f.id,
                                                                    )}
                                                            >
                                                                <option value=""></option>
                                                                {#each f.options ?? [] as option (option.id)}
                                                                    <option
                                                                        value={option.id}
                                                                        disabled={option.disabled}
                                                                        >{option.label}</option
                                                                    >
                                                                {/each}
                                                            </select>
                                                        {:else}
                                                            <input
                                                                class="calendar-view-field-editor"
                                                                aria-describedby={editing.error
                                                                    ? `${baseId}-field-error`
                                                                    : undefined}
                                                                readonly={!!saving}
                                                                aria-label={f.editLabel ?? f.header}
                                                                aria-invalid={editing.invalid
                                                                    ? "true"
                                                                    : undefined}
                                                                oninput={clearInvalid}
                                                                type={editorKind(f) === "number"
                                                                    ? "number"
                                                                    : editorKind(f) === "date"
                                                                      ? "date"
                                                                      : editorKind(f) === "time"
                                                                        ? "time"
                                                                        : "text"}
                                                                inputmode={editorKind(f) ===
                                                                "number"
                                                                    ? "decimal"
                                                                    : undefined}
                                                                bind:value={editing.draft}
                                                                onkeydown={onFieldEditorKeydown}
                                                                onblur={() =>
                                                                    onEditorBlur(
                                                                        calendarEvent.id,
                                                                        f.id,
                                                                    )}
                                                            />
                                                        {/if}
                                                        {#if editing.error}
                                                            <span
                                                                class="calendar-view-field-error"
                                                                id={`${baseId}-field-error`}
                                                                >{editing.error}</span
                                                            >
                                                        {/if}
                                                    </span>
                                                {:else if text !== "" || editable}
                                                    <span
                                                        class="calendar-view-event-field"
                                                        data-field={f.id}
                                                        aria-busy={saving?.eventId ===
                                                            calendarEvent.id &&
                                                        saving.fieldId === f.id
                                                            ? "true"
                                                            : undefined}
                                                        data-type={f.type ?? "text"}
                                                    >
                                                        <span
                                                            class="calendar-view-event-field-name"
                                                            id={nameId}>{f.header}</span
                                                        >
                                                        {#if editable}
                                                            <button
                                                                type="button"
                                                                class="calendar-view-field-button"
                                                                id={valueId}
                                                                aria-labelledby={`${nameId} ${valueId}`}
                                                                onclick={() =>
                                                                    void startFieldEdit(
                                                                        calendarEvent,
                                                                        f,
                                                                    )}>{text}</button
                                                            >
                                                        {:else}
                                                            <span
                                                                class="calendar-view-event-field-value"
                                                                >{text}</span
                                                            >
                                                        {/if}
                                                        {#if saveError?.text && saveError.eventId === calendarEvent.id && saveError.fieldId === f.id}
                                                            <span class="calendar-view-field-error"
                                                                >{saveError.text}</span
                                                            >
                                                        {/if}
                                                    </span>
                                                {/if}
                                            {/each}
                                        </span>
                                    {/if}
                                </li>
                            {/each}
                        </ul>
                    {/if}
                </li>
            {/each}
        </ol>
        {#if agendaDays.length === 0 && labels?.agendaEmpty}
            <p class="calendar-view-agenda-empty">{labels.agendaEmpty}</p>
        {/if}
    {:else}
        <CalendarTable
            {label}
            data-consumer-keys="true"
            class="calendar-view-table"
            aria-multiselectable={multiselectable || undefined}
            onkeydown={onGridKeydown}
        >
            <CalendarTableHead>
                <CalendarTableRow>
                    {#if showWeekNumbers}
                        <CalendarTableTH
                            scope="col"
                            data-week-number-header
                            >{labels?.weekNumberHeader ?? ""}</CalendarTableTH
                        >
                    {/if}
                    {#each { length: view === "day" ? 1 : 7 } as _, i (i)}
                        {@const weekday =
                            view === "day" ? weekdayOf(anchorDate) : (firstDayOfWeek + i) % 7}
                        <CalendarTableTH
                            scope="col"
                            data-weekend={isWeekend(weekday) ? "" : undefined}
                        >
                            {#if labels?.weekdayAbbr}
                                <abbr
                                    title={labels.weekday?.(weekday) ?? labels.weekdayAbbr(weekday)}
                                    >{labels.weekdayAbbr(weekday)}</abbr
                                >
                            {:else if labels?.weekday}
                                {labels.weekday(weekday)}
                            {/if}
                        </CalendarTableTH>
                    {/each}
                </CalendarTableRow>
            </CalendarTableHead>
            <CalendarTableBody>
                {#each days as week, rowIndex (rowIndex)}
                    <CalendarTableRow>
                        {#if showWeekNumbers}
                            {@const weekNo = weekNumberOf(week)}
                            <CalendarTableTH
                                scope="row"
                                data-week-number={weekNo}
                                aria-label={labels?.weekNumber?.(weekNo)}>{weekNo}</CalendarTableTH
                            >
                        {/if}
                        {#each week as d (d)}
                            {@const weekday = weekdayOf(d)}
                            {@const outside = isOutsidePeriod(view, d, anchorDate)}
                            {@const isToday = today != null && d === today}
                            {@const dayEvents = eventMap.get(d) ?? []}
                            {@const disabled = disabledDay(d)}
                            {@const picked =
                                selectionMode === "multiple"
                                    ? selectedDateSet.has(d)
                                    : selectionMode === "single" && selectedDate === d}
                            {@const inRange = inSelectedRange(d)}
                            {@const dayRanges = rangesFor(d)}
                            <CalendarTableTD
                                selected={d === cursor}
                                today={isToday}
                                data-date={d}
                                data-outside-period={outside ? "" : undefined}
                                data-weekend={isWeekend(weekday) ? "" : undefined}
                                data-selected={picked ? "" : undefined}
                                data-disabled={disabled ? "" : undefined}
                                data-in-range={inRange ? "" : undefined}
                                data-range-start={shownRange?.start === d ? "" : undefined}
                                data-range-end={shownRange?.end === d ? "" : undefined}
                                data-range-preview={rangeFrom !== null && inRange ? "" : undefined}
                                aria-selected={picked || inRange
                                    ? "true"
                                    : multiselectable
                                      ? "false"
                                      : undefined}
                                onmouseenter={rangeFrom !== null
                                    ? () => (hoveredDay = d)
                                    : undefined}
                                data-range={dayRanges.length
                                    ? dayRanges.map((r) => r.kind ?? "range").join(" ")
                                    : undefined}
                                aria-disabled={disabled || undefined}
                                aria-label={labels?.day?.(d, weekday, outside)}
                                aria-describedby={rangeLabels(dayRanges)
                                    ? `${baseId}-rg-${d}`
                                    : undefined}
                                onclick={(e: MouseEvent) => onDayCellClick(d, e)}
                                ondragover={onDayDragOver}
                                ondrop={(e: DragEvent) => onDayDrop(d, e)}
                            >
                                {#if rangeLabels(dayRanges)}<span
                                        id={`${baseId}-rg-${d}`}
                                        hidden>{rangeLabels(dayRanges)}</span
                                    >{/if}
                                {#if hideOutsideDays && outside}
                                    <!-- a hidden outside day stays an empty, focusable cell -->
                                {:else if day}
                                    {@render day({
                                        date: d,
                                        events: dayEvents,
                                        visibleEvents:
                                            maxEvents == null
                                                ? dayEvents
                                                : dayEvents.slice(0, Math.max(0, maxEvents)),
                                        hiddenCount:
                                            maxEvents == null
                                                ? 0
                                                : Math.max(
                                                      0,
                                                      dayEvents.length - Math.max(0, maxEvents),
                                                  ),
                                        isToday,
                                        outsidePeriod: outside,
                                        selected: picked,
                                        disabled,
                                        inRange,
                                        ranges: dayRanges,
                                        openEvent,
                                        fieldText,
                                        eventProps,
                                    })}
                                {:else}
                                    {parseIsoDate(d)?.day}
                                    {#each dayRanges as range (range.start + range.end + (range.kind ?? "") + (range.label ?? ""))}
                                        {#if range.label}<span class="calendar-view-range-label"
                                                >{range.label}</span
                                            >{/if}
                                    {/each}
                                    <!-- With no day snippet each event is a button in its day, as in the Angular, HTML, Nunjucks, Blazor and
                                         Alpine catalogs, so a grid never hides events the agenda lists (tasks.md P51-T7). -->
                                    {#each dayEvents as calendarEvent (calendarEvent.id)}
                                        <button
                                            type="button"
                                            class="calendar-view-event"
                                            data-event-key={calendarEvent.id}
                                            {...eventProps(calendarEvent)}
                                            onclick={(e: MouseEvent) => {
                                                e.stopPropagation();
                                                openEvent(calendarEvent);
                                            }}>{eventTitle(calendarEvent)}</button
                                        >
                                    {/each}
                                {/if}
                            </CalendarTableTD>
                        {/each}
                    </CalendarTableRow>
                {/each}
            </CalendarTableBody>
        </CalendarTable>
    {/if}

    <div
        class="calendar-view-status"
        aria-live="polite"
    >
        {statusMessage}
    </div>
</div>
