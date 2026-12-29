// P12-T11. Board move rules, independent of the component's events and pending saves.
namespace LilyDesignSystem.Blazor.Helpers;

internal readonly record struct KanbanMoves(
    IReadOnlyList<KanbanLane>? Lanes,
    bool AllowLaneChange,
    Func<KanbanCard, IReadOnlyList<string>>? AllowedColumns,
    Func<KanbanCard, KanbanColumn, bool>? CanMove,
    Func<KanbanCard, KanbanColumn, KanbanLane?, bool>? CanMoveToLane)
{
    internal bool Refused(KanbanCard card, KanbanColumn column, int count, int extra = 0, string? laneId = null)
    {
        var lane = KanbanLayout.LaneOf(card, Lanes);
        var laneChange = Lanes is { Count: > 0 } && laneId is not null && laneId != lane;
        if (laneChange && !AllowLaneChange) return true;
        var same = column.Id == card.ColumnId;
        if (same && !laneChange) return false;
        if (!same && AllowedColumns is not null && !AllowedColumns(card).Contains(column.Id)) return true;
        if (CanMove is not null && !CanMove(card, column)) return true;
        if (CanMoveToLane is not null && !CanMoveToLane(card, column, Lanes?.FirstOrDefault(l => l.Id == (laneId ?? lane))))
            return true;
        return !same && column.StrictLimit && column.WipLimit is { } limit && (long)count + extra >= limit;
    }

    internal IReadOnlyList<KanbanColumn> Targets(KanbanCard card, IReadOnlyList<KanbanColumn> columns)
    {
        if (AllowedColumns is null) return columns;
        var allowed = AllowedColumns(card).ToHashSet();
        return columns.Where(c => c.Id == card.ColumnId || allowed.Contains(c.Id)).ToArray();
    }

    internal static IReadOnlyList<KanbanCard> MovingGroup(KanbanCard card, IReadOnlyList<KanbanCard> cards,
        IReadOnlySet<string> selected, bool selectable)
        => selectable && selected.Count > 1 && selected.Contains(card.Id)
            ? cards.Where(c => selected.Contains(c.Id)).ToArray()
            : [card];

    // Take one count before the first move starts. Otherwise a pending move occupies a slot twice,
    // once in the live destination and again among the cards already admitted to this group.
    internal (List<KanbanCard> Admitted, List<KanbanCard> Blocked) PlanGroup(IReadOnlyList<KanbanCard> group,
        KanbanColumn column, int count, IReadOnlyDictionary<string, string> pending)
    {
        var admitted = new List<KanbanCard>();
        var blocked = new List<KanbanCard>();
        foreach (var member in group)
        {
            if (member.Locked || pending.ContainsKey(member.Id) || member.ColumnId == column.Id) continue;
            if (Refused(member, column, count, admitted.Count)) blocked.Add(member);
            else admitted.Add(member);
        }
        return (admitted, blocked);
    }

    internal static (string[] Ids, int To)? Reorder(IReadOnlyList<KanbanColumn> columns, string id, int target)
    {
        var ids = columns.Select(c => c.Id).ToList();
        var from = ids.IndexOf(id);
        if (from < 0) return null;
        var to = Math.Clamp(target, 0, ids.Count - 1);
        if (from == to) return null;
        ids.RemoveAt(from);
        ids.Insert(to, id);
        return (ids.ToArray(), to);
    }

    internal sealed record UndoStep(string CardId, string FromColumnId, string ToColumnId);

    internal static IReadOnlyList<IReadOnlyList<UndoStep>> PushUndo(IReadOnlyList<IReadOnlyList<UndoStep>> stack,
        IReadOnlyList<UndoStep> group)
        => group.Count == 0 ? stack : [.. stack.TakeLast(49), group];
}
