// P12-T11. The Blazor equivalents of shared/data-grid-pipeline.ts. The grid owns the cell cache,
// the held order and focus. These rules read their inputs without changing them.
namespace LilyDesignSystem.Blazor.Helpers;

internal static class GridPipeline
{
    internal sealed record Entry(DataGridRow Row, string Id);

    // OrderBy is stable. The first mention of an id wins, and unlisted columns stay in source order.
    internal static IReadOnlyList<DataGridColumn> OrderColumns(IReadOnlyList<DataGridColumn> columns, IReadOnlyList<string> order)
    {
        if (order.Count == 0) return columns;
        var ranks = new Dictionary<string, int>();
        for (var i = 0; i < order.Count; i++) ranks.TryAdd(order[i], i);
        return columns.OrderBy(c => ranks.GetValueOrDefault(c.Id, order.Count)).ToList();
    }

    internal static IReadOnlyList<Entry> FilterEntries(
        IReadOnlyList<Entry> entries, IReadOnlyList<string[]> index, IReadOnlyList<DataGridColumn> fields,
        string filter, string field, Func<DataGridRow, bool>? rowFilter)
    {
        var terms = SearchText.Terms(filter);
        if (terms.Count == 0 && rowFilter is null) return entries;
        var only = -1;
        if (field.Length > 0)
            for (var i = 0; i < fields.Count; i++)
                if (fields[i].Id == field) { only = i; break; }
        return entries.Where((entry, i) =>
            (rowFilter is null || rowFilter(entry.Row)) &&
            (terms.Count == 0 || (only >= 0
                ? SearchText.MatchesFolded(index[i][only], terms)
                : terms.All(term => index[i].Any(value => value.Contains(term, StringComparison.Ordinal)))))).ToList();
    }

    internal static bool IsMissing(object? value) => value is null || value is string { Length: 0 };

    /// <summary>The rows in the current sort.</summary>
    internal static IReadOnlyList<Entry> SortRows(
        IReadOnlyList<Entry> list, IReadOnlyList<DataGridColumn> columns, DataGridSort sort,
        DataGridNulls nulls, string? locale, Func<DataGridColumn, DataGridRow, DataGridCellContext> cellFor)
    {
        if (sort.Direction != DataGridSortDirection.None && sort.ColumnId.Length > 0 && columns.FirstOrDefault(c => c.Id == sort.ColumnId) is { } column)
        {
            var dir = sort.Direction == DataGridSortDirection.Ascending ? 1 : -1;
            // Read each sort key once, not twice per comparison; missing values keep their chosen position in both directions.
            var keyed = list.Select((entry, i) => (entry, i, key: cellFor(column, entry.Row).Value)).ToList();
            keyed.Sort((a, b) =>
            {
                if (ReferenceEquals(a.key, b.key)) return a.i.CompareTo(b.i);
                var aMissing = IsMissing(a.key);
                var bMissing = IsMissing(b.key);
                if (aMissing || bMissing)
                {
                    if (aMissing && bMissing) return a.i.CompareTo(b.i);
                    return (aMissing ? 1 : -1) * (nulls == DataGridNulls.First ? -1 : 1);
                }
                // Only the sign is meaningful. Negating int.MinValue would keep it negative.
                var result = Math.Sign(CellTypes.CompareValues(column, a.key, b.key, locale)) * dir;
                return result != 0 ? result : a.i.CompareTo(b.i); // a stable sort
            });
            return keyed.Select(k => k.entry).ToList();
        }
        return list;
    }

    internal readonly record struct PagePlan(int Count, int Page, int Start);
    internal static PagePlan PlanPage(int total, int page, int? size)
    {
        if (size is not > 0) return new(1, 1, 0);
        var count = Math.Max(1, (int)Math.Ceiling(total / (double)size.Value));
        var current = Math.Clamp(page, 1, count);
        return new(count, current, (current - 1) * size.Value);
    }

    internal sealed record RenderItem(bool Spacer, int Index, int Rows);

    internal static IReadOnlyList<RenderItem> WindowItems(int total, DataGridVirtualize? virtualize, double scrollTop, int activeRow)
    {
        if (virtualize is not { RowHeight: > 0, Height: > 0 } v)
            return Enumerable.Range(0, total).Select(i => new RenderItem(false, i, 0)).ToList();
        // A new filter can shrink the page before the browser reports the new scroll offset.
        var last = Math.Max(0, (double)total * v.RowHeight - v.Height);
        var top = double.IsFinite(scrollTop) ? Math.Clamp(scrollTop, 0, last) : 0;
        var overscan = Math.Max(0, v.Overscan);
        var start = (int)Math.Max(0, Math.Floor(top / v.RowHeight) - overscan);
        var end = (int)Math.Min(total, Math.Ceiling((top + v.Height) / v.RowHeight) + overscan);
        var indices = new SortedSet<int>();
        for (var i = start; i < end; i++) indices.Add(i);
        if (activeRow >= 0 && activeRow < total) indices.Add(activeRow);
        var items = new List<RenderItem>();
        var previous = -1;
        foreach (var index in indices)
        {
            if (index - previous > 1) items.Add(new RenderItem(true, previous, index - previous - 1));
            items.Add(new RenderItem(false, index, 0));
            previous = index;
        }
        if (total - 1 - previous > 0) items.Add(new RenderItem(true, previous, total - 1 - previous));
        return items;
    }

    internal static double ScrollToReveal(int index, double scrollTop, DataGridVirtualize? virtualize)
    {
        if (virtualize is not { RowHeight: > 0, Height: > 0 } v || index < 0) return scrollTop;
        var top = (double)index * v.RowHeight;
        if (top < scrollTop) return top;
        return Math.Max(scrollTop, top + v.RowHeight - v.Height);
    }
}
