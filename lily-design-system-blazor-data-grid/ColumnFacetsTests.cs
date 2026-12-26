// The values and counts of a column (tasks.md P88-T4b): the cases of shared/column-facets.test.ts, and the order of text in a locale.

using System;
using System.Collections.Generic;
using System.Linq;
using Bunit;
using LilyDesignSystem.Blazor.Helpers;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class ColumnFacetsTests : TestContext
{
    private static readonly DataGridColumn Plain = new() { Id = "v", Header = "V" };
    private static DataGridColumn Typed(DataGridCellType type) => Plain with { Type = type };
    private static DataGridRow[] Rows(params object?[] values) => values.Select(v => new DataGridRow { ["v"] = v }).ToArray();
    private static DataGridColumnFacets Facets(DataGridColumn column, string? locale, params object?[] values) => DataGridFacets.Of(Rows(values), column, locale);
    private static string Labels(DataGridColumn column, string? locale, params object?[] values)
        => string.Join(" ", Facets(column, locale, values).Values.Select(f => f.Label));
    private static string Counts(DataGridColumn column, string? locale, params object?[] values)
        => string.Join("; ", Facets(column, locale, values).Values.Select(f => $"{f.Id}={f.Label}:{f.Count}"));

    [Fact]
    public void Each_different_value_is_listed_once_with_its_count_and_empty_cells_are_counted_apart()
    {
        var facets = Facets(Plain, null, "b", "a", "b", null, "", double.NaN, float.PositiveInfinity, Array.Empty<string>());
        Assert.Equal(new[] { new DataGridFacetValue("a", "a", 1, "a"), new DataGridFacetValue("b", "b", 2, "b") }, facets.Values);
        Assert.Equal(5, facets.Empty);
        Assert.Equal("0=0:1; false=False:1", Counts(Plain with { Compare = (_, _) => 0 }, null, 0, false));
        // A row without the column at all.
        Assert.Equal(1, DataGridFacets.Of(new[] { new DataGridRow() }, Plain).Empty);
    }

    [Fact]
    public void Values_are_read_and_shown_as_the_column_does_and_a_blank_label_is_the_id()
    {
        var rows = new[] { new DataGridRow { ["first"] = "Ann", ["last"] = "Lee" } };
        var column = Plain with { Accessor = row => row["last"], Format = (value, row) => $"{value}, {row["first"]}" };
        Assert.Equal(new[] { new DataGridFacetValue("Lee", "Lee, Ann", 1, "Lee") }, DataGridFacets.Of(rows, column).Values);
        Assert.Equal("x", Labels(Plain with { Format = (_, _) => "" }, null, "x"));
    }

    [Theory]
    [InlineData("sv", "Ask Zorn Åberg Ärlig Öberg")]
    [InlineData("de", "Åberg Ärlig Ask Öberg Zorn")]
    public void Text_is_in_the_order_of_its_language(string locale, string expected)
    {
        foreach (var column in new[] { Plain, Typed(DataGridCellType.Text) })
            Assert.Equal(expected, Labels(column, locale, "Öberg", "Zorn", "Ärlig", "Ask", "Åberg"));
    }

    [Fact]
    public void Welsh_sorts_ch_after_c_dd_after_d_and_ll_after_l()
        => Assert.Equal("cwm chwech dŵr ddoe lôn lwc llan", Labels(Plain, "cy", "llan", "lôn", "chwech", "cwm", "ddoe", "dŵr", "lwc"));

    [Fact]
    public void A_columns_own_locale_and_compare_win_and_without_a_locale_text_sorts_by_code_point()
    {
        Assert.Equal("Zorn Öberg", Labels(Plain with { Locale = "sv" }, "de", "Öberg", "Zorn"));
        Assert.Equal("B a b", Labels(Plain, null, "b", "a", "B"));
        Assert.Equal("9 10 100", Labels(Plain, "en", 10, 9, 100));
        Assert.Equal("10 9", Labels(Plain with { Compare = (a, b) => (int)b! - (int)a! }, "en", 9, 10));
    }

    [Fact]
    public void Options_sort_by_label_or_in_their_own_order()
    {
        var select = Typed(DataGridCellType.Select) with { Options = new DataGridOption[] { new("h", "High"), new("l", "Low"), new("a", "Average") } };
        Assert.Equal("a=Average:1; h=High:1; l=Low:2", Counts(select, "en", "a", "l", "h", "l"));
        Assert.Equal("High Low Average", Labels(select with { SortBy = DataGridSortBy.Order }, "en", "a", "l", "h"));
        // An option that has gone is still a value some rows have.
        Assert.Equal("High gone", Labels(select with { Type = DataGridCellType.Radio }, null, "gone", "h"));
    }

    [Fact]
    public void The_lowest_and_highest_of_a_number_column()
    {
        Assert.Equal((-2, 5.5), Facets(Typed(DataGridCellType.Number), null, 5.5m, -2, null, "9", 3).Numbers);
        Assert.Equal((1, 2), Facets(Plain, null, 2, null, 1L).Numbers);
        Assert.Null(Facets(Plain, null, 2, "a").Numbers);
        Assert.Null(Facets(Typed(DataGridCellType.Text), null, 3).Numbers);
        Assert.Null(Facets(Plain, null, null, "").Numbers);
    }

    [Fact]
    public void The_lowest_and_highest_of_a_date_column_and_one_date_however_it_is_held()
    {
        var held = new object?[] { "2026-03-01", new DateOnly(2026, 3, 1), new DateTime(2025, 12, 31, 9, 0, 0), "2026-02-30", null };
        var facets = Facets(Typed(DataGridCellType.Date), null, held);
        Assert.Equal((new DateOnly(2025, 12, 31), new DateOnly(2026, 3, 1)), facets.Dates);
        Assert.Equal(new[] { 2, 1, 1 }, facets.Values.OrderByDescending(f => f.Count).Select(f => f.Count));
        Assert.Contains(facets.Values, f => f is { Id: "2026-03-01", Count: 2 });
        Assert.Null(facets.Numbers);
        // Dates in a column of another type have no range.
        Assert.Null(Facets(Typed(DataGridCellType.PartialDate), null, "2026-03-01").Dates);
        Assert.Null(Facets(Typed(DataGridCellType.Date), null, "soon").Dates);
    }

    [Fact]
    public void A_computed_column_has_the_range_of_its_results_type()
    {
        var sum = Typed(DataGridCellType.Rollup) with { Aggregate = DataGridAggregate.Sum, ResultType = DataGridResultType.Number };
        Assert.Equal((3, 5), Facets(sum, null, new object?[] { 1, 2 }, new object?[] { 5 }).Numbers);
        var day = Typed(DataGridCellType.Formula) with
        {
            ResultType = DataGridResultType.Date,
            Evaluate = (text, context) => text == "bad" ? DataGridFormulaResult.Error("No") : DataGridFormulaResult.Of($"2026-01-0{context.Rows.Count}"),
        };
        var facets = Facets(day, null, "=a", "bad");
        Assert.Equal((new DateOnly(2026, 1, 2), new DateOnly(2026, 1, 2)), facets.Dates);
        Assert.Equal(1, facets.Empty);
    }

    [Fact]
    public void People_and_files_are_counted_one_by_one_once_a_row()
    {
        DataGridPerson ann = new("1", "Ann"), bo = new("2", "Bo"), other = new("3", "Ann");
        var people = Typed(DataGridCellType.Person);
        Assert.Equal("4=4:1; 1=Ann:2; 3=Ann:1; 2=Bo:1", Counts(people, "en", new[] { bo, ann, bo }, ann, Array.Empty<DataGridPerson>(), new[] { other }, new DataGridPerson("4")));
        Assert.Equal(2, Facets(people, "en", Array.Empty<DataGridPerson>(), "not a person").Empty);
        // One of several is compared as the cell is held.
        Assert.Equal("Bo Ann", Labels(people with { Compare = (a, b) => string.CompareOrdinal(((DataGridPerson[])b!)[0].Name, ((DataGridPerson[])a!)[0].Name) }, null, new[] { ann }, new[] { bo }));

        DataGridFile scan = new("f", "scan.pdf"), early = new("g", "a.pdf");
        Assert.Equal("g=a.pdf:1; f=scan.pdf:2", Counts(Typed(DataGridCellType.File), "en", new[] { scan }, new[] { early, scan }));
    }

    [Fact]
    public void Links_and_zoned_times_are_known_by_their_address_and_their_time_and_zone()
    {
        Assert.Equal("/a=A:2", Counts(Typed(DataGridCellType.Link), null, new DataGridLink("/a", "A"), new DataGridLink("/a", "A")));
        Assert.Equal("09:30 Europe/London=09:30 Europe/London:2", Counts(Typed(DataGridCellType.TimeZone), null, new DataGridZonedTime("09:30", "Europe/London"), new DataGridZonedTime("09:30", "Europe/London")));
    }

    [Theory]
    [InlineData("de", DataGridCellType.None, "Ärlig,Ask,Zorn")]
    [InlineData("sv", DataGridCellType.None, "Ask,Zorn,Ärlig")]
    [InlineData(null, DataGridCellType.None, "Ask,Zorn,Ärlig")]
    public void The_grid_sorts_plain_text_in_the_order_of_its_language(string? locale, DataGridCellType type, string expected)
        => Assert.Equal(expected, Sorted(Typed(type) with { Sortable = true }, locale, "Zorn", "Ärlig", "Ask"));

    [Fact]
    public void The_grid_sorts_numbers_in_text_by_size_with_a_locale_and_ISO_dates_as_they_are()
    {
        var column = Plain with { Sortable = true };
        Assert.Equal("Item 2,Item 10", Sorted(column, "en", "Item 10", "Item 2"));
        Assert.Equal("Item 10,Item 2", Sorted(column, null, "Item 2", "Item 10"));
        Assert.Equal("2019,2019-03,2020", Sorted(column with { Type = DataGridCellType.PartialDate, Format = (v, _) => (string)v! }, "en", "2020", "2019-03", "2019"));
    }

    private string Sorted(DataGridColumn column, string? locale, params string[] values)
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var cut = RenderComponent<DataGrid>(p => p
            .Add(x => x.Label, "G").Add(x => x.Rows, Rows(values)).Add(x => x.Columns, new[] { column }).Add(x => x.Locale, locale)
            .Add(x => x.Sort, new DataGridSort("v", DataGridSortDirection.Ascending)));
        return string.Join(",", cut.FindAll("tbody td").Select(td => td.TextContent.Trim()));
    }
}
