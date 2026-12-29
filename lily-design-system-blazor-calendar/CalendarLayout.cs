// P12-T11. The Blazor counterpart of shared/calendar-layout.ts.
using System.Globalization;

namespace LilyDesignSystem.Blazor.Helpers;

internal sealed class CalendarLayout
{
    internal readonly record struct DatedEvent(CalendarEvent Event, DateOnly Start, DateOnly End);

    internal IReadOnlyDictionary<string, IReadOnlyList<CalendarEvent>> EventsByDay { get; }
    internal IReadOnlyList<string> AgendaDays { get; }
    internal IReadOnlyDictionary<string, IReadOnlyList<CalendarRange>> RangesByDay { get; }
    internal int MatchCount { get; }
    private readonly IEnumerable<DatedEvent> _export;
    private IReadOnlyList<DatedEvent>? _rows;
    internal IReadOnlyList<DatedEvent> ExportRows => _rows ??= _export.ToList();

    internal static IReadOnlyList<CalendarEvent> MatchingEvents(IReadOnlyList<CalendarEvent> events,
        string query, Func<CalendarEvent, string> text, Func<CalendarEvent, bool>? filter)
    {
        var terms = SearchText.Terms(query);
        if (terms.Count == 0 && filter is null) return events;
        return events.Where(e => filter?.Invoke(e) != false
            && (terms.Count == 0 || SearchText.MatchesFolded(SearchText.Fold(text(e)), terms))).ToList();
    }

    // A null grid is the agenda. A month grid includes padding, but period exports
    // and agenda rows stop at the actual month boundaries.
    internal CalendarLayout(IReadOnlyList<CalendarEvent> events, (string Start, string End) period,
        string[][]? grid, bool includeEmpty, Comparison<CalendarEvent>? compare,
        IReadOnlyList<CalendarRange> ranges, CalendarExportScope scope)
    {
        MatchCount = events.Count;
        var dated = DatedEvents(events).ToList();
        var start = Parse(period.Start);
        var end = Parse(period.End);
        var days = grid?.SelectMany(week => week).ToArray();
        var first = days is null ? start : Parse(days.FirstOrDefault());
        var last = days is null ? end : Parse(days.LastOrDefault());
        EventsByDay = first is { } from && last is { } to
            ? PlaceEvents(dated, from, to, compare)
            : new Dictionary<string, IReadOnlyList<CalendarEvent>>();
        AgendaDays = days is null && start is { } a && end is { } b
            ? DayKeys(a, b).Where(day => includeEmpty || EventsByDay.ContainsKey(day)).ToArray()
            : [];

        var marked = new Dictionary<string, IReadOnlyList<CalendarRange>>();
        if (ranges.Count > 0)
        {
            foreach (var day in days ?? AgendaDays)
            {
                var hits = ranges.Where(r => string.CompareOrdinal(day, r.Start) >= 0
                    && string.CompareOrdinal(day, r.End) <= 0).ToArray();
                if (hits.Length > 0) marked[day] = hits;
            }
        }
        RangesByDay = marked;
        _export = dated.Where(row => scope == CalendarExportScope.All || (row.Start <= end && row.End >= start))
            .OrderBy(row => row.Start);
    }

    internal static DateOnly? Parse(string? iso)
        => DateOnly.TryParseExact(iso, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var date) ? date : null;

    private static IEnumerable<DatedEvent> DatedEvents(IReadOnlyList<CalendarEvent> events)
    {
        foreach (var item in events)
        {
            if (!string.IsNullOrEmpty(item.Date))
            {
                if (Parse(item.Date) is { } date) yield return new(item, date, date);
            }
            else if (Parse(item.Start) is { } start && Parse(item.End) is { } end && start <= end)
            {
                yield return new(item, start, end);
            }
        }
    }

    private static IEnumerable<string> DayKeys(DateOnly start, DateOnly end)
    {
        // Compare day numbers so the last iteration never adds a day to DateOnly.MaxValue.
        for (var day = start.DayNumber; day <= end.DayNumber; day++)
            yield return DateTimePicker.FormatIsoDate(CivilDate.FromDateOnly(DateOnly.FromDayNumber(day)));
    }

    internal static IReadOnlyDictionary<string, IReadOnlyList<CalendarEvent>> AllDays(IReadOnlyList<CalendarEvent> events)
        => PlaceEvents(DatedEvents(events), DateOnly.MinValue, DateOnly.MaxValue, null);

    private static IReadOnlyDictionary<string, IReadOnlyList<CalendarEvent>> PlaceEvents(
        IEnumerable<DatedEvent> events, DateOnly first, DateOnly last, Comparison<CalendarEvent>? compare)
    {
        var map = new Dictionary<string, List<CalendarEvent>>();
        foreach (var row in events)
        {
            var start = row.Start < first ? first : row.Start;
            var end = row.End > last ? last : row.End;
            if (start > end) continue;
            foreach (var day in DayKeys(start, end))
            {
                if (!map.TryGetValue(day, out var list)) map[day] = list = new();
                list.Add(row.Event);
            }
        }
        var comparer = compare is null ? null : Comparer<CalendarEvent>.Create(compare);
        return map.ToDictionary(pair => pair.Key, pair => (IReadOnlyList<CalendarEvent>)
            (comparer is null ? pair.Value : pair.Value.OrderBy(e => e, comparer).ToList()));
    }
}
