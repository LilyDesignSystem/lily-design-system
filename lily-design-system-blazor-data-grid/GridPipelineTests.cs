// P12-T11. Pure grid rules alongside the bUnit tests of the mounted grid.
using Xunit;
using static LilyDesignSystem.Blazor.Helpers.GridPipeline;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class GridPipelineTests
{
    private static readonly DataGridColumn[] Columns =
    [
        new() { Id = "a", Header = "A" },
        new() { Id = "b", Header = "B" },
        new() { Id = "c", Header = "C" },
        new() { Id = "d", Header = "D" },
    ];

    [Fact]
    public void First_rank_wins_and_unlisted_columns_keep_their_order()
    {
        Assert.Same(Columns, OrderColumns(Columns, []));
        var ordered = OrderColumns(Columns, ["c", "missing", "b", "c"]);
        Assert.Equal(new[] { "c", "b", "a", "d" }, ordered.Select(c => c.Id));
    }

    [Fact]
    public void Terms_can_span_fields_unless_one_field_was_requested()
    {
        Entry[] entries = [new(new(), "1"), new(new(), "2")];
        string[][] index = [["cafe", "menu"], ["menu cafe", "tea"]];
        Assert.Same(entries, FilterEntries(entries, index, Columns, " ", "", null));
        Assert.Equal(entries, FilterEntries(entries, index, Columns, "MENU café", "unknown", null));
        Assert.Equal(entries[1], Assert.Single(FilterEntries(entries, index, Columns, "cafe menu", "a", null)));
        Assert.Empty(FilterEntries(entries, index, Columns, "menu", "b", row => row == entries[1].Row));
        Assert.Equal(entries[0], Assert.Single(FilterEntries(entries, index, Columns, "", "", row => row == entries[0].Row)));
    }

    [Theory]
    [InlineData(DataGridSortDirection.Ascending, DataGridNulls.First, "13402")]
    [InlineData(DataGridSortDirection.Descending, DataGridNulls.Last, "02413")]
    public void Sort_reads_each_key_once_and_preserves_ties(DataGridSortDirection direction, DataGridNulls nulls, string expected)
    {
        object?[] values = [2, null, 2, "", 1];
        var entries = values.Select((v, i) => new Entry(new() { ["a"] = v }, i.ToString())).ToArray();
        var reads = 0;
        DataGridCellContext Read(DataGridColumn column, DataGridRow row)
        {
            reads++;
            return new(row[column.Id], "", row, column);
        }
        Assert.Same(entries, SortRows(entries, Columns, DataGridSort.None, nulls, null, Read));
        Assert.Same(entries, SortRows(entries, Columns, new("missing", direction), nulls, null, Read));
        var sorted = SortRows(entries, Columns, new("a", direction), nulls, null, Read);
        Assert.Equal(expected, string.Concat(sorted.Select(e => e.Id)));
        Assert.Equal(entries.Length, reads);
    }

    [Fact]
    public void Descending_sort_reverses_even_the_most_negative_comparison()
    {
        var column = Columns[0] with
        {
            Compare = (a, b) => string.CompareOrdinal((string?)a, (string?)b) switch
            {
                < 0 => int.MinValue,
                > 0 => int.MaxValue,
                _ => 0,
            },
        };
        var entries = new[] { "a", "b", "c" }.Select(id => new Entry(new() { ["a"] = id }, id)).ToArray();
        var sorted = SortRows(entries, [column], new("a", DataGridSortDirection.Descending), DataGridNulls.Last, null,
            (col, row) => new(row[col.Id], "", row, col));
        Assert.Equal(new[] { "c", "b", "a" }, sorted.Select(e => e.Id));
    }

    [Theory]
    [InlineData(0, 7, 5, 1, 1, 0)]
    [InlineData(10, 0, 5, 2, 1, 0)]
    [InlineData(11, 9, 5, 3, 3, 10)]
    [InlineData(11, 9, 0, 1, 1, 0)]
    public void Page_bounds_follow_the_filtered_total(int total, int page, int size, int count, int current, int start)
        => Assert.Equal(new PagePlan(count, current, start), PlanPage(total, page, size));

    [Fact]
    public void A_stale_scroll_offset_clamps_to_the_last_window_and_keeps_the_active_row()
    {
        var viewport = new DataGridVirtualize(10, 20, 0);
        var items = WindowItems(8, viewport, 200, 1);
        Assert.Equal(new[] { 1, 6, 7 }, items.Where(i => !i.Spacer).Select(i => i.Index));
        Assert.Equal(new[] { 1, 4 }, items.Where(i => i.Spacer).Select(i => i.Rows));
        Assert.Equal(new[] { 0, 1 }, WindowItems(8, viewport, double.NaN, -1).Where(i => !i.Spacer).Select(i => i.Index));
        Assert.Equal(8, WindowItems(8, viewport with { RowHeight = 0 }, 0, 1).Count);
        Assert.Empty(WindowItems(0, viewport, 100, 1));
        Assert.Equal(10, ScrollToReveal(1, 30, viewport));
        Assert.Equal(30, ScrollToReveal(4, 30, viewport));
        Assert.Equal(50, ScrollToReveal(6, 30, viewport));
        Assert.Equal(30, ScrollToReveal(-1, 30, viewport));
    }
}
