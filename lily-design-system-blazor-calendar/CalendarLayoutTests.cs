using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class CalendarLayoutTests
{
    [Fact]
    public void Public_Lookup_Has_No_Arbitrary_Cutoff_And_Skips_Invalid_Dates()
    {
        var span = new CalendarEvent { Id = "span", Start = "1970-01-01", End = "2000-01-01" };
        var last = new CalendarEvent { Id = "last", Date = "9999-12-31" };
        var map = CalendarView.EventsByDay([
            span, last,
            new CalendarEvent { Id = "zero", Start = "0000-01-01", End = "2026-01-01" },
            new CalendarEvent { Id = "bad", Date = "2026-02-30" },
            new CalendarEvent { Id = "missing", Start = "2026-01-01" },
        ]);
        Assert.Equal(10959, map.Count);
        Assert.Same(span, Assert.Single(map["2000-01-01"]));
        Assert.Same(last, Assert.Single(map["9999-12-31"]));
    }

    [Fact]
    public void Rendering_Clips_Both_Ends_Before_Indexing_And_Keeps_Stable_Order()
    {
        var span = new CalendarEvent { Id = "span", Start = "0001-01-01", End = "9999-12-31" };
        var single = new CalendarEvent { Id = "single", Date = "2026-01-02" };
        var marked = new CalendarRange("2026-01-02", "2026-01-04");
        var layout = new CalendarLayout([single, span], ("2026-01-01", "2026-01-03"),
            [["2026-01-01", "2026-01-02", "2026-01-03"]], false, (_, _) => 0,
            [marked], CalendarExportScope.Period);
        Assert.Equal(3, layout.EventsByDay.Count);
        Assert.Equal(new[] { single, span }, layout.EventsByDay["2026-01-02"]);
        Assert.Equal(2, layout.RangesByDay.Count);
        Assert.Same(marked, Assert.Single(layout.RangesByDay["2026-01-03"]));
        Assert.Equal(new[] { span, single }, layout.ExportRows.Select(row => row.Event));
        Assert.Equal(DateOnly.MinValue, layout.ExportRows[0].Start);
        Assert.Equal(DateOnly.MaxValue, layout.ExportRows[0].End);
    }

    [Fact]
    public void Empty_Grid_Indexes_Nothing_And_Agenda_Only_Lists_Days_With_Hits_By_Default()
    {
        var day = new CalendarEvent { Id = "event", Date = "2028-02-29" };
        var month = ("2028-02-01", "2028-02-29");
        var empty = new CalendarLayout([day], month, [], false, null, [], CalendarExportScope.Period);
        Assert.Empty(empty.EventsByDay);
        Assert.Empty(empty.AgendaDays);
        var agenda = new CalendarLayout([day], month, null, false, null, [], CalendarExportScope.Period);
        Assert.Equal(new[] { "2028-02-29" }, agenda.AgendaDays);
    }
}
