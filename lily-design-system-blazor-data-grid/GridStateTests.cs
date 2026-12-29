// Blazor's single-key subset of shared/data-grid-state.test.ts (P12-T11).
using Xunit;
using static LilyDesignSystem.Blazor.Helpers.GridState;
using Entry = LilyDesignSystem.Blazor.Helpers.GridPipeline.Entry;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class GridStateTests
{
    private static Entry[] Rows(params string[] ids) => ids.Select(id => new Entry(new(), id)).ToArray();

    [Fact]
    public void Header_cycles_and_a_different_column_starts_ascending()
    {
        var up = NextSort(DataGridSort.None, "a");
        var down = NextSort(up, "a");
        Assert.Equal(new("a", DataGridSortDirection.Ascending), up);
        Assert.Equal(new("a", DataGridSortDirection.Descending), down);
        Assert.Equal(DataGridSort.None, NextSort(down, "a"));
        Assert.Equal(new DataGridSort("b", DataGridSortDirection.Ascending), NextSort(down, "b"));
    }

    [Fact]
    public void Selection_handles_no_mode_single_toggle_and_stale_indices()
    {
        var rows = Rows("a", "b");
        Assert.Null(NextSelection(DataGridSelectionMode.None, [], rows, 0, null, false, false));
        Assert.Null(NextSelection(DataGridSelectionMode.Single, [], rows, 2, null, false, false));
        Assert.Equal(new[] { "b" }, NextSelection(DataGridSelectionMode.Single, ["a"], rows, 1, "a", true, true));
        Assert.Empty(NextSelection(DataGridSelectionMode.Single, ["a"], rows, 0, null, false, false)!);
    }

    [Fact]
    public void Multiple_selection_keeps_a_range_anchor_by_id_and_ctrl_toggles_one()
    {
        var rows = Rows("d", "c", "b", "a");
        IReadOnlyList<string>? Next(string[] selected, string? anchor = null, bool shift = false, bool ctrl = false)
            => NextSelection(DataGridSelectionMode.Multiple, selected, rows, 1, anchor, shift, ctrl);

        Assert.Equal(new[] { "c" }, Next(["a", "c"]));
        Assert.Empty(Next(["c"])!);
        Assert.Equal(new[] { "a", "c" }, Next(["a"], ctrl: true));
        Assert.Equal(new[] { "a" }, Next(["a", "c"], ctrl: true));
        Assert.Equal(new[] { "a", "c", "b" }, Next(["a"], "a", shift: true));
        Assert.Equal(new[] { "d", "c" }, Next(["d"], "d", shift: true, ctrl: true));
        Assert.Equal(new[] { "c" }, Next(["gone"], "gone", shift: true));
    }

    [Fact]
    public void Select_all_preserves_outside_ids_and_only_real_filtered_rows_count_as_hidden()
    {
        var rows = Rows("a", "b", "c");
        var page = Rows("b", "c");
        string[] selected = ["gone", "a", "b"];
        var partial = SelectionCoverage(selected.ToHashSet(), page);
        Assert.Equal(new Coverage(false, true), partial);
        Assert.Equal(1, HiddenSelectionCount(selected.ToHashSet(), rows, page));
        var all = NextSelectAll(selected, page, partial.All);
        Assert.Equal(new[] { "gone", "a", "b", "c" }, all);
        Assert.Equal(new Coverage(true, false), SelectionCoverage(all.ToHashSet(), page));
        var outside = NextSelectAll(all, page, true);
        Assert.Equal(new[] { "gone", "a" }, outside);
        Assert.Equal(default, SelectionCoverage(outside.ToHashSet(), page));
        Assert.Equal(default, SelectionCoverage(all.ToHashSet(), []));
    }

    private static DataGridColumn Col(string id, DataGridPinned edge = DataGridPinned.None, int? width = null)
        => new() { Id = id, Header = id, Pinned = edge, Width = width };

    [Fact]
    public void Moving_only_reorders_visible_slots_and_clamps_the_destination()
    {
        DataGridColumn[] all = [Col("a"), Col("hidden"), Col("b"), Col("c")];
        DataGridColumn[] visible = [all[0], all[2], all[3]];
        Assert.Null(MoveColumn(visible, all, "hidden", 2));
        Assert.Null(MoveColumn(visible, all, "b", 1));
        var first = Assert.IsType<ColumnMove>(MoveColumn(visible, all, "c", -1));
        Assert.Equal(new[] { "c", "hidden", "a", "b" }, first.Order);
        Assert.Equal((1, 3), (first.Position, first.Count));
        var last = Assert.IsType<ColumnMove>(MoveColumn(visible, all, "a", 9));
        Assert.Equal(new[] { "b", "hidden", "c", "a" }, last.Order);
        Assert.Equal(new[] { "a", "hidden", "b", "c" }, all.Select(c => c.Id));
    }

    [Fact]
    public void Resize_clamps_without_overflow()
    {
        Assert.Equal(136, Resize(null, true));
        Assert.Equal(104, Resize(null, false));
        Assert.Equal(40, Resize(41, false));
        Assert.Equal(int.MaxValue, Resize(int.MaxValue - 1, true));
    }

    [Fact]
    public void Unknown_width_stops_just_its_edge_and_widths_are_read_at_most_once()
    {
        const DataGridPinned start = DataGridPinned.Start, end = DataGridPinned.End;
        DataGridColumn[] columns = [Col("a", start, 50), Col("b", end), Col("c"), Col("d", start),
            Col("e", start, 10), Col("f", end, 100), Col("g", end, int.MaxValue)];
        var reads = new HashSet<string>();
        var offsets = PinnedOffsets(columns, column =>
        {
            Assert.True(reads.Add(column.Id));
            return column.Width;
        });
        Assert.Equal(0, offsets["a"]);
        Assert.Equal(50, offsets["d"]);
        Assert.DoesNotContain("e", offsets.Keys);
        Assert.DoesNotContain("c", offsets.Keys);
        Assert.Equal(0, offsets["g"]);
        Assert.Equal(int.MaxValue, offsets["f"]);
        Assert.Equal((long)int.MaxValue + 100, offsets["b"]);
    }
}
