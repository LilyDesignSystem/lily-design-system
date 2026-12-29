// P12-T11. The Blazor grid has a single sort key. Selection and column moves use the display
// order, while the grid owns the callbacks, live announcements and persistence.
using Entry = LilyDesignSystem.Blazor.Helpers.GridPipeline.Entry;

namespace LilyDesignSystem.Blazor.Helpers;

internal static class GridState
{
    internal static DataGridSort NextSort(DataGridSort sort, string id)
        => (sort.ColumnId == id, sort.Direction) switch
        {
            (true, DataGridSortDirection.Ascending) => new(id, DataGridSortDirection.Descending),
            (true, DataGridSortDirection.Descending) => DataGridSort.None,
            _ => new(id, DataGridSortDirection.Ascending),
        };

    internal static int IndexOf(IReadOnlyList<Entry> entries, string id)
    {
        for (var i = 0; i < entries.Count; i++)
            if (entries[i].Id == id) return i;
        return -1;
    }

    internal static IReadOnlyList<string>? NextSelection(DataGridSelectionMode mode, IReadOnlyList<string> selected,
        IReadOnlyList<Entry> entries, int index, string? anchorId, bool shift, bool ctrlOrMeta)
    {
        if (mode == DataGridSelectionMode.None || index < 0 || index >= entries.Count) return null;
        var id = entries[index].Id;
        var chosen = selected.Contains(id);
        if (mode == DataGridSelectionMode.Single) return chosen ? [] : [id];

        // Find the record again after a sort. An anchor lost to a filter no longer defines a range.
        var anchor = shift && anchorId is not null ? IndexOf(entries, anchorId) : -1;
        if (anchor >= 0)
        {
            var range = entries.Skip(Math.Min(anchor, index)).Take(Math.Abs(anchor - index) + 1);
            return selected.Union(range.Select(e => e.Id)).ToArray();
        }
        if (ctrlOrMeta) return chosen ? selected.Where(x => x != id).ToArray() : [.. selected, id];
        return chosen && selected.Count == 1 ? [] : [id];
    }

    internal readonly record struct Coverage(bool All, bool Mixed);

    internal static Coverage SelectionCoverage(IReadOnlySet<string> selected, IReadOnlyList<Entry> entries)
    {
        if (entries.Count == 0 || selected.Count == 0) return default;
        var first = selected.Contains(entries[0].Id);
        for (var i = 1; i < entries.Count; i++)
            if (selected.Contains(entries[i].Id) != first) return new(false, true);
        return new(first, false);
    }

    internal static IReadOnlyList<string> NextSelectAll(IReadOnlyList<string> selected, IReadOnlyList<Entry> entries, bool allSelected)
    {
        var covered = entries.Select(e => e.Id).ToArray();
        var others = selected.Except(covered);
        return allSelected ? others.ToArray() : others.Concat(covered).ToArray();
    }

    internal static int HiddenSelectionCount(IReadOnlySet<string> selected, IReadOnlyList<Entry> entries, IReadOnlyList<Entry> shown)
    {
        var visible = shown.Select(e => e.Id).ToHashSet();
        return entries.Count(e => selected.Contains(e.Id) && !visible.Contains(e.Id));
    }

    internal sealed record ColumnMove(IReadOnlyList<string> Order, int Position, int Count);

    internal static ColumnMove? MoveColumn(IReadOnlyList<DataGridColumn> visible, IReadOnlyList<DataGridColumn> ordered, string id, int target)
    {
        var ids = visible.Select(c => c.Id).ToList();
        var from = ids.IndexOf(id);
        if (from < 0) return null;
        var to = Math.Clamp(target, 0, ids.Count - 1);
        if (from == to) return null;
        ids.RemoveAt(from);
        ids.Insert(to, id);
        // Hidden columns keep their positions. Only the visible slots are filled from the new order.
        var visibleIds = ids.ToHashSet();
        var next = 0;
        var order = ordered.Select(c => visibleIds.Contains(c.Id) ? ids[next++] : c.Id).ToArray();
        return new(order, to + 1, ids.Count);
    }

    internal const int MinColumnWidth = 40;

    internal static int Resize(int? width, bool increase)
        => (int)Math.Clamp((long)(width ?? 120) + (increase ? 16 : -16), MinColumnWidth, int.MaxValue);

    // Walk in from both edges once. A pinned column with unknown width makes only subsequent
    // offsets on that same edge unknown. Each cell can then look up its column's offset directly.
    internal static Dictionary<string, long> PinnedOffsets(IReadOnlyList<DataGridColumn> visible, Func<DataGridColumn, int?> widthFor)
    {
        var offsets = new Dictionary<string, long>();
        AddEdge(DataGridPinned.Start, 0, 1);
        AddEdge(DataGridPinned.End, visible.Count - 1, -1);
        return offsets;

        void AddEdge(DataGridPinned edge, int start, int step)
        {
            long offset = 0;
            for (var i = start; i >= 0 && i < visible.Count; i += step)
            {
                var column = visible[i];
                if (column.Pinned != edge) continue;
                offsets[column.Id] = offset;
                if (widthFor(column) is not { } width) break;
                offset += width;
            }
        }
    }
}
