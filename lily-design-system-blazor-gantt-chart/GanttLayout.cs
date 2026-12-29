// P12-T11. Task hierarchy and row windowing from shared/gantt-chart-layout.ts.
namespace LilyDesignSystem.Blazor.Helpers;

internal sealed class GanttLayout
{
    internal IReadOnlyDictionary<string, GanttTask> ById { get; }
    internal IReadOnlyList<string> ParentIds { get; }
    internal IReadOnlyList<GanttFlatRow> AllRows { get; }
    internal IReadOnlyDictionary<string, GanttDateRange> Ranges { get; }

    internal GanttLayout(IReadOnlyList<GanttTask> tasks, Comparison<GanttTask>? compare = null)
    {
        var byId = new Dictionary<string, GanttTask>();
        foreach (var task in tasks) byId.TryAdd(task.Id, task);
        ById = byId;
        var roots = new List<GanttTask>();
        var children = new Dictionary<string, List<GanttTask>>();
        foreach (var task in byId.Values)
        {
            // An unknown parent leaves a root. Keep consumer order for ties and for collapse-all.
            if (task.ParentId is not { } parent || !byId.ContainsKey(parent))
            {
                roots.Add(task);
                continue;
            }
            if (!children.TryGetValue(parent, out var siblings)) children[parent] = siblings = new();
            siblings.Add(task);
        }
        ParentIds = children.Keys.ToList();
        Ranges = ComputeRanges(byId.Values, children);

        var comparer = compare is null ? null : Comparer<GanttTask>.Create(compare);
        var pending = new Stack<(GanttTask Task, int Depth)>();
        void Push(List<GanttTask> siblings, int depth)
        {
            if (comparer is not null && siblings.Count > 1)
                siblings = siblings.OrderBy(t => t, comparer).ToList();
            for (var i = siblings.Count - 1; i >= 0; i--) pending.Push((siblings[i], depth));
        }

        Push(roots, 0);
        var rows = new List<GanttFlatRow>(tasks.Count);
        while (pending.TryPop(out var entry))
        {
            children.TryGetValue(entry.Task.Id, out var kids);
            rows.Add(new GanttFlatRow { Task = entry.Task, Depth = entry.Depth, HasChildren = kids is not null });
            if (kids is not null) Push(kids, entry.Depth + 1);
        }
        AllRows = rows;
    }

    private static Dictionary<string, GanttDateRange> ComputeRanges(
        IEnumerable<GanttTask> tasks, Dictionary<string, List<GanttTask>> children)
    {
        // Visit descendants before folding a parent's span, even for very deep trees.
        // The provisional leaf range breaks cycles, including ones with no visible root.
        var ranges = new Dictionary<string, GanttDateRange>();
        var pending = new Stack<(GanttTask Task, bool Finish)>();
        foreach (var root in tasks)
        {
            if (ranges.ContainsKey(root.Id)) continue;
            pending.Push((root, false));
            while (pending.TryPop(out var entry))
            {
                var (task, finish) = entry;
                if (!finish)
                {
                    if (!ranges.TryAdd(task.Id, new(task.Start ?? "", task.End ?? ""))) continue;
                    if (!children.TryGetValue(task.Id, out var kids)) continue;
                    pending.Push((task, true));
                    for (var i = kids.Count - 1; i >= 0; i--) pending.Push((kids[i], false));
                    continue;
                }
                var start = "";
                var end = "";
                foreach (var child in children[task.Id])
                {
                    var span = ranges[child.Id];
                    if (span.Start == "") continue;
                    if (start == "" || string.CompareOrdinal(span.Start, start) < 0) start = span.Start;
                    if (string.CompareOrdinal(span.End, end) > 0) end = span.End;
                }
                ranges[task.Id] = new(start, end);
            }
        }
        return ranges;
    }

    internal IReadOnlyList<GanttFlatRow> Flatten(IReadOnlySet<string> collapsed)
    {
        if (collapsed.Count == 0) return AllRows;
        var rows = new List<GanttFlatRow>();
        var hiddenBelow = int.MaxValue;
        foreach (var row in AllRows)
        {
            if (row.Depth > hiddenBelow) continue;
            rows.Add(row);
            hiddenBelow = collapsed.Contains(row.Task.Id) ? row.Depth : int.MaxValue;
        }
        return rows;
    }

    internal (IReadOnlyList<GanttFlatRow> Rows, int Matches) VisibleRows(
        IReadOnlySet<string> collapsed, string query, Func<GanttTask, string> text, Func<GanttTask, bool>? filter)
    {
        var terms = SearchText.Terms(query);
        if (terms.Count == 0 && filter is null) return (Flatten(collapsed), ById.Count);
        var shown = new HashSet<string>();
        var matches = 0;
        foreach (var task in ById.Values)
        {
            if (filter?.Invoke(task) == false) continue;
            if (terms.Count > 0 && !SearchText.MatchesFolded(SearchText.Fold(text(task)), terms)) continue;
            matches++;
            // Ignore saved collapse while narrowing. Shared ancestors need walking only once.
            var current = task;
            while (shown.Add(current.Id) && current.ParentId is { } parent && ById.TryGetValue(parent, out var next))
                current = next;
        }
        return (AllRows.Where(row => shown.Contains(row.Task.Id)).ToList(), matches);
    }

    internal static IEnumerable<(int Row, long SpacerRows)> WindowRows(
        int total, GanttVirtualize? virtualize, double scrollTop, int active)
    {
        if (total <= 0) yield break;
        if (virtualize is not { RowHeight: > 0, Height: > 0 } v)
        {
            for (var i = 0; i < total; i++) yield return (i, 0);
            yield break;
        }
        // The browser can still report the old offset just after a filter shortens the chart.
        var last = Math.Max(0, (double)total * v.RowHeight - v.Height);
        var top = double.IsFinite(scrollTop) ? Math.Clamp(scrollTop, 0, last) : 0;
        var overscan = Math.Max(0, v.Overscan);
        var start = (int)Math.Max(0, Math.Floor(top / v.RowHeight) - overscan);
        var end = (int)Math.Min(total, Math.Ceiling((top + v.Height) / v.RowHeight) + overscan);
        active = Math.Clamp(active, 0, total - 1);
        // The roving tab stop survives even when it lies outside the viewport.
        var indices = Enumerable.Range(start, end - start);
        if (active < start) indices = indices.Prepend(active);
        if (active >= end) indices = indices.Append(active);
        var previous = -1;
        foreach (var index in indices)
        {
            if (index - previous > 1) yield return (-1, index - previous - 1);
            yield return (index, 0);
            previous = index;
        }
        if (total - 1 > previous) yield return (-1, total - 1 - previous);
    }

    internal static double ScrollToReveal(int index, double scrollTop, GanttVirtualize? virtualize)
    {
        if (virtualize is not { RowHeight: > 0, Height: > 0 } v || index < 0) return scrollTop;
        var top = (double)index * v.RowHeight;
        return top < scrollTop ? top : Math.Max(scrollTop, top + v.RowHeight - v.Height);
    }
}
