// P12-T11. Test the same board rules as shared/kanban-board-layout.test.ts without mounting a component.
using Xunit;
using UndoStep = LilyDesignSystem.Blazor.Helpers.KanbanMoves.UndoStep;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class KanbanLayoutTests
{
    private static readonly KanbanColumn Todo = new() { Id = "todo", Title = "To do" };
    private static readonly KanbanColumn Doing = new() { Id = "doing", Title = "Doing", StrictLimit = true, WipLimit = 3 };
    private static readonly KanbanLane A = new() { Id = "a", Title = "A" };
    private static readonly KanbanLane B = new() { Id = "b", Title = "B" };
    private static KanbanCard Card(string id, string column = "todo", string? lane = null, bool locked = false)
        => new() { Id = id, Title = id, ColumnId = column, LaneId = lane, Locked = locked };

    private static KanbanLayout Board(KanbanCard[] cards, KanbanLane[]? lanes = null, string[]? closed = null,
        string[]? folded = null, bool empty = false)
        => new([Todo, Doing], cards, new Dictionary<string, string>(), lanes, closed ?? [], folded ?? [],
            empty, null, null, _ => throw new InvalidOperationException("No query"), null);

    [Fact]
    public void Display_order_keeps_unlisted_columns_in_order_and_moves_clamp_without_mutating_the_input()
    {
        KanbanColumn[] columns = [Todo, Doing, new() { Id = "done", Title = "Done" }];
        var sorted = KanbanLayout.OrderColumns(columns, ["done", "unknown", "done"]);
        Assert.Equal(new[] { "done", "todo", "doing" }, sorted.Select(c => c.Id));
        Assert.Null(KanbanMoves.Reorder(sorted, "gone", 0));
        Assert.Null(KanbanMoves.Reorder(sorted, "done", -1));
        var move = KanbanMoves.Reorder(sorted, "done", 99);
        Assert.NotNull(move);
        Assert.Equal(2, move.Value.To);
        Assert.Equal(columns.Select(c => c.Id), move.Value.Ids);
        Assert.Equal("done", sorted[0].Id);
    }

    [Fact]
    public void Pending_moves_affect_totals_while_filter_search_and_stable_sort_only_change_the_view()
    {
        KanbanCard[] cards = [Card("first"), Card("second"), Card("hidden"), Card("low"), Card("out", "unknown"), Card("other")];
        var read = new List<string>();
        var layout = new KanbanLayout([Todo, Doing], cards, new Dictionary<string, string> { ["low"] = "doing" },
            null, [], [], false, c => c.Id != "hidden", "tea cafe",
            c => { read.Add(c.Id); return c.Id == "other" ? "tea" : "Café TEA"; }, (_, _) => 0);
        Assert.Equal(new[] { "first", "second", "other", "low" }, read);
        Assert.Equal(4, layout.AllByColumn["todo"].Count);
        Assert.Equal(new[] { "first", "second" }, layout.ByColumn["todo"].Select(c => c.Id));
        Assert.Same(cards[3], Assert.Single(layout.AllByColumn["doing"]));
        Assert.Same(cards[3], layout.CardAt(1, 0));
        Assert.Equal("todo", cards[3].ColumnId);
        Assert.Null(layout.PositionOf("hidden"));
    }

    [Fact]
    public void Lanes_keep_headers_counts_and_drop_targets_when_cards_or_columns_are_hidden()
    {
        KanbanCard[] cards = [Card("one"), Card("two", lane: "a"), Card("three", "doing", "b")];
        var layout = Board(cards, [A, B], ["doing"], ["a"]);
        Assert.Equal(3, layout.Slots.Count);
        Assert.Same(A, layout.Slots[0].Lane);
        Assert.Same(B, layout.Slots[1].Lane);
        Assert.Equal(2, Assert.Single(layout.Rows).SlotIndex);
        Assert.Equal(2, layout.LaneCardCount("a"));
        Assert.Equal(1, layout.LaneCardCount("b"));
        Assert.Null(layout.CardAt(1, 0));
        Assert.Null(layout.CardAt(-1, 0));
        Assert.Null(layout.CardAt(0, 2));
        Assert.Null(layout.PositionOf("three"));
        var open = Board(cards, [A, B]);
        Assert.Equal((2, 1), open.PositionOf("three"));
        Assert.Equal((2, 0), open.Clamp(10, -4));
        Assert.Same(cards[0], open.CardAt(0, 0));
        Assert.Same(cards[1], open.CardAt(0, 1));
    }

    [Fact]
    public void Empty_messages_add_a_row_only_when_a_column_can_show_it()
    {
        Assert.Empty(Board([]).Rows);
        Assert.Single(Board([], empty: true).Rows);
        Assert.Empty(Board([], closed: ["todo", "doing"], empty: true).Rows);
        Assert.Equal(2, Board([], [A, B]).Rows.Count);
    }

    [Theory]
    [InlineData(0, 2000, "067", 5)]
    [InlineData(7, 0, "017", 5)]
    [InlineData(4, 30, "34", 6)]
    [InlineData(0, double.NaN, "01", 6)]
    public void Windows_clamp_stale_offsets_keep_the_active_row_and_account_for_every_gap(int row, double top, string expected, int gaps)
    {
        var layout = Board(Enumerable.Range(0, 8).Select(i => Card(i.ToString())).ToArray());
        var items = layout.Window(row, top, new(10, 20, 0)).ToList();
        Assert.Equal(expected, string.Concat(items.Where(x => x.Slot is not null).Select(x => x.Slot!.SlotIndex)));
        Assert.Equal(gaps, items.Sum(x => x.SpacerRows));
        Assert.Equal(8, layout.Window(row, top, new(0, 20)).Count());
        Assert.Equal(8, layout.Window(row, top, null).Count());
    }

    [Fact]
    public void Reveal_offsets_include_lane_headers_and_do_not_overflow()
    {
        var layout = Board([], [A, B]);
        Assert.Equal(20, layout.RevealOffset(1, 0, new(10, 20)));
        Assert.Equal(10, layout.RevealOffset(0, 80, new(10, 20)));
        Assert.Equal(80, layout.RevealOffset(9, 80, new(10, 20)));
        Assert.Equal(3d * int.MaxValue, layout.RevealOffset(1, 0, new(int.MaxValue, int.MaxValue)));
        var slots = layout.Window(1, 0, new(10, 10, 0)).ToArray();
        Assert.Equal(3, slots[^1].Slot!.SlotIndex);
        Assert.Equal(2, slots[1].SpacerRows);
    }

    [Fact]
    public void A_move_considers_column_permission_and_the_destination_lane_even_within_one_column()
    {
        var card = Card("one");
        var rules = new KanbanMoves([A, B], false, _ => [], null, (_, _, lane) => lane == B);
        Assert.Same(Todo, Assert.Single(rules.Targets(card, [Todo, Doing])));
        Assert.False(rules.Refused(card, Todo, 0));
        Assert.True(rules.Refused(card, Todo, 0, laneId: "b"));
        rules = rules with { AllowLaneChange = true };
        Assert.False(rules.Refused(card, Todo, 0, laneId: "b"));
        Assert.True(rules.Refused(card, Doing, 0, laneId: "b"));
        rules = rules with { AllowedColumns = null };
        Assert.True(rules.Refused(card, Doing, 0));
        Assert.False(rules.Refused(card, Doing, 0, laneId: "b"));
        Assert.True(rules.Refused(card, Doing, int.MaxValue, 1, "b"));
    }

    [Fact]
    public void A_group_uses_card_order_and_skips_locked_pending_and_already_present_cards_before_counting()
    {
        KanbanCard[] cards = [Card("one"), Card("locked", locked: true), Card("pending"), Card("present", "doing"),
            Card("veto"), Card("two"), Card("three")];
        var selected = cards.Reverse().Select(c => c.Id).ToHashSet();
        Assert.Single(KanbanMoves.MovingGroup(cards[0], cards, selected, false));
        var group = KanbanMoves.MovingGroup(cards[0], cards, selected, true);
        var rules = new KanbanMoves(null, false, null, (c, _) => c.Id != "veto", null);
        var plan = rules.PlanGroup(group, Doing, 1, new Dictionary<string, string> { ["pending"] = "done" });
        Assert.Equal(new[] { "one", "two" }, plan.Admitted.Select(c => c.Id));
        Assert.Equal(new[] { "veto", "three" }, plan.Blocked.Select(c => c.Id));
    }

    [Fact]
    public void Undo_keeps_the_newest_fifty_groups_and_ignores_empty_steps()
    {
        IReadOnlyList<IReadOnlyList<UndoStep>> history = [];
        for (var i = 0; i < 51; i++) history = KanbanMoves.PushUndo(history, [new(i.ToString(), "todo", "doing")]);
        Assert.Equal(50, history.Count);
        Assert.Equal("1", history[0][0].CardId);
        Assert.Same(history, KanbanMoves.PushUndo(history, []));
    }
}
