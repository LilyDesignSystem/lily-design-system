using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class GanttLayoutTests
{
    private static GanttTask TaskRow(string id, string? parent = null, string? start = null, string? end = null)
        => new() { Id = id, Label = id, ParentId = parent, Start = start, End = end };

    [Fact]
    public void Filter_And_Search_Count_Only_Direct_Matches_And_Keep_Their_Ancestors()
    {
        var layout = new GanttLayout([
            TaskRow("root"), TaskRow("parent", "root"),
            TaskRow("hit", "parent", "2026-01-05", "2026-01-06"),
            TaskRow("rejected", "parent", "2026-01-01", "2026-01-10"),
            TaskRow("miss", "parent"), TaskRow("orphan", "absent"),
        ]);
        var collapsed = new HashSet<string> { "root" };
        var (rows, matches) = layout.VisibleRows(collapsed, "cafe", t => t.Id switch
        {
            "rejected" => throw new InvalidOperationException("A rejected task needs no text"),
            "hit" => "Café",
            _ => t.Label,
        }, t => t.Id != "rejected");
        Assert.Equal(1, matches);
        Assert.Equal(new[] { "root", "parent", "hit" }, rows.Select(r => r.Task.Id));
        Assert.Equal(new[] { 0, 1, 2 }, rows.Select(r => r.Depth));
        Assert.Equal(new GanttDateRange("2026-01-01", "2026-01-10"), layout.Ranges["root"]);
        Assert.Equal(new[] { "root", "orphan" }, layout.Flatten(collapsed).Select(r => r.Task.Id));
        Assert.Equal(new[] { "root", "parent" }, layout.ParentIds);
    }

    [Fact]
    public void Stable_Order_Compares_Siblings_Only_And_Preserves_The_Source()
    {
        var tasks = new[] { TaskRow("z"), TaskRow("a"), TaskRow("2", "z"), TaskRow("1", "z") };
        var layout = new GanttLayout(tasks, (a, b) =>
        {
            Assert.Equal(a.ParentId, b.ParentId);
            return a.ParentId is null ? string.CompareOrdinal(a.Id, b.Id) : 0;
        });
        Assert.Equal(new[] { "a", "z", "2", "1" }, layout.AllRows.Select(r => r.Task.Id));
        Assert.Same(tasks[0], layout.AllRows[1].Task);
        Assert.Equal("z", tasks[0].Id);
    }

    [Fact]
    public void Deep_And_Cyclic_Input_Terminates_Without_Recursive_Tree_Walks()
    {
        var tasks = Enumerable.Range(0, 20000).Select(i => TaskRow(i.ToString(), (i - 1).ToString())).ToList();
        tasks.Add(TaskRow("leaf", "19999", "2026-03-02", "2026-03-05"));
        tasks.Add(TaskRow("x", "y"));
        tasks.Add(TaskRow("y", "x"));
        var layout = new GanttLayout(tasks);
        var (rows, matches) = layout.VisibleRows(new HashSet<string>(), "", _ => throw new InvalidOperationException(),
            t => t.Id is "leaf" or "x");
        Assert.Equal(2, matches);
        Assert.Equal(20000, rows.Last().Depth);
        Assert.Equal(layout.Ranges["leaf"], layout.Ranges["0"]);
        Assert.Equal(tasks.Count, layout.Ranges.Count);
    }

    [Fact]
    public void Window_Clamps_Stale_Scroll_And_Includes_The_Tab_Stop_Once()
    {
        var view = new GanttVirtualize(20, 40, -1);
        Assert.Equal(new[] { (0, 0L), (-1, 5L), (6, 0L), (7, 0L) }, GanttLayout.WindowRows(8, view, 900, 0));
        Assert.Equal(new[] { (0, 0L), (1, 0L), (-1, 5L), (7, 0L) }, GanttLayout.WindowRows(8, view, double.NaN, 8));
        Assert.Equal(new[] { (0, 0L), (1, 0L) }, GanttLayout.WindowRows(2, view, 0, 1));
        Assert.Equal(8, GanttLayout.WindowRows(8, view with { RowHeight = 0 }, 99, 3).Count());
        Assert.Empty(GanttLayout.WindowRows(0, view, 0, 0));
        Assert.Equal(5999970000d, GanttLayout.ScrollToReveal(200000, 0, new(30000, 60000)));
        Assert.Equal(20, GanttLayout.ScrollToReveal(1, 90, view));
    }

    [Fact]
    public void Invalid_Civil_Dates_Produce_No_Columns_And_The_Last_Day_Can_Be_Non_Working()
    {
        foreach (var invalid in new[] { "", "0000-01-01", "2026-02-29", "bad" })
        {
            Assert.Empty(GanttChart.GenerateColumns(new() { Start = invalid, End = "2026-03-01" }, GanttTimeUnit.Day));
            Assert.Empty(GanttChart.GenerateColumns(new() { Start = "2026-01-01", End = invalid }, GanttTimeUnit.Week));
        }
        var columns = GanttChart.GenerateColumns(new() { Start = "9999-12-30", End = "9999-12-31" }, GanttTimeUnit.Week);
        var info = Assert.Single(GanttTimeline.Describe(columns, GanttTimeUnit.Week, "9999-12-31", [5], _ => true,
            [new() { Date = "9999-12-31", Kind = "a" }, new() { Date = "9999-12-30" }, new() { Date = "9999-12-29" }]));
        Assert.True(info.Today);
        Assert.True(info.NonWorking);
        Assert.False(info.Weekend);
        Assert.Equal("a marker", info.MarkerKinds);
    }

    [Fact]
    public void Moves_Require_A_Visible_Origin_And_A_Representable_Duration()
    {
        var columns = GanttChart.GenerateColumns(new() { Start = "2026-03-01", End = "2026-03-10" }, GanttTimeUnit.Day);
        var early = TaskRow("a", null, "2026-02-28", "2026-03-05");
        var late = TaskRow("b", null, "2026-03-01", "2026-03-11");
        Assert.Null(GanttTimeline.ShiftedRange(early, columns, 1, false));
        Assert.Null(GanttTimeline.ShiftedRange(late, columns, 1, true));
        Assert.Equal(new GanttDateRange("2026-02-28", "2026-03-06"), GanttTimeline.ShiftedRange(early, columns, 1, true));
        Assert.Null(GanttTimeline.DroppedRange(early, new() { Start = "9999-12-31", End = "9999-12-31" }, null));
        Assert.Null(GanttTimeline.DroppedRange(TaskRow("bad", null, "0000-01-01", "2026-01-02"), columns[0], null));
        Assert.Equal(new GanttDateRange("2026-03-01", "2026-03-06"), GanttTimeline.DroppedRange(early, columns[0], null));
    }
}
