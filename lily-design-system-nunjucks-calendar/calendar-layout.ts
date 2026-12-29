// Calendar event placement, shared between grid and agenda views. Date arithmetic comes
// from the catalog's date-time picker so every caller uses the same civil calendar.
type CalendarDates = {
    parseIsoDate: (day: string) => unknown;
    addDays: (day: string, amount: number) => string;
};
type EventDates = { date?: string; start?: string; end?: string };
type Span = { start: string; end: string };

// Some pickers tolerate surrounding whitespace. The map keys and ordinal
// comparisons require the exact YYYY-MM-DD form.
function validDay(day: string, dates: CalendarDates): boolean {
    return /^\d{4}-\d{2}-\d{2}$/.test(day) && !!dates.parseIsoDate(day);
}

export function eventSpan(event: EventDates, dates: CalendarDates): Span | null {
    const start = event.date || event.start;
    const end = event.date || event.end;
    if (!start || !end || start > end) return null;
    if (!validDay(start, dates) || (end !== start && !validDay(end, dates))) return null;
    return { start, end };
}

/** Iterate an inclusive span, without stepping past the final representable date. */
function* days(start: string, end: string, dates: CalendarDates): Generator<string> {
    let day = start;
    while (day <= end) {
        yield day;
        if (day === end) break;
        const next = dates.addDays(day, 1);
        if (next <= day) break;
        day = next;
    }
}

/** Public event lookup covers every date. A rendered view passes its bounds, including month padding. */
export function placeEvents<E extends EventDates>(
    events: readonly E[],
    dates: CalendarDates,
    bounds?: Span,
): Map<string, E[]> {
    const map = new Map<string, E[]>();
    for (const event of events) {
        const span = eventSpan(event, dates);
        if (!span) continue;
        const start = bounds && bounds.start > span.start ? bounds.start : span.start;
        const end = bounds && bounds.end < span.end ? bounds.end : span.end;
        for (const day of days(start, end, dates)) {
            const list = map.get(day);
            if (list) list.push(event);
            else map.set(day, [event]);
        }
    }
    return map;
}

export function agendaDates(
    period: Span,
    dates: CalendarDates,
    events: ReadonlyMap<string, unknown>,
    includeEmpty: boolean,
): string[] {
    if (!validDay(period.start, dates) || !validDay(period.end, dates)) return [];
    return [...days(period.start, period.end, dates)].filter(
        (day) => includeEmpty || events.has(day),
    );
}

/** A null grid selects the agenda. An empty grid has no dates to index. */
export function layoutEvents<E extends EventDates>(
    events: readonly E[],
    dates: CalendarDates,
    period: Span,
    grid: readonly string[] | null,
    includeEmpty: boolean,
) {
    if (grid === null) {
        const eventMap = placeEvents(events, dates, period);
        return { eventMap, agendaDays: agendaDates(period, dates, eventMap, includeEmpty) };
    }
    const eventMap = grid.length
        ? placeEvents(events, dates, { start: grid[0], end: grid[grid.length - 1] })
        : new Map<string, E[]>();
    return { eventMap, agendaDays: [] as string[] };
}

export function rangesByDay<R extends Span>(
    shown: readonly string[],
    ranges: readonly R[],
): Map<string, R[]> {
    const map = new Map<string, R[]>();
    if (ranges.length === 0) return map;
    for (const day of shown) {
        const hits = ranges.filter((range) => day >= range.start && day <= range.end);
        if (hits.length) map.set(day, hits);
    }
    return map;
}

/** Period exports use original event dates and exclude month padding. A multi-day event contributes one row. */
export function eventsForExport<E extends EventDates>(
    events: readonly E[],
    dates: CalendarDates,
    period?: Span,
) {
    const rows: { event: E; span: Span }[] = [];
    for (const event of events) {
        const span = eventSpan(event, dates);
        if (!span || (period && (span.start > period.end || span.end < period.start))) continue;
        rows.push({ event, span });
    }
    return rows.sort((a, b) => a.span.start.localeCompare(b.span.start));
}
