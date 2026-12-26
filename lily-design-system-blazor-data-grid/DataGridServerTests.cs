// Server mode (Svelte spec §8.180 to §8.183, tasks.md P88-T1b): the application's server filters, sorts and pages; the grid only asks.

using System.Collections.Generic;
using System.Linq;
using Bunit;
using LilyDesignSystem.Blazor.Helpers;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class DataGridServerTests : TestContext
{
    private static DataGridRow Person(string id, string name, int ward) => new() { ["id"] = id, ["name"] = name, ["ward"] = ward };

    // In an order no client sort would give, so a grid that sorts them shows it.
    private static readonly DataGridRow[] Loaded = { Person("c", "Cai", 2), Person("a", "Ann", 3), Person("b", "Bea", 1) };

    private static readonly DataGridLabels Labels = new()
    {
        Search = "Search",
        SearchField = "Search in",
        SearchAllFields = "All columns",
        PreviousPage = "Previous",
        NextPage = "Next",
        PageStatus = (page, pages, rows) => $"Page {page} of {pages} ({rows} rows)",
        FilterAnnouncement = (n, all) => $"{n} of {all} match",
        SelectAll = "Select the rows on this page",
        SelectRow = r => $"Select {r}",
        Export = "Export",
        ExportCsv = "CSV",
    };

    public DataGridServerTests()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        JSInterop.SetupVoid("eval", _ => true).SetVoidResult();
    }

    private IRenderedComponent<DataGrid> Render(Action<ComponentParameterCollectionBuilder<DataGrid>>? configure = null, bool server = true, int? total = 40, int? pageSize = 3)
        => RenderComponent<DataGrid>(p =>
        {
            p.Add(x => x.Label, "Patients");
            p.Add(x => x.Columns, new[] { new DataGridColumn { Id = "name", Header = "Name", Sortable = true }, new DataGridColumn { Id = "ward", Header = "Ward", Sortable = true } });
            p.Add(x => x.Rows, Loaded);
            p.Add(x => x.RowId, (row, _) => (string)row["id"]!);
            p.Add(x => x.Labels, Labels);
            p.Add(x => x.PageSize, pageSize);
            p.Add(x => x.Processing, server ? DataGridProcessing.Server : DataGridProcessing.Client);
            p.Add(x => x.TotalRows, total);
            configure?.Invoke(p);
        });

    private static readonly RenderFragment NotLoaded = b => b.AddContent(0, "Not loaded");
    private static string Names(IRenderedComponent<DataGrid> cut) => string.Join("|", cut.FindAll(".data-table-body .data-table-row").Select(r => Loaded.Select(p => (string)p["name"]!).First(n => r.TextContent.Contains(n))));
    private static string Status(IRenderedComponent<DataGrid> cut) => cut.Find(".data-grid-status").TextContent.Trim();
    private static string? RowCount(IRenderedComponent<DataGrid> cut) => cut.Find("[role=grid]").GetAttribute("aria-rowcount");

    [Fact]
    public void Section_8_180_A_Sort_Is_Reported_And_Leaves_The_Row_Order_Alone()
    {
        DataGridSort? asked = null;
        var cut = Render(p => p.Add(x => x.SortChanged, s => asked = s));
        cut.Find(".data-table-head button").Click();
        Assert.Equal(new DataGridSort("name", DataGridSortDirection.Ascending), asked);
        Assert.Equal("ascending", cut.Find("[aria-sort]").GetAttribute("aria-sort"));
        Assert.Equal("Cai|Ann|Bea", Names(cut));
    }

    [Fact]
    public void Section_8_180_A_Search_Is_Reported_And_Hides_Nothing_And_RowFilter_Is_Not_Applied()
    {
        string? asked = null;
        var cut = Render(p => p.Add(x => x.FilterChanged, s => asked = s).Add(x => x.RowFilter, _ => false));
        cut.Find("input[type=search]").Input("z");
        Assert.Equal("z", asked);
        Assert.Equal("Cai|Ann|Bea", Names(cut));
    }

    [Fact]
    public void Section_8_180_New_Rows_Are_Shown_At_Once_In_The_Order_Given_With_HoldOrder_On()
    {
        var cut = Render(p => p.Add(x => x.HoldOrder, true));
        cut.SetParametersAndRender(p => p.Add(x => x.Rows, new[] { Loaded[1], Loaded[2], Loaded[0] }));
        Assert.Equal("Ann|Bea|Cai", Names(cut));
    }

    [Fact]
    public void Section_8_180_The_Exported_Rows_Keep_The_Servers_Order()
    {
        DataGridExport? file = null;
        var cut = Render(p => p
            .Add(x => x.Sort, new DataGridSort("name", DataGridSortDirection.Ascending))
            .Add(x => x.SelectionMode, DataGridSelectionMode.Multiple)
            .Add(x => x.Selected, new[] { "a", "c" })
            .Add(x => x.ExportScope, DataGridExportScope.Selected)
            .Add(x => x.OnExport, f => file = f));
        cut.Find(".data-grid-export-button").Click();
        var text = System.Text.Encoding.UTF8.GetString(file!.Bytes);
        Assert.True(text.IndexOf("Cai", StringComparison.Ordinal) is > 0 and var cai && cai < text.IndexOf("Ann", StringComparison.Ordinal));
        Assert.DoesNotContain("Bea", text);
    }

    [Fact]
    public void Section_8_181_The_Count_And_The_Pager_Come_From_TotalRows_And_Rows_Are_Numbered_From_Their_Page()
    {
        var cut = Render(p => p.Add(x => x.Page, 3));
        Assert.Equal("41", RowCount(cut));
        Assert.Equal("Page 3 of 14 (40 rows)", cut.Find(".data-grid-page-status").TextContent);
        Assert.Equal("Cai|Ann|Bea", Names(cut));
        Assert.Equal(new[] { "8", "9", "10" }, cut.FindAll(".data-table-body .data-table-row").Select(r => r.GetAttribute("aria-rowindex")));
    }

    [Fact]
    public void Section_8_181_The_Pager_Reaches_The_Last_Page_And_Each_Change_Is_Reported()
    {
        var pages = new List<int>();
        var cut = Render(p => p.Add(x => x.Page, 13).Add(x => x.PageChanged, n => pages.Add(n)));
        cut.Find(".data-grid-page-next").Click();
        Assert.Equal(new[] { 14 }, pages);
        Assert.True(cut.Find(".data-grid-page-next").HasAttribute("disabled"));
    }

    [Fact]
    public void Section_8_181_A_Page_Longer_Than_PageSize_Is_Shown_Whole()
        => Assert.Equal("Cai|Ann|Bea", Names(Render(pageSize: 2)));

    [Fact]
    public void Section_8_181_With_No_Total_The_Rows_Are_All_The_Server_Found_And_The_Grid_Pages_Them()
    {
        var cut = Render(total: null, pageSize: 2);
        Assert.Equal("Cai|Ann", Names(cut));
        Assert.Equal("4", RowCount(cut));
        cut.Find(".data-grid-page-next").Click();
        Assert.Equal("Bea", Names(cut));
    }

    [Fact]
    public void Section_8_181_A_Total_With_No_Pager_Still_Says_How_Many_Rows_There_Are()
    {
        var cut = Render(pageSize: null);
        Assert.Equal("41", RowCount(cut));
        Assert.Equal("2", cut.Find(".data-table-body .data-table-row").GetAttribute("aria-rowindex"));
    }

    [Fact]
    public void Section_8_181_In_The_Grids_Own_Mode_TotalRows_Changes_Nothing()
        => Assert.Equal("4", RowCount(Render(server: false, total: 400)));

    [Fact]
    public void Section_8_181_A_Row_On_A_Later_Page_Is_Selected_By_Its_Own_Id_By_Checkbox_And_By_Space()
    {
        IReadOnlyList<string> chosen = Array.Empty<string>();
        var cut = Render(p => p.Add(x => x.Page, 3).Add(x => x.SelectionMode, DataGridSelectionMode.Multiple).Add(x => x.Selected, new[] { "x" }).Add(x => x.SelectedChanged, s => chosen = s));
        cut.FindAll(".data-table-body input")[1].Click(new MouseEventArgs { CtrlKey = true });
        Assert.Equal(new[] { "x", "a" }, chosen);
        cut.FindAll(".data-table-body [data-row='2'][data-col='0']")[0].FocusIn();
        cut.Find("[role=grid]").KeyDown(new KeyboardEventArgs { Key = " " });
        Assert.Equal(new[] { "b" }, chosen);
    }

    [Fact]
    public void Section_8_182_A_Search_Says_Nothing_Of_The_Old_Rows_And_Gives_The_Count_When_The_New_Ones_Arrive()
    {
        var cut = Render(p => p.Add(x => x.Page, 2));
        cut.Find("input[type=search]").Input("a");
        Assert.Equal("", Status(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.Busy, true));
        Assert.Equal("", Status(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.Rows, new[] { Loaded[1] }).Add(x => x.TotalRows, 1).Add(x => x.Busy, false));
        Assert.Equal("Page 1 of 1 (1 rows)", Status(cut));
    }

    [Fact]
    public void Section_8_182_The_Same_For_The_Column_Searched()
    {
        var cut = Render();
        cut.Find("select").Change("name");
        Assert.Equal("", Status(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.Rows, new[] { Loaded[0], Loaded[1] }).Add(x => x.TotalRows, 2));
        Assert.Equal("Page 1 of 1 (2 rows)", Status(cut));
    }

    [Fact]
    public void Section_8_182_Nothing_Is_Said_While_Loading_Or_When_Loading_Fails()
    {
        var cut = Render();
        cut.Find("input[type=search]").Input("a");
        cut.SetParametersAndRender(p => p.Add(x => x.Busy, true).Add(x => x.TotalRows, 5));
        Assert.Equal("", Status(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.Busy, false).Add(x => x.Failed, NotLoaded));
        Assert.Equal("", Status(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.Failed, (RenderFragment?)null));
        Assert.Equal("Page 1 of 2 (5 rows)", Status(cut));
    }

    [Fact]
    public void Section_8_182_The_Same_Rows_Are_An_Answer_Once_Loading_Ends_But_A_New_List_Of_Them_Is_Not()
    {
        var cut = Render();
        cut.Find("input[type=search]").Input("a");
        cut.SetParametersAndRender(p => p.Add(x => x.Rows, Loaded.ToArray()));
        Assert.Equal("", Status(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.Busy, true));
        cut.SetParametersAndRender(p => p.Add(x => x.Busy, false));
        Assert.Equal("Page 1 of 14 (40 rows)", Status(cut));
    }

    [Fact]
    public void Section_8_182_Rows_That_Arrive_With_No_Search_Asked_For_Are_Not_Announced()
    {
        var cut = Render();
        cut.SetParametersAndRender(p => p.Add(x => x.Rows, new[] { Loaded[1] }).Add(x => x.TotalRows, 1));
        Assert.Equal("", Status(cut));
    }

    [Fact]
    public void Section_8_183_A_Search_Returns_To_Page_1_And_Says_So_Once()
    {
        var pages = new List<int>();
        var cut = Render(p => p.Add(x => x.Page, 4).Add(x => x.PageChanged, n => pages.Add(n)));
        cut.Find("input[type=search]").Input("a");
        cut.Find("input[type=search]").Input("an");
        Assert.Equal(new[] { 1 }, pages);
    }

    [Fact]
    public void Section_8_183_A_Saved_Sort_Is_Reported_When_It_Is_Restored()
    {
        JSInterop.Setup<string?>("eval", _ => true).SetResult("""{"version":1,"sort":{"columnId":"ward","direction":"descending"}}""");
        var asked = new List<DataGridSort>();
        var cut = Render(p => p.Add(x => x.StorageKey, "k").Add(x => x.SortChanged, s => asked.Add(s)));
        Assert.Equal(new[] { new DataGridSort("ward", DataGridSortDirection.Descending) }, asked);
        Assert.Equal("Cai|Ann|Bea", Names(cut));
    }
}
