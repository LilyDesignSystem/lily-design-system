// Civil dates, column flags and movement from shared/gantt-chart-layout.ts.
using System.Globalization;

namespace LilyDesignSystem.Blazor.Helpers;

internal static class GanttTimeline
{
    internal sealed record ColumnInfo(GanttColumn Column, bool Today, bool Weekend, bool NonWorking,
        IReadOnlyList<GanttMarker> Markers, string? MarkerKinds);

    internal static DateOnly? Parse(string? iso)
        => DateOnly.TryParseExact(iso, "yyyy-MM-dd", CultureInfo.InvariantCulture, DateTimeStyles.None, out var d) ? d : null;

    private static string Iso(DateOnly date) => DateTimePicker.FormatIsoDate(CivilDate.FromDateOnly(date));

    private static DateOnly MonthEnd(DateOnly date)
        => new(date.Year, date.Month, DateTimePicker.DaysInMonth(date.Year, date.Month));

    internal static string EndOfMonth(string iso) => Parse(iso) is { } date ? Iso(MonthEnd(date)) : iso;

    internal static IReadOnlyList<GanttColumn> GenerateColumns(GanttRange range, GanttTimeUnit unit)
    {
        var columns = new List<GanttColumn>();
        if (Parse(range.Start) is not { } cursor || Parse(range.End) is not { } last) return columns;
        while (cursor <= last && columns.Count < 10000)
        {
            var end = unit switch
            {
                GanttTimeUnit.Day => cursor,
                GanttTimeUnit.Week => cursor.AddDays(Math.Min(6, last.DayNumber - cursor.DayNumber)),
                _ => MonthEnd(cursor),
            };
            if (end > last) end = last;
            columns.Add(new GanttColumn { Start = Iso(cursor), End = Iso(end) });
            if (end == last) break;
            cursor = end.AddDays(1);
        }
        return columns;
    }

    internal static bool RangesOverlap(string aStart, string aEnd, string bStart, string bEnd)
        => string.CompareOrdinal(aStart, bEnd) <= 0 && string.CompareOrdinal(bStart, aEnd) <= 0;

    private static int ColumnIndexOf(IReadOnlyList<GanttColumn> columns, string date)
    {
        var lo = 0;
        var hi = columns.Count - 1;
        while (lo <= hi)
        {
            var mid = lo + (hi - lo) / 2;
            if (string.CompareOrdinal(date, columns[mid].Start) < 0) hi = mid - 1;
            else if (string.CompareOrdinal(date, columns[mid].End) > 0) lo = mid + 1;
            else return mid;
        }
        return -1;
    }

    internal static IReadOnlyList<ColumnInfo> Describe(IReadOnlyList<GanttColumn> columns, GanttTimeUnit unit,
        string? today, IReadOnlyList<int>? weekends, Func<string, bool>? isNonWorking, IReadOnlyList<GanttMarker> markers)
    {
        var byColumn = markers.ToLookup(m => ColumnIndexOf(columns, m.Date));
        var days = unit == GanttTimeUnit.Day ? weekends?.Select(d => d == 7 ? 0 : d).ToHashSet() : null;
        return columns.Select((column, i) =>
        {
            var current = today is not null && RangesOverlap(column.Start, column.End, today, today);
            var weekend = days is not null && Parse(column.Start) is { } day && days.Contains((int)day.DayOfWeek);
            var nonWorking = isNonWorking is not null && AllNonWorking(column, isNonWorking);
            var group = byColumn[i].ToArray();
            var kinds = group.Length == 0 ? null : string.Join(" ", group.Select(m => m.Kind ?? "marker"));
            return new ColumnInfo(column, current, weekend, nonWorking, group, kinds);
        }).ToArray();
    }

    private static bool AllNonWorking(GanttColumn column, Func<string, bool> predicate)
    {
        if (Parse(column.Start) is not { } start || Parse(column.End) is not { } end || start > end) return false;
        for (var day = start.DayNumber; day <= end.DayNumber; day++)
            if (!predicate(Iso(DateOnly.FromDayNumber(day)))) return false;
        return true;
    }

    internal static GanttTimeUnit? ZoomStep(GanttTimeUnit unit, int delta) => (unit, delta) switch
    {
        (GanttTimeUnit.Day, -1) or (GanttTimeUnit.Month, 1) => GanttTimeUnit.Week,
        (GanttTimeUnit.Week, 1) => GanttTimeUnit.Day,
        (GanttTimeUnit.Week, -1) => GanttTimeUnit.Month,
        _ => null,
    };

    internal static GanttDateRange OrderedRange(string a, string b)
        => string.CompareOrdinal(a, b) <= 0 ? new(a, b) : new(b, a);

    internal static GanttDateRange? ShiftedRange(GanttTask task, IReadOnlyList<GanttColumn> columns, int delta, bool endOnly)
    {
        if ((endOnly ? task.End : task.Start) is not { } date) return null;
        var origin = ColumnIndexOf(columns, date);
        var target = origin + delta;
        if (origin < 0 || target < 0 || target >= columns.Count) return null;
        return DroppedRange(task, columns[target], endOnly ? "end" : null);
    }

    internal static GanttDateRange? DroppedRange(GanttTask task, GanttColumn column, string? edge)
    {
        if (Parse(task.Start) is not { } start || Parse(task.End) is not { } end || start > end) return null;
        if (edge is not null)
        {
            var a = edge == "start" ? column.Start : task.Start!;
            var b = edge == "end" ? column.End : task.End!;
            return string.CompareOrdinal(a, b) <= 0 && (a != task.Start || b != task.End) ? new(a, b) : null;
        }
        var duration = end.DayNumber - start.DayNumber;
        if (Parse(column.Start) is not { } target || duration > DateOnly.MaxValue.DayNumber - target.DayNumber) return null;
        return new(column.Start, Iso(target.AddDays(duration)));
    }

    internal static int VarianceDays(GanttBaseline baseline, string currentEnd)
        => Parse(baseline.End) is { } a && Parse(currentEnd) is { } b ? b.DayNumber - a.DayNumber : 0;
}
