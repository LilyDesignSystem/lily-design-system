// P12-T11. One view of the board for its header, cells, footer and keyboard navigation.
// The C# counterpart of shared/kanban-board-layout.ts keeps consumer-owned cards intact.
namespace LilyDesignSystem.Blazor.Helpers;

internal sealed class KanbanLayout
{
    internal sealed record Slot(KanbanLane? Lane, int RowIndex, string LaneId, int LaneRow, int SlotIndex);

    internal IReadOnlyList<KanbanColumn> Columns { get; }
    internal Dictionary<string, List<KanbanCard>> AllByColumn { get; } = new();
    internal Dictionary<string, List<KanbanCard>> ByColumn { get; } = new();
    internal Dictionary<(string Column, string Lane), List<KanbanCard>> Cell { get; } = new();
    internal List<Slot> Slots { get; } = new();
    internal List<Slot> Rows { get; } = new();
    internal int MaxRows => Rows.Count;
    private readonly HashSet<string> _collapsed;

    internal static IReadOnlyList<KanbanColumn> OrderColumns(IReadOnlyList<KanbanColumn> columns, IReadOnlyList<string> order)
    {
        if (order.Count == 0) return columns;
        var ranks = new Dictionary<string, int>();
        for (var i = 0; i < order.Count; i++) ranks.TryAdd(order[i], i);
        return columns.OrderBy(c => ranks.GetValueOrDefault(c.Id, order.Count)).ToArray();
    }

    internal static string ColumnOf(KanbanCard card, IReadOnlyDictionary<string, string> pending)
        => pending.GetValueOrDefault(card.Id, card.ColumnId);

    internal static string LaneOf(KanbanCard card, IReadOnlyList<KanbanLane>? lanes)
        => lanes is { Count: > 0 } ? card.LaneId ?? lanes[0].Id : "";

    internal KanbanLayout(IReadOnlyList<KanbanColumn> columns, IReadOnlyList<KanbanCard> cards,
        IReadOnlyDictionary<string, string> pending, IReadOnlyList<KanbanLane>? lanes,
        IReadOnlyList<string> collapsedColumns, IReadOnlyList<string> collapsedLanes, bool keepEmptyRow,
        Func<KanbanCard, bool>? filter, string? query, Func<KanbanCard, string> text, Comparison<KanbanCard>? compare)
    {
        Columns = columns;
        _collapsed = collapsedColumns.ToHashSet();
        foreach (var column in columns) AllByColumn[column.Id] = [];
        foreach (var card in cards)
            if (AllByColumn.TryGetValue(ColumnOf(card, pending), out var list)) list.Add(card);

        // Counts and hard limits include hidden cards. Only the view is filtered and sorted.
        var terms = SearchText.Terms(query);
        var comparer = compare is null ? null : Comparer<KanbanCard>.Create(compare);
        foreach (var (id, all) in AllByColumn)
        {
            IEnumerable<KanbanCard> shown = filter is null ? all : all.Where(filter);
            if (terms.Count > 0) shown = shown.Where(c => SearchText.MatchesFolded(SearchText.Fold(text(c)), terms));
            if (comparer is not null) shown = shown.OrderBy(c => c, comparer);
            var visible = ByColumn[id] = shown.ToList();
            foreach (var card in visible)
            {
                var key = (id, LaneOf(card, lanes));
                if (!Cell.TryGetValue(key, out var group)) Cell[key] = group = [];
                group.Add(card);
            }
        }

        var open = columns.Where(c => !_collapsed.Contains(c.Id)).ToArray();
        if (lanes is { Count: > 0 })
        {
            var closed = collapsedLanes.ToHashSet();
            foreach (var lane in lanes)
            {
                Slots.Add(new Slot(lane, -1, lane.Id, -1, Slots.Count));
                if (!closed.Contains(lane.Id)) AddRows(lane.Id, 1); // Even an empty lane accepts a drop.
            }
        }
        else AddRows("", keepEmptyRow && open.Length > 0 ? 1 : 0);

        void AddRows(string laneId, int count)
        {
            foreach (var column in open)
                if (Cell.TryGetValue((column.Id, laneId), out var list)) count = Math.Max(count, list.Count);
            for (var i = 0; i < count; i++)
            {
                var slot = new Slot(null, Rows.Count, laneId, i, Slots.Count);
                Slots.Add(slot);
                Rows.Add(slot);
            }
        }
    }

    internal int LaneCardCount(string laneId) => Columns.Sum(c => Cell.GetValueOrDefault((c.Id, laneId))?.Count ?? 0);

    internal KanbanCard? CardAt(int col, int row)
    {
        if (col < 0 || col >= Columns.Count || row < 0 || row >= Rows.Count) return null;
        var id = Columns[col].Id;
        if (_collapsed.Contains(id)) return null;
        var slot = Rows[row];
        return Cell.TryGetValue((id, slot.LaneId), out var list) && slot.LaneRow < list.Count ? list[slot.LaneRow] : null;
    }

    internal (int Row, int Col)? PositionOf(string cardId)
    {
        for (var row = 0; row < Rows.Count; row++)
            for (var col = 0; col < Columns.Count; col++)
                if (CardAt(col, row)?.Id == cardId) return (row, col);
        return null;
    }

    internal (int Row, int Col) Clamp(int row, int col)
        => (Math.Clamp(row, 0, Math.Max(0, MaxRows - 1)), Math.Clamp(col, 0, Math.Max(0, Columns.Count - 1)));

    // Slots count lane headers as well as rows. Keep the tab stop even when it lies outside the window.
    internal IEnumerable<(Slot? Slot, long SpacerRows)> Window(int activeRow, double scrollTop, KanbanVirtualize? viewport)
    {
        if (viewport is not { RowHeight: > 0, Height: > 0 } v)
        {
            foreach (var slot in Slots) yield return (slot, 0);
            yield break;
        }
        var last = Math.Max(0, (double)Slots.Count * v.RowHeight - v.Height);
        var top = double.IsFinite(scrollTop) ? Math.Clamp(scrollTop, 0, last) : 0;
        var overscan = Math.Max(0, v.Overscan);
        var start = (int)Math.Max(0, Math.Floor(top / v.RowHeight) - overscan);
        var end = (int)Math.Min(Slots.Count, Math.Ceiling((top + v.Height) / v.RowHeight) + overscan);
        var active = activeRow >= 0 && activeRow < Rows.Count ? Rows[activeRow].SlotIndex : -1;
        var next = 0;
        if (active >= 0 && active < start)
        {
            if (active > 0) yield return (null, active);
            yield return (Slots[active], 0);
            next = active + 1;
        }
        if (start > next) yield return (null, start - next);
        for (var i = start; i < end; i++) yield return (Slots[i], 0);
        next = end;
        if (active >= end)
        {
            if (active > end) yield return (null, active - end);
            yield return (Slots[active], 0);
            next = active + 1;
        }
        if (Slots.Count > next) yield return (null, Slots.Count - next);
    }

    internal double RevealOffset(int row, double scrollTop, KanbanVirtualize? viewport)
    {
        if (viewport is not { RowHeight: > 0, Height: > 0 } v || row < 0 || row >= Rows.Count) return scrollTop;
        var top = (double)Rows[row].SlotIndex * v.RowHeight;
        if (!double.IsFinite(scrollTop) || top < scrollTop) return top;
        return Math.Max(scrollTop, top + v.RowHeight - v.Height);
    }
}
