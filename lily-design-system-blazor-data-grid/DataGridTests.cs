// DataGrid tests — one or more [Fact]s per spec/index.md §8 acceptance clause, mirroring the
// canonical Svelte suite's §8 numbering (DataGrid.test.ts). Selectors are read from the actual
// rendered markup (DataGrid.razor / the headless DataTable family), not guessed.
//
// What Blazor cannot do (no key-event target, no conditional preventDefault, no pointer capture,
// no File objects) is not tested here; spec/index.md § Blazor idioms lists each deviation.

using System.Collections.Generic;
using System.Linq;
using System.Text;
using System.Threading.Tasks;
using AngleSharp.Dom;
using Bunit;
using Bunit.JSInterop;
using LilyDesignSystem.Blazor.Helpers;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class DataGridTests : BunitContext
{
    private static DataGridRow R(params (string Key, object? Value)[] pairs)
        => new(pairs.Select(p => new KeyValuePair<string, object?>(p.Key, p.Value)));

    private static readonly IReadOnlyList<DataGridColumn> Columns = new[]
    {
        new DataGridColumn { Id = "name", Header = "Name", Sortable = true, Resizable = true },
        new DataGridColumn { Id = "email", Header = "Email", Hidable = true },
    };

    private static readonly IReadOnlyList<DataGridRow> Rows = new[]
    {
        R(("name", "Bob"), ("email", "bob@example.com")),
        R(("name", "Alice"), ("email", "alice@example.com")),
    };

    private static readonly DataGridLabels Labels = new()
    {
        Search = "Search rows",
        ColumnVisibility = "Columns",
        ColumnVisibilityOption = header => $"Show {header}",
        ResizeHandle = header => $"Resize {header}",
        SelectAll = "Select all rows",
        SelectionColumn = "Select",
        SelectRow = rowLabel => $"Select {rowLabel}",
        PreviousPage = "Previous page",
        NextPage = "Next page",
        PageStatus = (page, pages, rows) => $"Page {page} of {pages} ({rows})",
        PageAnnouncement = (page, pages) => $"Page {page} of {pages}",
        SortAnnouncement = (header, direction) => $"{header} sorted {direction.ToString().ToLowerInvariant()}",
        FilterAnnouncement = (matches, total) => $"{matches} of {total} rows match",
        SelectionAnnouncement = count => $"{count} selected",
    };

    private readonly BunitJSModuleInterop Dom;

    public DataGridTests()
    {
        // bUnit JSInterop defaults to Strict; relax so the focus call does not throw during render.
        JSInterop.Mode = JSRuntimeMode.Loose;
        Dom = JSInterop.SetupModule(DataGrid.ModulePath);
        Dom.Mode = JSRuntimeMode.Loose;
    }

    private IRenderedComponent<DataGrid> Render(
        IReadOnlyList<DataGridColumn>? columns = null,
        IReadOnlyList<DataGridRow>? rows = null,
        Action<ComponentParameterCollectionBuilder<DataGrid>>? configure = null)
        => Render<DataGrid>(p =>
        {
            p.Add(x => x.Label, "Users");
            p.Add(x => x.Columns, columns ?? Columns);
            p.Add(x => x.Rows, rows ?? Rows);
            configure?.Invoke(p);
        });

    private static IReadOnlyList<IElement> BodyRows(IRenderedComponent<DataGrid> cut) => cut.FindAll(".data-table-body .data-table-row").Where(r => !r.ClassList.Contains("data-grid-spacer")).ToList();
    private static IReadOnlyList<IElement> Tabbable(IRenderedComponent<DataGrid> cut) => cut.FindAll(".data-table-th[tabindex='0'], .data-table-td[tabindex='0']");
    private static IElement DataCell(IRenderedComponent<DataGrid> cut, int row, int col) => cut.Find($".data-table-body [data-row='{row}'][data-col='{col}']");
    private static string Text(IElement el) => el.TextContent.Trim();
    private static string Status(IRenderedComponent<DataGrid> cut) => cut.Find(".data-grid-status").TextContent;
    private static KeyboardEventArgs Key(string key, bool alt = false, bool ctrl = false, bool shift = false) => new() { Key = key, AltKey = alt, CtrlKey = ctrl, ShiftKey = shift };
    private static void Press(IElement el, string key, bool alt = false, bool ctrl = false) => el.KeyDown(Key(key, alt, ctrl));

    // ---- Markup (§8.1) ----

    [Fact]
    public void Section_8_1_Renders_A_DataGrid_Root_Wrapping_A_Labelled_Grid()
    {
        var cut = Render();
        Assert.NotNull(cut.Find("div.data-grid"));
        var grid = cut.Find("table.data-table");
        Assert.Equal("grid", grid.GetAttribute("role"));
        Assert.Equal("Users", grid.GetAttribute("aria-label"));
        Assert.Equal(2, cut.FindAll(".data-table-head .data-table-th").Count);
        Assert.Equal(2, BodyRows(cut).Count);
        Assert.Equal("polite", cut.Find(".data-grid-status").GetAttribute("aria-live"));
    }

    [Fact]
    public void Section_8_1_Caption_And_Extra_Attributes_And_Class_Land_On_The_Root()
    {
        var cut = Render(configure: p =>
        {
            p.Add(x => x.Caption, "All users");
            p.Add(x => x.CssClass, "mine");
            p.AddUnmatched("data-testid", "g");
        });
        Assert.Equal("All users", Text(cut.Find("caption")));
        Assert.Equal("data-grid mine", cut.Find("div.data-grid").GetAttribute("class"));
        Assert.Equal("g", cut.Find("div.data-grid").GetAttribute("data-testid"));
    }

    // ---- Sorting (§8.2, §8.3) ----

    [Fact]
    public void Section_8_2_A_Sortable_Column_Cycles_Ascending_Descending_None_Updating_AriaSort()
    {
        var cut = Render(configure: p => p.Add(x => x.Labels, Labels));
        var th = () => cut.Find(".data-table-head .data-table-th[data-col='0']");
        Assert.Equal("none", th().GetAttribute("aria-sort"));
        cut.Find(".data-grid-sort-button").Click();
        Assert.Equal("ascending", th().GetAttribute("aria-sort"));
        cut.Find(".data-grid-sort-button").Click();
        Assert.Equal("descending", th().GetAttribute("aria-sort"));
        cut.Find(".data-grid-sort-button").Click();
        Assert.Equal("none", th().GetAttribute("aria-sort"));
    }

    [Fact]
    public void Section_8_2_A_NonSortable_Column_Never_Carries_AriaSort()
    {
        var cut = Render();
        Assert.Null(cut.Find(".data-table-head .data-table-th[data-col='1']").GetAttribute("aria-sort"));
    }

    [Fact]
    public void Section_8_3_Ascending_Sort_Reorders_Body_Rows_By_The_Active_Column()
    {
        var cut = Render();
        cut.Find(".data-grid-sort-button").Click();
        Assert.Equal(new[] { "Alice", "Bob" }, BodyRows(cut).Select(r => Text(r.QuerySelector("[data-col='0']")!)).ToArray());
        cut.Find(".data-grid-sort-button").Click();
        Assert.Equal(new[] { "Bob", "Alice" }, BodyRows(cut).Select(r => Text(r.QuerySelector("[data-col='0']")!)).ToArray());
    }

    [Fact]
    public void Section_8_3_Missing_Values_Sort_Last_In_Both_Directions()
    {
        var rows = new[] { R(("name", null)), R(("name", "B")), R(("name", "A")) };
        foreach (var direction in new[] { DataGridSortDirection.Ascending, DataGridSortDirection.Descending })
        {
            var cut = Render(rows: rows, configure: p => p.Add(x => x.Sort, new DataGridSort("name", direction)));
            Assert.Equal("", Text(DataCell(cut, 2, 0)));
        }
    }

    [Fact]
    public void Section_8_24_A_Columns_Compare_Orders_The_Sort()
    {
        var columns = new[] { new DataGridColumn { Id = "n", Header = "N", Sortable = true, Compare = (a, b) => ((string)b!).Length - ((string)a!).Length } };
        var rows = new[] { R(("n", "aaa")), R(("n", "a")), R(("n", "aa")) };
        var cut = Render(columns, rows, p => p.Add(x => x.Sort, new DataGridSort("n", DataGridSortDirection.Ascending)));
        Assert.Equal(new[] { "aaa", "aa", "a" }, Enumerable.Range(0, 3).Select(i => Text(DataCell(cut, i, 0))).ToArray());
    }

    // ---- Filtering (§8.4) ----

    [Fact]
    public void Section_8_4_Filters_Rows_By_Case_Insensitive_Substring_And_Announces()
    {
        var cut = Render(configure: p => p.Add(x => x.Labels, Labels));
        cut.Find(".data-grid-search").Input("ALI");
        Assert.Single(BodyRows(cut));
        Assert.Equal("1 of 2 rows match", Status(cut));
    }

    [Fact]
    public void Section_8_4_A_Filterable_False_Column_Is_Not_Searched()
    {
        var columns = new[] { new DataGridColumn { Id = "a", Header = "A" }, new DataGridColumn { Id = "b", Header = "B", Filterable = false } };
        var rows = new[] { R(("a", "x"), ("b", "needle")) };
        var cut = Render(columns, rows, p => p.Add(x => x.Labels, Labels));
        cut.Find(".data-grid-search").Input("needle");
        Assert.Empty(BodyRows(cut));
    }

    // ---- Selection (§8.5–§8.7) ----

    [Fact]
    public void Section_8_5_Single_Selection_Renders_Radios_And_Reports_The_Id()
    {
        IReadOnlyList<string> selected = new List<string>();
        var cut = Render(configure: p =>
        {
            p.Add(x => x.SelectionMode, DataGridSelectionMode.Single);
            p.Add(x => x.Labels, Labels);
            p.Add(x => x.SelectedChanged, EventCallback.Factory.Create<IReadOnlyList<string>>(this, v => selected = v));
        });
        var radios = cut.FindAll("input[type='radio']");
        Assert.Equal(2, radios.Count);
        radios[0].Click();
        Assert.Equal(new[] { "0" }, selected.ToArray());
        cut.FindAll("input[type='radio']")[1].Click();
        Assert.Equal(new[] { "1" }, selected.ToArray());
        Assert.Equal("1 selected", Status(cut));
    }

    [Fact]
    public void Section_8_6_Multiple_Selection_Ctrl_Click_Toggles_And_Select_All_Reflects_State()
    {
        IReadOnlyList<string> selected = new List<string>();
        var cut = Render(configure: p =>
        {
            p.Add(x => x.SelectionMode, DataGridSelectionMode.Multiple);
            p.Add(x => x.Labels, Labels);
            p.Add(x => x.SelectedChanged, EventCallback.Factory.Create<IReadOnlyList<string>>(this, v => selected = v));
        });
        var boxes = () => cut.FindAll(".data-table-body input[type='checkbox']");
        boxes()[0].Click();
        Assert.Equal(new[] { "0" }, selected.ToArray());
        boxes()[1].Click(new MouseEventArgs { CtrlKey = true });
        Assert.Equal(new[] { "0", "1" }, selected.ToArray());
        Assert.True(cut.Find("input[aria-label='Select all rows']").HasAttribute("checked"));
        cut.Find("input[aria-label='Select all rows']").Click();
        Assert.Empty(selected);
    }

    [Fact]
    public void Section_8_6_Shift_Click_Selects_The_Range()
    {
        IReadOnlyList<string> selected = new List<string>();
        var rows = Enumerable.Range(0, 4).Select(i => R(("name", $"R{i}"))).ToList();
        var cut = Render(new[] { new DataGridColumn { Id = "name", Header = "Name" } }, rows, p =>
        {
            p.Add(x => x.SelectionMode, DataGridSelectionMode.Multiple);
            p.Add(x => x.SelectedChanged, EventCallback.Factory.Create<IReadOnlyList<string>>(this, v => selected = v));
        });
        var boxes = () => cut.FindAll(".data-table-body input[type='checkbox']");
        boxes()[0].Click();
        boxes()[2].Click(new MouseEventArgs { ShiftKey = true });
        Assert.Equal(new[] { "0", "1", "2" }, selected.OrderBy(x => x).ToArray());
    }

    [Fact]
    public void Section_8_7_Selected_Is_Bindable_And_Rows_Report_AriaSelected()
    {
        var cut = Render(configure: p =>
        {
            p.Add(x => x.SelectionMode, DataGridSelectionMode.Multiple);
            p.Add(x => x.Selected, new[] { "1" });
        });
        Assert.Equal("true", BodyRows(cut)[1].GetAttribute("aria-selected"));
        Assert.Equal("false", BodyRows(cut)[0].GetAttribute("aria-selected"));
    }

    // ---- Resize (§8.8), visibility (§8.9) ----

    [Fact]
    public void Section_8_8_Arrow_Keys_On_A_Focused_Resize_Handle_Adjust_The_Width()
    {
        var cut = Render(configure: p => p.Add(x => x.Labels, Labels));
        var handle = () => cut.Find("[role='separator']");
        Assert.Equal("120", handle().GetAttribute("aria-valuenow"));
        handle().KeyDown(Key("ArrowRight"));
        Assert.Equal("136", handle().GetAttribute("aria-valuenow"));
        handle().KeyDown(Key("ArrowLeft"));
        handle().KeyDown(Key("ArrowLeft"));
        Assert.Equal("104", handle().GetAttribute("aria-valuenow"));
        Assert.Contains("width:104px", cut.Find(".data-table-head .data-table-th[data-col='0']").GetAttribute("style"));
    }

    [Fact]
    public void Section_8_184_A_Width_The_Person_Chose_Is_Not_Squeezed_And_The_Authors_Stays_A_Preference()
    {
        var cut = Render(new[] { new DataGridColumn { Id = "name", Header = "Name", Resizable = true, Width = 120 } });
        string Styles(string part) => cut.Find($"{part}[data-col='0']").GetAttribute("style") ?? "";
        Assert.DoesNotContain("min-width", Styles(".data-table-th") + Styles(".data-table-body [data-row='0']"));
        cut.Find("[role='separator']").KeyDown(Key("ArrowRight"));
        Assert.Contains("min-width:136px", Styles(".data-table-th"));
        Assert.Contains("min-width:136px", Styles(".data-table-body [data-row='0']"));
    }

    [Theory]
    [InlineData(47, "ArrowLeft", "40")]
    [InlineData(int.MaxValue - 5, "ArrowRight", "2147483647")]
    public void Keyboard_Resize_Clamps_At_The_Width_Boundaries(int initial, string key, string expected)
    {
        var cut = Render(new[] { new DataGridColumn { Id = "name", Header = "Name", Width = initial, Resizable = true } });
        cut.Find("[role='separator']").KeyDown(Key(key));
        Assert.Equal(expected, cut.Find("[role='separator']").GetAttribute("aria-valuenow"));
        Assert.Contains($"width:{expected}px", cut.Find(".data-table-head .data-table-th").GetAttribute("style"));
    }

    [Theory]
    [InlineData("ArrowLeft", "136")]
    [InlineData("ArrowRight", "104")]
    public void RtlResizeUsesTheCurrentDirectionOnEachArrowPress(string key, string expected)
    {
        var cut = Render(configure: p => p.Add(x => x.Direction, "RTL"));
        cut.Find("[role='separator']").KeyDown(Key(key));
        Assert.Equal(expected, cut.Find("[role='separator']").GetAttribute("aria-valuenow"));
        cut.Render(p => p.Add(x => x.Direction, "ltr"));
        cut.Find("[role='separator']").KeyDown(Key(key));
        Assert.Equal("120", cut.Find("[role='separator']").GetAttribute("aria-valuenow"));
    }

    [Fact]
    public void Resizing_A_Pinned_Column_Can_Carry_The_Combined_Offset_Past_Int_MaxValue()
    {
        var cut = Render(new[]
        {
            new DataGridColumn { Id = "a", Header = "A", Pinned = DataGridPinned.Start, Width = int.MaxValue - 50 },
            new DataGridColumn { Id = "b", Header = "B", Pinned = DataGridPinned.Start, Width = 50, Resizable = true },
            new DataGridColumn { Id = "c", Header = "C", Pinned = DataGridPinned.Start },
        });
        cut.Find("[role='separator']").KeyDown(Key("ArrowRight"));
        var last = cut.FindAll(".data-table-head .data-table-th")[2];
        Assert.Contains("--data-grid-pinned-offset:2147483663px", last.GetAttribute("style"));
    }

    [Fact]
    public void Section_8_23_The_Resize_Handle_Exposes_Its_Minimum_Width()
    {
        var cut = Render(configure: p => p.Add(x => x.Labels, Labels));
        Assert.Equal("40", cut.Find("[role='separator']").GetAttribute("aria-valuemin"));
        Assert.Equal("Resize Name", cut.Find("[role='separator']").GetAttribute("aria-label"));
    }

    [Fact]
    public void Section_8_9_Hiding_A_Column_Removes_Its_Header_And_Every_Cell()
    {
        var cut = Render(configure: p => p.Add(x => x.Labels, Labels));
        cut.Find("input[type='checkbox']").Change(false);
        Assert.Single(cut.FindAll(".data-table-head .data-table-th"));
        Assert.All(BodyRows(cut), r => Assert.Single(r.QuerySelectorAll(".data-table-td")));
    }

    // ---- Pagination (§8.10, §8.21, §8.22) ----

    private static IReadOnlyList<DataGridRow> ManyRows(int n) => Enumerable.Range(0, n).Select(i => R(("name", $"Row {i:D2}"), ("email", $"r{i}@x"))).ToList();

    [Fact]
    public void Section_8_10_PageSize_Renders_A_Pagination_Footer_And_Slices_The_Rows()
    {
        var cut = Render(rows: ManyRows(5), configure: p =>
        {
            p.Add(x => x.PageSize, 2);
            p.Add(x => x.Labels, Labels);
        });
        Assert.Equal(2, BodyRows(cut).Count);
        Assert.Equal("Page 1 of 3 (5)", Text(cut.Find(".data-grid-page-status")));
        Assert.True(cut.Find(".data-grid-page-previous").HasAttribute("disabled"));
        cut.Find(".data-grid-page-next").Click();
        Assert.Equal("Row 02", Text(DataCell(cut, 0, 0)));
        cut.Find(".data-grid-page-next").Click();
        Assert.Single(BodyRows(cut));
        Assert.True(cut.Find(".data-grid-page-next").HasAttribute("disabled"));
    }

    [Fact]
    public void Section_8_21_A_Paginated_Grid_Exposes_AriaRowcount_And_RowIndex()
    {
        var cut = Render(rows: ManyRows(5), configure: p => p.Add(x => x.PageSize, 2));
        Assert.Equal("6", cut.Find("table").GetAttribute("aria-rowcount"));
        Assert.Equal("1", cut.Find(".data-table-head .data-table-row").GetAttribute("aria-rowindex"));
        Assert.Equal("2", BodyRows(cut)[0].GetAttribute("aria-rowindex"));
    }

    [Fact]
    public void Section_8_22_Changing_Page_Announces()
    {
        var cut = Render(rows: ManyRows(5), configure: p =>
        {
            p.Add(x => x.PageSize, 2);
            p.Add(x => x.Labels, Labels);
        });
        cut.Find(".data-grid-page-next").Click();
        Assert.Equal("Page 2 of 3", Status(cut));
    }

    [Fact]
    public void Section_8_10_Filtering_Resets_To_Page_One()
    {
        var cut = Render(rows: ManyRows(6), configure: p =>
        {
            p.Add(x => x.PageSize, 2);
            p.Add(x => x.Labels, Labels);
            p.Add(x => x.Page, 3);
        });
        cut.Find(".data-grid-search").Input("Row 0");
        Assert.Equal("Page 1 of 3 (6)", Text(cut.Find(".data-grid-page-status")));
    }

    // ---- Roving-tabindex keyboard navigation (§8.11, §8.12, §8.20) ----

    [Fact]
    public void Section_8_11_Exactly_One_Cell_Carries_Tabindex_0_And_Arrows_Move_It_And_Clamp()
    {
        var cut = Render();
        Assert.Single(Tabbable(cut));
        Assert.Equal("-1", Tabbable(cut)[0].GetAttribute("data-row"));
        var start = Tabbable(cut)[0];
        Press(start, "ArrowDown");
        Assert.Equal("0", Tabbable(cut).Single().GetAttribute("data-row"));
        Press(Tabbable(cut).Single(), "ArrowRight");
        Assert.Equal("1", Tabbable(cut).Single().GetAttribute("data-col"));
        Press(Tabbable(cut).Single(), "ArrowRight");
        Assert.Equal("1", Tabbable(cut).Single().GetAttribute("data-col"));
        Press(Tabbable(cut).Single(), "ArrowUp");
        Press(Tabbable(cut).Single(), "ArrowUp");
        Assert.Equal("-1", Tabbable(cut).Single().GetAttribute("data-row"));
    }

    [Fact]
    public void Section_8_12_Home_End_And_Ctrl_Home_End_Jump()
    {
        var cut = Render();
        Press(Tabbable(cut)[0], "ArrowDown");
        Press(Tabbable(cut).Single(), "End");
        Assert.Equal("1", Tabbable(cut).Single().GetAttribute("data-col"));
        Press(Tabbable(cut).Single(), "Home");
        Assert.Equal("0", Tabbable(cut).Single().GetAttribute("data-col"));
        Press(Tabbable(cut).Single(), "End", ctrl: true);
        Assert.Equal("1", Tabbable(cut).Single().GetAttribute("data-row"));
        Press(Tabbable(cut).Single(), "Home", ctrl: true);
        Assert.Equal("-1", Tabbable(cut).Single().GetAttribute("data-row"));
    }

    [Fact]
    public void Section_8_12_Enter_On_A_Sortable_Header_Sorts_And_Space_On_A_Row_Selects_It()
    {
        var cut = Render(configure: p =>
        {
            p.Add(x => x.SelectionMode, DataGridSelectionMode.Single);
            p.Add(x => x.Labels, Labels);
        });
        Press(Tabbable(cut).Single(), "ArrowRight");
        Press(Tabbable(cut).Single(), "Enter");
        Assert.Equal("Name sorted ascending", Status(cut));
        Press(Tabbable(cut).Single(), "ArrowLeft");
        Press(Tabbable(cut).Single(), "ArrowDown");
        Press(Tabbable(cut).Single(), " ");
        Assert.True(cut.FindAll(".data-table-body input[type='radio']")[0].HasAttribute("checked"));
    }

    [Fact]
    public void Section_8_20_Pointer_Focus_On_A_Cell_Moves_The_Roving_Position_There()
    {
        var cut = Render();
        DataCell(cut, 1, 1).FocusIn(new FocusEventArgs());
        Assert.Equal("1", Tabbable(cut).Single().GetAttribute("data-row"));
        Assert.Equal("1", Tabbable(cut).Single().GetAttribute("data-col"));
    }

    [Fact]
    public void Section_8_20_Filtering_Away_The_Focused_Row_Leaves_Exactly_One_Tabbable_Cell()
    {
        var cut = Render(configure: p => p.Add(x => x.Labels, Labels));
        DataCell(cut, 1, 0).FocusIn(new FocusEventArgs());
        cut.Find(".data-grid-search").Input("bob");
        Assert.Single(Tabbable(cut));
    }

    [Fact]
    public void Section_8_20_Hiding_The_Focused_Column_Leaves_Exactly_One_Tabbable_Cell()
    {
        var cut = Render(configure: p => p.Add(x => x.Labels, Labels));
        DataCell(cut, 0, 1).FocusIn(new FocusEventArgs());
        cut.Find("input[type='checkbox']").Change(false);
        Assert.Single(Tabbable(cut));
    }

    // ---- Persistence (§8.14) ----

    [Fact]
    public void Section_8_14_StorageKey_Persists_Widths_Hidden_Columns_And_Sort_Never_Rows_Or_Selection()
    {
        var cut = Render(configure: p =>
        {
            p.Add(x => x.StorageKey, "lily-dg-1");
            p.Add(x => x.Labels, Labels);
            p.Add(x => x.SelectionMode, DataGridSelectionMode.Single);
        });
        cut.Find(".data-grid-sort-button").Click();
        cut.Find("[role='separator']").KeyDown(Key("ArrowRight"));
        Assert.NotEmpty(Writes);
        var last = Writes.Last();
        Assert.Contains("columnWidths", last);
        Assert.Contains("ascending", last);
        Assert.DoesNotContain("selected", last);
        Assert.DoesNotContain("bob@example.com", last);
    }

    /// <summary>What was saved, oldest first: the key, then the view.</summary>
    private List<string> Writes => Dom.Invocations["writeStorage"].Select(i => string.Join(" ", i.Arguments)).ToList();

    private static readonly IReadOnlyList<DataGridColumn> MoneyColumns = new[]
    {
        new DataGridColumn { Id = "name", Header = "Name", Filterable = true },
        new DataGridColumn { Id = "amount", Header = "Amount", Type = DataGridCellType.Number },
    };

    private static readonly IReadOnlyList<DataGridRow> Money = new[]
    {
        R(("name", "a"), ("amount", 10)),
        R(("name", "ab"), ("amount", 20)),
        R(("name", "abc"), ("amount", null)),
        R(("name", "abcd"), ("amount", "")),
        R(("name", "z"), ("amount", 1000)),
    };

    [Fact]
    public void The_Footers_Total_Covers_Every_Filtered_Row_Not_Only_The_Current_Page()
    {
        RenderFragment<DataGridFooterContext> footer = ctx => b =>
        {
            b.OpenElement(0, "tr");
            b.OpenElement(1, "td"); b.AddAttribute(2, "class", "f-page"); b.AddContent(3, ctx.Rows.Count); b.CloseElement();
            b.OpenElement(4, "td"); b.AddAttribute(5, "class", "f-all"); b.AddContent(6, ctx.AllRows!.Count); b.CloseElement();
            b.OpenElement(7, "td"); b.AddAttribute(8, "class", "f-sum"); b.AddContent(9, ctx.Total("amount", DataGridAggregate.Sum)); b.CloseElement();
            b.CloseElement();
        };
        var cut = Render(MoneyColumns, Money, p =>
        {
            p.Add(x => x.PageSize, 2);
            p.Add(x => x.Footer, footer);
            p.Add(x => x.Filter, "a");
            p.Add(x => x.Labels, new DataGridLabels { Pagination = "Pages", PageStatus = (a, b, c) => $"{a}/{b}" });
        });
        Assert.Equal("2", cut.Find(".f-page").TextContent);
        Assert.Equal("4", cut.Find(".f-all").TextContent);
        Assert.Equal("30", cut.Find(".f-sum").TextContent);
    }

    [Fact]
    public void A_Pinned_Column_Gets_Pinned_Offset_From_The_Widths_Of_The_Pinned_Columns_Before_It()
    {
        var cols = new[]
        {
            new DataGridColumn { Id = "a", Header = "A", Pinned = DataGridPinned.Start, Width = 100 },
            new DataGridColumn { Id = "b", Header = "B", Pinned = DataGridPinned.Start, Width = 50 },
            new DataGridColumn { Id = "c", Header = "C" },
        };
        var cut = Render(cols, new[] { R(("a", 1), ("b", 2), ("c", 3)) });
        var ths = cut.FindAll("thead th");
        Assert.Contains("--data-grid-pinned-offset:0px", ths[0].GetAttribute("style"));
        Assert.Contains("--data-grid-pinned-offset:100px", ths[1].GetAttribute("style"));
        Assert.DoesNotContain("--data-grid-pinned-offset", ths[2].GetAttribute("style") ?? "");
    }

    [Fact]
    public void StorageKey_Remembers_The_Column_Order()
    {
        Render(configure: p =>
        {
            p.Add(x => x.StorageKey, "lily-dg-order");
            p.Add(x => x.ColumnOrder, new[] { "email", "name" });
        });
        Assert.Contains("columnOrder", Writes.Last());
        Assert.Contains("email", Writes.Last());

        Dom.Setup<string?>("readStorage", _ => true).SetResult("{\"columnOrder\":[\"email\",\"name\"]}");
        var restored = Render(configure: p => p.Add(x => x.StorageKey, "lily-dg-order"));
        Assert.Equal("bob@example.com", Text(BodyRows(restored)[0].QuerySelectorAll(".data-table-td")[0]));
    }

    [Fact]
    public void P98_T16_A_New_StorageKey_Loads_The_View_Saved_Under_It_And_Writes_Over_Neither()
    {
        Dom.Setup<string?>("readStorage", "lily-key-b")
            .SetResult("""{"version":1,"columnWidths":{"name":200},"columnOrder":["email","name"]}""");
        var cut = Render(configure: p => p.Add(x => x.StorageKey, "lily-key-a"));
        string FirstCell() => Text(BodyRows(cut)[0].QuerySelectorAll(".data-table-td")[0]);
        Assert.Equal("Bob", FirstCell());

        cut.Render(p => p.Add(x => x.StorageKey, "lily-key-b"));
        Assert.Equal("bob@example.com", FirstCell());
        Assert.All(Writes.Where(w => w.Contains("lily-key-b")), w => Assert.Contains("200", w));
        Assert.All(Writes.Where(w => w.Contains("lily-key-a")), w => Assert.DoesNotContain("200", w));

        // Nothing is saved under this one, so the view on screen stays and is saved.
        cut.Render(p => p.Add(x => x.StorageKey, "lily-key-c"));
        Assert.Equal("bob@example.com", FirstCell());
        Assert.Contains("lily-key-c", Writes.Last());
        Assert.Contains("200", Writes.Last());
    }

    // The saved view is read after the first render; what the person changes before the read comes back stays (P108-T1).
    // The saved text names a column that is gone, so OnViewRestore reports it: that is how the test knows the read was used.
    private async Task<IRenderedComponent<DataGrid>> ChangeWhileReading(System.Action<IRenderedComponent<DataGrid>> change, string saved)
    {
        DefaultWaitTimeout = System.TimeSpan.FromSeconds(60); // bUnit fails a pending read after 1s, under a cold first test
        var read = Dom.Setup<string?>("readStorage", _ => true);
        var used = new TaskCompletionSource();
        var cut = Render(configure: p => p
            .Add(x => x.StorageKey, "lily-dg-early")
            .Add(x => x.Labels, Labels)
            .Add(x => x.OnViewRestore, (DataGridViewStateReport _) => used.TrySetResult()));
        change(cut);
        read.SetResult(saved);
        await used.Task.WaitAsync(System.TimeSpan.FromSeconds(30));
        await cut.InvokeAsync(() => { }); // queued behind the rest of the restore
        return cut;
    }

    [Fact]
    public async Task A_Sort_Chosen_While_The_Saved_View_Is_Read_Stands_And_The_Rest_Is_Restored()
    {
        var cut = await ChangeWhileReading(
            c => c.Find(".data-grid-sort-button").Click(),
            """{"version":1,"columnWidths":{"name":200,"gone":1},"sort":{"columnId":"name","direction":"descending"}}""");
        Assert.Equal("ascending", cut.Find(".data-table-head .data-table-th[data-col='0']").GetAttribute("aria-sort"));
        Assert.Equal("alice@example.com", Text(BodyRows(cut)[0].QuerySelectorAll(".data-table-td")[1]));
        Assert.Contains("200px", cut.Markup);
        Assert.Contains("ascending", Writes.Last());
        Assert.All(Writes, w => Assert.Contains("\"name\":200", w)); // nothing is saved over the view before it is read
    }

    [Fact]
    public async Task A_Column_Hidden_While_The_Saved_View_Is_Read_Stays_Hidden()
    {
        var cut = await ChangeWhileReading(
            c => c.Find(".data-grid-column-visibility input").Change(false),
            """{"version":1,"columnWidths":{"gone":1},"hiddenColumnIds":[]}""");
        Assert.False(cut.Find(".data-grid-column-visibility input").HasAttribute("checked"));
        Assert.DoesNotContain("bob@example.com", cut.Markup);
        Assert.Contains("\"hiddenColumnIds\":[\"email\"]", Writes.Last());
    }

    [Fact]
    public async Task A_Column_Resized_While_The_Saved_View_Is_Read_Keeps_Its_Width()
    {
        var cut = await ChangeWhileReading(
            c => c.Find(".data-grid-resize-handle").KeyDown("ArrowRight"),
            """{"version":1,"columnWidths":{"name":400,"gone":1}}""");
        Assert.Equal("136", cut.Find(".data-grid-resize-handle").GetAttribute("aria-valuenow"));
        Assert.Contains("\"name\":136", Writes.Last());
    }

    [Fact]
    public async Task A_Column_Moved_While_The_Saved_View_Is_Read_Stays_Moved()
    {
        var read = Dom.Setup<string?>("readStorage", _ => true);
        DefaultWaitTimeout = System.TimeSpan.FromSeconds(60);
        var used = new TaskCompletionSource();
        var cut = Render(MovableColumns, Rows3, p => p
            .Add(x => x.StorageKey, "lily-dg-early-order")
            .Add(x => x.OnViewRestore, (DataGridViewStateReport _) => used.TrySetResult()));
        cut.Find(".data-table-head .data-table-th[data-col='1']").DragStart();
        cut.Find(".data-table-head .data-table-th[data-col='0']").Drop();
        read.SetResult("""{"version":1,"columnWidths":{"gone":1},"columnOrder":["c","a","b"]}""");
        await used.Task.WaitAsync(System.TimeSpan.FromSeconds(30));
        await cut.InvokeAsync(() => { });
        Assert.Equal("b1", Text(BodyRows(cut)[0].QuerySelectorAll(".data-table-td")[0]));
        Assert.Contains("\"columnOrder\":[\"b\",\"a\",\"c\"]", Writes.Last());
    }

    // Only a missing page is ignored (P108-T14): a script that cannot run, or an error in the app's handler, reaches the app.
    [Fact]
    public void A_Saved_View_That_Cannot_Be_Read_Reaches_The_App()
    {
        Dom.Setup<string?>("readStorage", _ => true).SetException(new Microsoft.JSInterop.JSException("404"));
        Assert.Throws<Microsoft.JSInterop.JSException>(() => Render(configure: p => p.Add(x => x.StorageKey, "lily-dg-broken")));
    }

    [Fact]
    public void A_Saved_View_That_Cannot_Be_Written_Reaches_The_App()
    {
        Dom.SetupVoid("writeStorage", _ => true).SetException(new Microsoft.JSInterop.JSException("404"));
        Assert.Throws<Microsoft.JSInterop.JSException>(() => Render(configure: p => p.Add(x => x.StorageKey, "lily-dg-broken")));
    }

    [Fact]
    public void An_Error_In_OnViewRestore_Reaches_The_App()
    {
        Dom.Setup<string?>("readStorage", _ => true).SetResult("""{"version":1,"columnWidths":{"gone":1}}""");
        Assert.Throws<System.InvalidCastException>(() => Render(configure: p => p
            .Add(x => x.StorageKey, "lily-dg-broken")
            .Add(x => x.OnViewRestore, (DataGridViewStateReport _) => throw new System.InvalidCastException("the app's own"))));
    }

    // A view read for a key that has since been replaced is not put on screen (P108-T10). Saved under "a": email first.
    private const string EmailFirst = """{"version":1,"columnWidths":{"gone":1},"columnOrder":["email","name"]}""";

    [Fact]
    public async Task A_View_Read_For_A_Key_Since_Replaced_Is_Not_Applied()
    {
        DefaultWaitTimeout = System.TimeSpan.FromSeconds(60);
        var first = Dom.Setup<string?>("readStorage", "lily-dg-a");
        Dom.Setup<string?>("readStorage", "lily-dg-b").SetResult(null);
        var cut = Render(configure: p => p.Add(x => x.StorageKey, "lily-dg-a"));
        cut.Render(p => p.Add(x => x.StorageKey, "lily-dg-b"));
        await cut.InvokeAsync(() => first.SetResult(EmailFirst));
        await cut.InvokeAsync(() => { });
        Assert.Equal("Bob", Text(BodyRows(cut)[0].QuerySelectorAll(".data-table-td")[0]));
        Assert.DoesNotContain(Writes, w => w.Contains("\"email\",\"name\""));
    }

    [Fact]
    public async Task A_Key_Replaced_While_OnViewRestore_Runs_Keeps_The_New_Keys_View()
    {
        DefaultWaitTimeout = System.TimeSpan.FromSeconds(60);
        Dom.Setup<string?>("readStorage", "lily-dg-a").SetResult(EmailFirst);
        Dom.Setup<string?>("readStorage", "lily-dg-b").SetResult(null);
        var handled = new TaskCompletionSource();
        var cut = Render(configure: p => p
            .Add(x => x.StorageKey, "lily-dg-a")
            .Add(x => x.OnViewRestore, (DataGridViewStateReport _) => handled.Task));
        cut.Render(p => p.Add(x => x.StorageKey, "lily-dg-b"));
        await cut.InvokeAsync(() => handled.SetResult());
        await cut.InvokeAsync(() => { });
        Assert.Equal("Bob", Text(BodyRows(cut)[0].QuerySelectorAll(".data-table-td")[0]));
        Assert.DoesNotContain(Writes, w => w.Contains("\"email\",\"name\""));
    }

    [Fact]
    public void Taking_Away_The_StorageKey_Stops_Saving()
    {
        var cut = Render(configure: p => p.Add(x => x.StorageKey, "lily-dg-off"));
        var saved = Writes.Count;
        cut.Render(p => p.Add(x => x.StorageKey, (string?)null));
        cut.Find(".data-grid-sort-button").Click();
        Assert.Equal(saved, Writes.Count);
    }

    [Fact]
    public void A_Resize_Handle_Leaves_Other_Keys_Alone()
    {
        var cut = Render(configure: p => p.Add(x => x.Labels, Labels));
        var width = cut.Find(".data-grid-resize-handle").GetAttribute("aria-valuenow");
        cut.Find(".data-grid-resize-handle").KeyDown("ArrowDown");
        Assert.Equal(width, cut.Find(".data-grid-resize-handle").GetAttribute("aria-valuenow"));
    }

    [Fact]
    public void P80_T5_A_Removed_Column_And_A_Bad_Width_Are_Dropped_And_The_Rest_Kept()
    {
        Dom.Setup<string?>("readStorage", _ => true)
            .SetResult("""{"columnWidths":{"name":"wide","email":150,"gone":300},"hiddenColumnIds":["gone"],"sort":{"columnId":"gone","direction":"ascending"},"columnOrder":["email","name"]}""");
        var cut = Render(configure: p => p.Add(x => x.StorageKey, "lily-p80-t5"));
        Assert.Equal("bob@example.com", Text(BodyRows(cut)[0].QuerySelectorAll(".data-table-td")[0]));
        Assert.Contains("150px", cut.Markup);
        Assert.DoesNotContain("gone", Writes.Last());
        Assert.Contains("version", Writes.Last());
    }

    [Fact]
    public void P80_T5_Unreadable_Saved_Text_Is_Ignored()
    {
        Dom.Setup<string?>("readStorage", _ => true).SetResult("{ not json");
        var cut = Render(configure: p => p.Add(x => x.StorageKey, "lily-p80-t5"));
        Assert.Equal("Bob", Text(BodyRows(cut)[0].QuerySelectorAll(".data-table-td")[0]));
    }

    [Fact]
    public void P80_T5_An_Old_Shape_Goes_Through_StorageUpgrade()
    {
        Dom.Setup<string?>("readStorage", _ => true).SetResult("""{"order":["email","name"]}""");
        var versions = new List<int>();
        var cut = Render(configure: p =>
        {
            p.Add(x => x.StorageKey, "lily-p80-t5");
            p.Add(x => x.StorageUpgrade, (System.Text.Json.Nodes.JsonObject saved, int version) =>
            {
                versions.Add(version);
                return (System.Text.Json.Nodes.JsonNode?)new System.Text.Json.Nodes.JsonObject { ["columnOrder"] = saved["order"]?.DeepClone() };
            });
        });
        Assert.Equal(new[] { 0 }, versions);
        Assert.Equal("bob@example.com", Text(BodyRows(cut)[0].QuerySelectorAll(".data-table-td")[0]));
    }

    [Fact]
    public void Section_8_14_With_No_StorageKey_Nothing_Is_Written()
    {
        var cut = Render(configure: p => p.Add(x => x.Labels, Labels));
        cut.Find(".data-grid-sort-button").Click();
        Assert.DoesNotContain(Dom.Invocations, i => i.Identifier is "readStorage" or "writeStorage");
    }

    // ---- Row identity (§8.17) ----

    [Fact]
    public void Section_8_17_Default_Ids_Come_From_The_Rows_Position_So_Page_Two_Does_Not_Reuse_Page_One()
    {
        IReadOnlyList<string> selected = new List<string>();
        var cut = Render(rows: ManyRows(4), configure: p =>
        {
            p.Add(x => x.PageSize, 2);
            p.Add(x => x.SelectionMode, DataGridSelectionMode.Single);
            p.Add(x => x.SelectedChanged, EventCallback.Factory.Create<IReadOnlyList<string>>(this, v => selected = v));
            p.Add(x => x.Labels, Labels);
        });
        cut.Find(".data-grid-page-next").Click();
        cut.FindAll(".data-table-body input[type='radio']")[0].Click();
        Assert.Equal(new[] { "2" }, selected.ToArray());
    }

    [Fact]
    public void Section_8_17_A_Row_Keeps_Its_Id_When_Sorting_Moves_It()
    {
        IReadOnlyList<string> selected = new List<string>();
        var cut = Render(configure: p =>
        {
            p.Add(x => x.SelectionMode, DataGridSelectionMode.Single);
            p.Add(x => x.SelectedChanged, EventCallback.Factory.Create<IReadOnlyList<string>>(this, v => selected = v));
            p.Add(x => x.Sort, new DataGridSort("name", DataGridSortDirection.Ascending));
        });
        cut.FindAll(".data-table-body input[type='radio']")[0].Click();
        Assert.Equal(new[] { "1" }, selected.ToArray()); // Alice is second in `rows`
    }

    [Fact]
    public void Section_8_17_A_Custom_RowId_Is_Used()
    {
        IReadOnlyList<string> selected = new List<string>();
        var cut = Render(configure: p =>
        {
            p.Add(x => x.RowId, (row, _) => (string)row["email"]!);
            p.Add(x => x.SelectionMode, DataGridSelectionMode.Single);
            p.Add(x => x.SelectedChanged, EventCallback.Factory.Create<IReadOnlyList<string>>(this, v => selected = v));
        });
        cut.FindAll(".data-table-body input[type='radio']")[0].Click();
        Assert.Equal(new[] { "bob@example.com" }, selected.ToArray());
    }

    [Fact]
    public void Section_8_17_Replacing_Only_RowId_Updates_Selection()
    {
        IReadOnlyList<string> selected = Array.Empty<string>();
        var cut = Render(configure: p =>
        {
            p.Add(x => x.SelectionMode, DataGridSelectionMode.Single);
            p.Add(x => x.SelectedChanged, EventCallback.Factory.Create<IReadOnlyList<string>>(this, v => selected = v));
        });
        cut.Render(p => p.Add(x => x.RowId, (row, _) => (string)row["email"]!));
        cut.Find(".data-table-body input[type='radio']").Click();
        Assert.Equal(new[] { "bob@example.com" }, selected);
    }

    // ---- Hot path (§8.18) ----

    [Fact]
    public void Section_8_18_Sorting_And_Filtering_Read_Each_Cell_Once()
    {
        var reads = 0;
        var columns = new[] { new DataGridColumn { Id = "name", Header = "Name", Sortable = true, Accessor = row => { reads++; return row["name"]; } } };
        var cut = Render(columns, ManyRows(32), p => p.Add(x => x.Labels, Labels));
        reads = 0;
        cut.Find(".data-grid-sort-button").Click();
        cut.Find(".data-grid-search").Input("r");
        cut.Find(".data-grid-search").Input("ro");
        Assert.True(reads <= 32 * 2, $"read {reads} times");
    }

    // ---- Cell render fragment, header cell (§8.19, §8.30) ----

    [Fact]
    public void Section_8_19_A_Cell_Fragment_Renders_Each_Body_Cell_With_Value_Formatted_Text_And_Row()
    {
        var columns = new[]
        {
            new DataGridColumn { Id = "name", Header = "Name" },
            new DataGridColumn
            {
                Id = "email", Header = "Email", Format = (v, _) => ((string)v!).ToUpperInvariant(),
                Cell = ctx => builder => { builder.OpenElement(0, "a"); builder.AddAttribute(1, "class", "test-cell"); builder.AddAttribute(2, "href", $"mailto:{ctx.Value}"); builder.AddContent(3, $"{ctx.Formatted} ({ctx.Row["name"]})"); builder.CloseElement(); },
            },
        };
        var cut = Render(columns);
        var links = cut.FindAll(".test-cell");
        Assert.Equal(2, links.Count);
        Assert.Equal("mailto:bob@example.com", links[0].GetAttribute("href"));
        Assert.Equal("BOB@EXAMPLE.COM (Bob)", links[0].TextContent);
    }

    [Fact]
    public void Section_8_30_HeaderCell_Replaces_The_Header_Text_Inside_The_Sort_Button()
    {
        var columns = new[]
        {
            new DataGridColumn
            {
                Id = "name", Header = "Name", Sortable = true, Hidable = true,
                HeaderCell = column => builder => { builder.OpenElement(0, "span"); builder.AddAttribute(1, "class", "h-icon"); builder.AddContent(2, $"★ {column.Header}"); builder.CloseElement(); },
            },
        };
        var cut = Render(columns, configure: p => p.Add(x => x.Labels, Labels));
        Assert.Equal("★ Name", cut.Find(".data-grid-sort-button .h-icon").TextContent);
        Assert.NotNull(cut.Find("input[type='checkbox']"));
    }

    // ---- Row header, cell hooks (§8.28, §8.29) ----

    [Fact]
    public void Section_8_28_A_RowHeader_Column_Renders_Th_Scope_Row_In_The_Body()
    {
        var columns = new[] { new DataGridColumn { Id = "name", Header = "Name", RowHeader = true }, Columns[1] };
        var cut = Render(columns);
        var th = cut.Find(".data-table-body th");
        Assert.Equal("row", th.GetAttribute("scope"));
        Assert.Equal("rowheader", th.GetAttribute("role"));
    }

    [Fact]
    public void Section_8_29_Align_CellClass_And_CellAttrs_Land_On_The_Cell()
    {
        var columns = new[]
        {
            new DataGridColumn
            {
                Id = "name", Header = "Name", Align = DataGridAlign.End, CellClass = _ => "mine",
                CellAttrs = ctx => new Dictionary<string, object> { ["data-name"] = (string)ctx.Value! },
            },
        };
        var cut = Render(columns);
        var cell = DataCell(cut, 0, 0);
        Assert.Equal("end", cell.GetAttribute("data-align"));
        Assert.Contains("text-align:end", cell.GetAttribute("style"));
        Assert.Contains("mine", cell.GetAttribute("class"));
        Assert.Equal("Bob", cell.GetAttribute("data-name"));
    }

    // ---- Table mode (§8.27), empty / footer / busy (§8.31, §8.32), scroll region (§8.33) ----

    [Fact]
    public void Section_8_27_Table_Mode_Is_A_Plain_Table_With_No_Roving_Tab_Stop()
    {
        var cut = Render(configure: p =>
        {
            p.Add(x => x.Mode, DataGridMode.Table);
            p.Add(x => x.Labels, Labels);
        });
        Assert.Equal("table", cut.Find("table").GetAttribute("role"));
        Assert.All(cut.FindAll(".data-table-body .data-table-td"), c => { Assert.Equal("cell", c.GetAttribute("role")); Assert.False(c.HasAttribute("tabindex")); });
        Assert.False(cut.Find(".data-grid-sort-button").HasAttribute("tabindex"));
    }

    [Fact]
    public void Section_8_31_With_Nothing_To_Show_An_Empty_Fragment_Fills_One_Cell_Spanning_Every_Column()
    {
        RenderFragment empty = b => { b.OpenElement(0, "span"); b.AddAttribute(1, "class", "e-text"); b.AddContent(2, "Nobody here"); b.CloseElement(); };
        var cut = Render(rows: Array.Empty<DataGridRow>(), configure: p => p.Add(x => x.Empty, empty));
        var cell = cut.Find(".data-grid-empty");
        Assert.Equal("2", cell.GetAttribute("colspan"));
        Assert.Equal("Nobody here", cell.QuerySelector(".e-text")!.TextContent);
        Assert.Empty(Render(rows: Array.Empty<DataGridRow>()).FindAll(".data-grid-empty"));
    }

    [Fact]
    public void Section_8_156_Failed_Replaces_Every_Row_And_Empty_In_One_Alert()
    {
        RenderFragment empty = b => b.AddContent(0, "Nobody here");
        RenderFragment failed = b => b.AddContent(0, "Not loaded");
        foreach (var rows in new[] { Array.Empty<DataGridRow>(), Rows })
        {
            var cut = Render(rows: rows, configure: p => { p.Add(x => x.Empty, empty); p.Add(x => x.Failed, failed); p.Add(x => x.PageSize, 1); p.Add(x => x.Labels, Labels); });
            Assert.Single(cut.FindAll(".data-table-body .data-table-row"));
            Assert.Equal("Not loaded", cut.Find(".data-grid-failed [role=alert]").TextContent);
            Assert.Empty(cut.FindAll(".data-grid-empty"));
            Assert.True(cut.Find("table").HasAttribute("data-failed"));
            Assert.Equal("1", cut.Find("table").GetAttribute("aria-rowcount"));
            cut.Render(p => p.Add(x => x.Failed, (RenderFragment?)null));
            Assert.Empty(cut.FindAll("[role=alert]"));
            Assert.False(cut.Find("table").HasAttribute("data-failed"));
        }
    }

    [Fact]
    public void Section_8_169_A_Grid_That_Failed_Keeps_One_Tab_Stop_On_Its_Header_Row()
    {
        var cut = Render(configure: p => p.Add(x => x.Failed, (RenderFragment)(b => b.AddContent(0, "Not loaded"))));
        Press(Tabbable(cut).Single(), "ArrowDown");
        Assert.Equal("TH", Tabbable(cut).Single().TagName);
    }

    [Fact]
    public void Section_8_32_A_Footer_Renders_In_A_Tfoot_And_Busy_Sets_AriaBusy()
    {
        RenderFragment<DataGridFooterContext> footer = ctx => b => { b.OpenElement(0, "tr"); b.AddAttribute(1, "class", "f-row"); b.OpenElement(2, "td"); b.AddContent(3, $"{ctx.Rows.Count} rows"); b.CloseElement(); b.CloseElement(); };
        var cut = Render(configure: p =>
        {
            p.Add(x => x.Footer, footer);
            p.Add(x => x.Busy, true);
        });
        Assert.Equal("2 rows", cut.Find("tfoot .f-row").TextContent);
        Assert.Equal("true", cut.Find("table").GetAttribute("aria-busy"));
    }

    [Fact]
    public void Section_8_33_The_Table_Sits_In_A_Named_Scroll_Region_Only_In_Table_Mode_Is_It_A_Tab_Stop()
    {
        var cut = Render();
        var region = cut.Find(".data-grid-scroll");
        Assert.Equal("region", region.GetAttribute("role"));
        Assert.Equal("Users", region.GetAttribute("aria-label"));
        Assert.False(region.HasAttribute("tabindex"));
        var table = Render(configure: p => p.Add(x => x.Mode, DataGridMode.Table));
        Assert.Equal("0", table.Find(".data-grid-scroll").GetAttribute("tabindex"));
        var bare = Render(configure: p => p.Add(x => x.Scroll, false));
        Assert.Empty(bare.FindAll(".data-grid-scroll"));
        Assert.NotNull(bare.Find("table"));
    }

    // ---- Row activation (§8.34) ----

    [Fact]
    public void Section_8_34_Enter_On_A_Body_Cell_And_A_Click_Activate_The_Row()
    {
        var activated = new List<string>();
        var cut = Render(configure: p => p.Add(x => x.OnRowActivate, EventCallback.Factory.Create<(DataGridRow Row, string Id)>(this, a => activated.Add(a.Id))));
        DataCell(cut, 1, 0).FocusIn(new FocusEventArgs());
        Press(Tabbable(cut).Single(), "Enter");
        Assert.Equal(new[] { "1" }, activated);
    }

    [Fact]
    public void Section_8_34_Without_A_Listener_Enter_Does_Not_Activate()
    {
        var cut = Render(configure: p => p.Add(x => x.SelectionMode, DataGridSelectionMode.None));
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(Tabbable(cut).Single(), "Enter");
        Assert.Empty(cut.FindAll(".data-grid-cell-editor"));
    }

    // ---- Column reorder and pinning (§8.40–§8.46) ----

    private static readonly IReadOnlyList<DataGridColumn> MovableColumns = new[]
    {
        new DataGridColumn { Id = "a", Header = "A", Movable = true },
        new DataGridColumn { Id = "b", Header = "B", Movable = true },
        new DataGridColumn { Id = "c", Header = "C", Movable = true, Hidable = true },
    };

    private static readonly IReadOnlyList<DataGridRow> Rows3 = new[] { R(("a", "a1"), ("b", "b1"), ("c", "c1")) };

    [Theory]
    [InlineData("cancel")]
    [InlineData("lock source")]
    [InlineData("lock target")]
    public void ColumnDragRejectsCancelledAndLockedMoves(string action)
    {
        var orders = new List<IReadOnlyList<string>>();
        var cut = Render(MovableColumns, Rows3, p =>
            p.Add(x => x.ColumnOrderChanged, EventCallback.Factory.Create<IReadOnlyList<string>>(this, v => orders.Add(v))));
        IElement Header(int col) => cut.Find($".data-table-head .data-table-th[data-col='{col}']");
        Header(0).DragStart();
        if (action == "cancel") Header(0).DragEnd();
        else
        {
            var locked = action == "lock source" ? "a" : "b";
            cut.Render(p => p.Add(x => x.Columns, MovableColumns.Select(c => c with { Movable = c.Id != locked }).ToArray()));
        }
        Header(1).Drop();
        Assert.Empty(orders);
        cut.Render(p => p.Add(x => x.Columns, MovableColumns));
        Header(1).DragStart();
        Header(0).Drop();
        Header(2).Drop();
        Assert.Equal(new[] { "b", "a", "c" }, Assert.Single(orders));
    }

    [Fact]
    public void Section_8_41_Alt_ArrowRight_On_A_Movable_Header_Moves_The_Column_Reports_And_Announces()
    {
        IReadOnlyList<string> order = new List<string>();
        var cut = Render(MovableColumns, Rows3, p =>
        {
            p.Add(x => x.ColumnOrderChanged, EventCallback.Factory.Create<IReadOnlyList<string>>(this, v => order = v));
            p.Add(x => x.Labels, new DataGridLabels { ColumnMoveAnnouncement = (h, pos, n) => $"{h} is now column {pos} of {n}" });
        });
        Press(cut.Find(".data-table-head .data-table-th[data-col='0']"), "ArrowRight", alt: true);
        Assert.Equal(new[] { "b", "a", "c" }, order.ToArray());
        Assert.Equal(new[] { "B", "A", "C" }, cut.FindAll(".data-table-head .data-table-th").Select(Text).ToArray());
        Assert.Equal("A is now column 2 of 3", Status(cut));
        Assert.Equal("1", Tabbable(cut).Single().GetAttribute("data-col"));
    }

    [Fact]
    public void Section_8_174_A_Movable_Header_Says_Which_Keys_Move_It_In_Words_That_Are_Not_On_Screen()
    {
        var columns = new[] { MovableColumns[0], MovableColumns[1] with { Type = DataGridCellType.Rollup, Aggregate = DataGridAggregate.Sum }, new DataGridColumn { Id = "c", Header = "C" } };
        var labels = new DataGridLabels { ColumnMoveHint = "Alt and an arrow key", RollupDescription = _ => "A sum" };
        string[][] Described(IRenderedComponent<DataGrid> cut) => cut.FindAll(".data-table-head .data-table-th")
            .Select(th => (th.GetAttribute("aria-describedby") ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(id => Text(cut.Find("#" + id))).ToArray()).ToArray();
        var cut = Render(columns, Rows3, p => p.Add(x => x.Labels, labels));
        Assert.Equal(new[] { new[] { "Alt and an arrow key" }, new[] { "A sum", "Alt and an arrow key" }, Array.Empty<string>() }, Described(cut));
        Assert.True(cut.Find("#" + cut.Find(".data-table-th").GetAttribute("aria-describedby")).HasAttribute("hidden"));
        // The keys do nothing in a plain table, or with one column, so neither says they do.
        var table = Render(columns, Rows3, p => { p.Add(x => x.Labels, labels); p.Add(x => x.Mode, DataGridMode.Table); });
        Assert.Equal(new[] { Array.Empty<string>(), new[] { "A sum" }, Array.Empty<string>() }, Described(table));
        Assert.Equal(new[] { Array.Empty<string>() }, Described(Render(new[] { columns[0] }, Rows3, p => p.Add(x => x.Labels, labels))));
    }

    [Fact]
    public void Section_8_175_Alt_Arrow_At_Either_End_Says_That_The_Column_Cannot_Move_Further()
    {
        var cut = Render(MovableColumns, Rows3, p => p.Add(x => x.Labels, new DataGridLabels { ColumnMoveAnnouncement = (h, pos, n) => $"{h} is column {pos} of {n}", ColumnMoveBlocked = h => $"{h} is at the end" }));
        IElement Header() => cut.FindAll(".data-table-head .data-table-th").Single(th => Text(th) == "A");
        Press(Header(), "ArrowLeft", alt: true);
        Assert.Equal("A is at the end", Status(cut));
        foreach (var says in new[] { "A is column 2 of 3", "A is column 3 of 3", "A is at the end" })
        {
            Press(Header(), "ArrowRight", alt: true);
            Assert.Equal(says, Status(cut));
        }
    }

    [Fact]
    public void Section_8_42_A_NonMovable_Header_Ignores_Alt_Arrows()
    {
        var cut = Render(Columns, Rows, p => { });
        Press(cut.Find(".data-table-head .data-table-th[data-col='0']"), "ArrowRight", alt: true);
        Assert.Equal(new[] { "Name", "Email" }, cut.FindAll(".data-table-head .data-table-th").Select(Text).ToArray());
    }

    [Fact]
    public void Section_8_43_ColumnOrder_Seeds_The_Order_And_Unnamed_Columns_Follow()
    {
        var cut = Render(MovableColumns, Rows3, p => p.Add(x => x.ColumnOrder, new[] { "c", "a" }));
        Assert.Equal(new[] { "C", "A", "B" }, cut.FindAll(".data-table-head .data-table-th").Select(Text).ToArray());
    }

    [Fact]
    public void Section_8_44_Pinned_Columns_Mark_Header_And_Cells()
    {
        var columns = new[] { new DataGridColumn { Id = "a", Header = "A", Pinned = DataGridPinned.Start }, new DataGridColumn { Id = "b", Header = "B", Pinned = DataGridPinned.End } };
        var cut = Render(columns, new[] { R(("a", "x"), ("b", "y")) });
        Assert.Equal("start", cut.Find(".data-table-head .data-table-th[data-col='0']").GetAttribute("data-pinned"));
        Assert.Equal("end", DataCell(cut, 0, 1).GetAttribute("data-pinned"));
    }

    [Fact]
    public void Section_8_45_Hidden_Columns_Keep_Their_Place_When_Others_Move()
    {
        IReadOnlyList<string> order = new List<string>();
        var cut = Render(MovableColumns, Rows3, p =>
        {
            p.Add(x => x.Labels, Labels);
            p.Add(x => x.ColumnOrderChanged, EventCallback.Factory.Create<IReadOnlyList<string>>(this, v => order = v));
        });
        cut.Find("input[type='checkbox']").Change(false); // hide C
        cut.Find(".data-table-head .data-table-th[data-col='1']").FocusIn(new FocusEventArgs());
        Press(cut.Find(".data-table-head .data-table-th[data-col='1']"), "ArrowLeft", alt: true);
        Assert.Equal(new[] { "b", "a", "c" }, order.ToArray());
    }

    // ---- Cell editing (§8.47–§8.53) ----

    private static readonly IReadOnlyList<DataGridColumn> EditColumns = new[]
    {
        new DataGridColumn { Id = "name", Header = "Name", Editable = true },
        new DataGridColumn { Id = "age", Header = "Age", Editable = true, Editor = DataGridEditor.Number },
        new DataGridColumn { Id = "note", Header = "Note" },
    };

    private static readonly IReadOnlyList<DataGridRow> EditRows = new[] { R(("name", "Ann"), ("age", 30), ("note", "n")) };

    private IRenderedComponent<DataGrid> RenderEdit(List<DataGridCellEdit> edits, DataGridLabels? labels = null, IReadOnlyList<DataGridColumn>? columns = null, IReadOnlyList<DataGridRow>? rows = null)
        => Render(columns ?? EditColumns, rows ?? EditRows, p =>
        {
            p.Add(x => x.OnCellEdit, EventCallback.Factory.Create<DataGridCellEdit>(this, e => edits.Add(e)));
            if (labels is not null) p.Add(x => x.Labels, labels);
        });

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void Section_8_160_A_Lock_Or_Refresh_Stops_An_Edit_Before_Parsing(bool locked)
    {
        var edits = new List<DataGridCellEdit>();
        var parsed = false;
        var column = new DataGridColumn
        {
            Id = "dose",
            Header = "Dose",
            Editable = true,
            Editor = DataGridEditor.Number,
            Parse = (text, _) => { parsed = true; return int.Parse(text); }
        };
        var labels = new DataGridLabels { EditCancelAnnouncement = h => $"{h} cancelled" };
        var cut = RenderEdit(edits, labels, new[] { column }, new[] { R(("dose", 7)) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        if (locked)
        {
            cut.Find(".data-grid-cell-editor").Input("8");
            cut.Render(p => p.Add(x => x.Columns, new[] { column with { Editable = false } }));
            cut.Find(".data-grid-cell-editor").KeyDown(Key("Enter"));
        }
        else
        {
            cut.Render(p => p.Add(x => x.Rows, new[] { R(("dose", 9)) }));
            cut.Find(".data-grid-cell-editor").Blur();
        }
        Assert.False(parsed);
        Assert.Empty(edits);
        Assert.Empty(cut.FindAll(".data-grid-cell-editor"));
        Assert.Equal("Dose cancelled", Status(cut));
    }

    [Fact]
    public async Task Section_8_161_A_Person_Lookup_Cannot_Replace_A_Refresh()
    {
        var edits = new List<DataGridCellEdit>();
        DataGridPersonEditorContext? active = null;
        var column = new DataGridColumn
        {
            Id = "p",
            Header = "Person",
            Type = DataGridCellType.Person,
            Editable = true,
            PersonEditor = ctx => b => { active = ctx; b.AddContent(0, "Pick"); }
        };
        var labels = new DataGridLabels { EditConflict = h => $"{h} changed" };
        var cut = RenderEdit(edits, labels, new[] { column }, new[] { R(("p", new DataGridPerson("a", "Ann"))) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var pending = Assert.IsType<DataGridPersonEditorContext>(active);
        cut.Render(p => p.Add(x => x.Rows, new[] { R(("p", new DataGridPerson("c", "Cy"))) }));
        await cut.InvokeAsync(() => pending.Commit(null));
        Assert.Empty(edits);
        Assert.Equal("Person changed", Status(cut));
    }

    [Fact]
    public async Task A_Pending_Person_Editor_Detects_Changes_Inside_The_Original_List()
    {
        var edits = new List<DataGridCellEdit>();
        DataGridPersonEditorContext? pending = null;
        var column = new DataGridColumn
        {
            Id = "p",
            Header = "People",
            Type = DataGridCellType.Person,
            Editable = true,
            PersonEditor = context => builder => { pending = context; builder.AddContent(0, "Pick"); },
        };
        var people = new List<DataGridPerson> { new("a", "Ann") };
        var cut = RenderEdit(edits, new DataGridLabels { EditConflict = h => $"{h} changed" },
            [column], [R(("p", people))]);
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var lookup = Assert.IsType<DataGridPersonEditorContext>(pending);
        people.Add(new("b", "Bo"));
        cut.Render(p => p.Add(x => x.Rows, new[] { R(("p", people)) }));
        await cut.InvokeAsync(() => lookup.Commit(null));
        Assert.Empty(edits);
        Assert.Equal("People changed", Status(cut));
    }

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public void Typed_dates_start_with_the_civil_day_and_keep_the_original_when_unchanged(bool includesTime)
    {
        var edits = new List<DataGridCellEdit>();
        var column = new DataGridColumn { Id = "day", Header = "Day", Type = DataGridCellType.Date, Editable = true };
        object value = includesTime ? new DateTime(2024, 2, 29, 23, 30, 0, DateTimeKind.Utc) : new DateOnly(2024, 2, 29);
        var cut = RenderEdit(edits, columns: [column], rows: [R(("day", value))]);
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var input = cut.Find("input.data-grid-cell-editor");
        Assert.Equal("2024-02-29", input.GetAttribute("value"));
        input.KeyDown(Key("Enter"));
        Assert.Empty(edits);
        Assert.Empty(cut.FindAll(".data-grid-cell-editor"));
    }

    [Fact]
    public async Task Undo_skips_a_person_list_changed_in_place_after_the_edit()
    {
        var edits = new List<DataGridCellEdit>();
        DataGridPersonEditorContext? pending = null;
        var column = new DataGridColumn
        {
            Id = "p",
            Header = "People",
            Type = DataGridCellType.Person,
            Editable = true,
            PersonEditor = context => builder => { pending = context; builder.AddContent(0, "Pick"); },
        };
        var cut = RenderEdit(edits, new DataGridLabels { UndoSkipped = h => $"{h} changed" },
            [column], [R(("p", new DataGridPerson("a")))]);
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var choice = new List<DataGridPerson> { new("b") };
        var lookup = Assert.IsType<DataGridPersonEditorContext>(pending);
        await cut.InvokeAsync(() => lookup.Commit(choice));
        Assert.Single(edits);
        choice.Add(new("c"));
        cut.Render(p => p.Add(x => x.Rows, new[] { R(("p", choice)) }));
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "z", ctrl: true);
        Assert.Single(edits);
        Assert.Equal("People changed", Status(cut));
    }

    [Fact]
    public void Accepting_an_unlabelled_link_record_unchanged_does_not_write_a_string()
    {
        var edits = new List<DataGridCellEdit>();
        var column = new DataGridColumn { Id = "link", Header = "Link", Type = DataGridCellType.Link, Editable = true };
        var cut = RenderEdit(edits, columns: [column], rows: [R(("link", new DataGridLink("/docs")))]);
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        cut.Find("input.data-grid-cell-editor").KeyDown(Key("Enter"));
        Assert.Empty(edits);
    }

    [Fact]
    public async Task Section_8_161_Delayed_Person_Results_Belong_To_One_Edit()
    {
        var edits = new List<DataGridCellEdit>();
        DataGridPersonEditorContext? active = null;
        var column = new DataGridColumn
        {
            Id = "p",
            Header = "Person",
            Type = DataGridCellType.Person,
            Editable = true,
            PersonEditor = ctx => b => { active = ctx; b.AddContent(0, "Pick"); }
        };
        var cut = RenderEdit(edits, null, new[] { column }, new[] { R(("p", new DataGridPerson("a", "Ann"))) });
        DataGridPersonEditorContext Open()
        {
            DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
            Press(DataCell(cut, 0, 0), "F2");
            return Assert.IsType<DataGridPersonEditorContext>(active);
        }
        var old = Open();
        await cut.InvokeAsync(old.Cancel);
        var current = Open();
        Assert.NotSame(old, current);
        var choice = new DataGridPerson("b", "Bo");
        await cut.InvokeAsync(old.Cancel);
        await cut.InvokeAsync(() => old.Commit(choice));
        Assert.Empty(edits);
        await cut.InvokeAsync(() => current.Commit(choice));
        await cut.InvokeAsync(() => current.Commit(choice));
        Assert.Equal(choice, Assert.Single(edits).Value);
    }

    [Fact]
    public void Section_8_47_F2_Opens_An_Editor_And_Enter_Commits_Through_OnCellEdit()
    {
        var edits = new List<DataGridCellEdit>();
        var cut = RenderEdit(edits, new DataGridLabels { EditAnnouncement = (h, v) => $"{h} is now {v}" });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var input = cut.Find("input.data-grid-cell-editor");
        Assert.Equal("Name", input.GetAttribute("aria-label"));
        Assert.Equal("Ann", input.GetAttribute("value"));
        input.Input("Bea");
        input.KeyDown(Key("Enter"));
        var edit = Assert.Single(edits);
        Assert.Equal(("0", "name", "Bea", "Ann"), (edit.RowId, edit.ColumnId, edit.Value, edit.Previous));
        Assert.Empty(cut.FindAll(".data-grid-cell-editor"));
        Assert.Equal("Name is now Bea", Status(cut));
    }

    // ---- EditOnType (P80-T3) ----

    private static readonly IReadOnlyList<DataGridColumn> TypeColumns = new[]
    {
        new DataGridColumn { Id = "name", Header = "Name", Editable = true, EditOnType = true },
        new DataGridColumn { Id = "age", Header = "Age", Editable = true, EditOnType = true, Editor = DataGridEditor.Number },
        new DataGridColumn { Id = "note", Header = "Note", Editable = true },
    };

    private static readonly IReadOnlyList<DataGridRow> TypeRows = new[]
    {
        R(("name", "Ann"), ("age", 30), ("note", "n")),
        R(("name", "Bob"), ("age", 40), ("note", "m")),
    };

    [Fact]
    public void P80_T3_A_Letter_Opens_The_Editor_With_That_Letter_And_The_Value_Arrives_Once()
    {
        var edits = new List<DataGridCellEdit>();
        var cut = RenderEdit(edits, columns: TypeColumns, rows: TypeRows);
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "B");
        var input = cut.Find("input.data-grid-cell-editor");
        Assert.Equal("B", input.GetAttribute("value"));
        Assert.Equal("0", input.Closest("[data-row]")!.GetAttribute("data-row"));
        Assert.Equal(true, Dom.Invocations["focusEditor"][^1].Arguments[1]); // the caret goes to the end
        input.Input("Bea");
        input.KeyDown(Key("Enter"));
        var edit = Assert.Single(edits);
        Assert.Equal(("name", "Bea", "Ann"), (edit.ColumnId, edit.Value, edit.Previous));
    }

    [Fact]
    public void P80_T3_A_Key_An_Input_Method_Is_Composing_Opens_The_Editor_Empty()
    {
        var cut = RenderEdit(new List<DataGridCellEdit>(), columns: TypeColumns, rows: TypeRows);
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        DataCell(cut, 0, 0).KeyDown(new KeyboardEventArgs { Key = "Process" });
        Assert.Equal("", cut.Find("input.data-grid-cell-editor").GetAttribute("value"));
        var again = RenderEdit(new List<DataGridCellEdit>(), columns: TypeColumns, rows: TypeRows);
        DataCell(again, 0, 0).FocusIn(new FocusEventArgs());
        DataCell(again, 0, 0).KeyDown(new KeyboardEventArgs { Key = "n", IsComposing = true });
        Assert.Equal("", again.Find("input.data-grid-cell-editor").GetAttribute("value"));
    }

    [Fact]
    public void P80_T3_A_Shortcut_A_Column_Without_EditOnType_And_A_Number_Editor_Do_Not_Open_It()
    {
        var cut = RenderEdit(new List<DataGridCellEdit>(), columns: TypeColumns, rows: TypeRows);
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "b", ctrl: true);
        DataCell(cut, 0, 1).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 1), "5");
        DataCell(cut, 0, 2).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 2), "m");
        Assert.Empty(cut.FindAll(".data-grid-cell-editor"));
    }

    [Fact]
    public void P80_T3_F2_Still_Selects_The_Whole_Value()
    {
        var cut = RenderEdit(new List<DataGridCellEdit>(), columns: TypeColumns, rows: TypeRows);
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        Assert.Equal("Ann", cut.Find("input.data-grid-cell-editor").GetAttribute("value"));
        Assert.Equal(false, Assert.Single(Dom.Invocations["focusEditor"]).Arguments[1]);
    }

    [Fact]
    public void P80_T1_The_Number_Editor_Reads_The_Grids_Locale()
    {
        var edits = new List<DataGridCellEdit>();
        var cut = Render(EditColumns, EditRows, p =>
        {
            p.Add(x => x.OnCellEdit, EventCallback.Factory.Create<DataGridCellEdit>(this, e => edits.Add(e)));
            p.Add(x => x.Locale, "de");
        });
        DataCell(cut, 0, 1).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 1), "F2");
        var input = cut.Find("input.data-grid-cell-editor");
        Assert.Equal("text", input.GetAttribute("type"));
        Assert.Equal("decimal", input.GetAttribute("inputmode"));
        input.Input("1,5");
        input.KeyDown(Key("Enter"));
        Assert.Equal(1.5, Assert.Single(edits).Value);
    }

    [Fact]
    public void P80_T1_A_Number_Starts_In_The_Locale_And_Without_One_Is_A_Number_Box()
    {
        var columns = new[] { new DataGridColumn { Id = "dose", Header = "Dose", Editable = true, Editor = DataGridEditor.Number, Locale = "de" } };
        var rows = new[] { R(("dose", 1.234)) };
        var edits = new List<DataGridCellEdit>();
        var cut = Render(columns, rows, p => p.Add(x => x.OnCellEdit, EventCallback.Factory.Create<DataGridCellEdit>(this, e => edits.Add(e))));
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        Assert.Equal("1,234", cut.Find("input.data-grid-cell-editor").GetAttribute("value"));
        cut.Find("input.data-grid-cell-editor").KeyDown(Key("Enter"));
        Assert.Empty(edits);

        var plain = RenderEdit(new List<DataGridCellEdit>());
        DataCell(plain, 0, 1).FocusIn(new FocusEventArgs());
        Press(DataCell(plain, 0, 1), "F2");
        Assert.Equal("number", plain.Find("input.data-grid-cell-editor").GetAttribute("type"));
    }

    [Theory]
    [InlineData(1.234, "en")]
    [InlineData(1.234, null)]
    [InlineData(1.234e-7, "de")]
    [InlineData(1e+21, "de")]
    public void P80_T1_An_Untouched_Number_Is_Not_An_Edit(double dose, string? nextLocale)
    {
        var columns = new[] { new DataGridColumn { Id = "dose", Header = "Dose", Editable = true, Editor = DataGridEditor.Number } };
        var edits = new List<DataGridCellEdit>();
        var cut = Render(columns, new[] { R(("dose", dose)) }, p =>
        {
            p.Add(x => x.OnCellEdit, EventCallback.Factory.Create<DataGridCellEdit>(this, e => edits.Add(e)));
            p.Add(x => x.Locale, "de");
        });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        cut.Render(p => p.Add(x => x.Locale, nextLocale));
        var input = cut.Find("input.data-grid-cell-editor");
        Assert.Equal("text", input.GetAttribute("type"));
        input.KeyDown(Key("Enter"));
        Assert.Empty(edits);
        Assert.Empty(cut.FindAll(".data-grid-cell-editor"));
    }

    [Theory]
    [InlineData(1.234f)]
    [InlineData(-1.234e-7f)]
    public void P80_T1_An_Untouched_Single_Keeps_Its_Original_Precision(float dose)
    {
        var columns = new[] { new DataGridColumn { Id = "dose", Header = "Dose", Editable = true, Editor = DataGridEditor.Number, Locale = "de" } };
        var edits = new List<DataGridCellEdit>();
        var cut = Render(columns, new[] { R(("dose", dose)) }, p =>
            p.Add(x => x.OnCellEdit, EventCallback.Factory.Create<DataGridCellEdit>(this, e => edits.Add(e))));
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        cut.Find("input.data-grid-cell-editor").KeyDown(Key("Enter"));
        Assert.Empty(edits);
        Assert.Empty(cut.FindAll(".data-grid-cell-editor"));
    }

    [Fact]
    public void P80_T1_A_Custom_Parser_Still_Receives_The_Unchanged_Localized_Draft()
    {
        var column = new DataGridColumn
        {
            Id = "dose",
            Header = "Dose",
            Editable = true,
            Editor = DataGridEditor.Number,
            Locale = "de",
            Parse = (text, _) => text + " mg"
        };
        var edits = new List<DataGridCellEdit>();
        var cut = Render(new[] { column }, new[] { R(("dose", 1.234f)) }, p =>
            p.Add(x => x.OnCellEdit, EventCallback.Factory.Create<DataGridCellEdit>(this, e => edits.Add(e))));
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        cut.Find("input.data-grid-cell-editor").KeyDown(Key("Enter"));
        Assert.Equal("1,234 mg", Assert.Single(edits).Value);
    }

    [Theory]
    [InlineData("1E-07", 1e-7)]
    [InlineData("1.234e-7", 1.234e-7)]
    [InlineData("1E+21", 1e+21)]
    public void P80_T1_An_Exponent_Reads_Back_With_An_Invariant_Mantissa(string text, double number)
        => Assert.Equal(number, CellTypes.ParseLocaleNumber(text, "de"));

    [Theory]
    [InlineData("oops")]
    [InlineData("1E+999")]
    public void P80_T1_An_Untyped_Number_Editor_Rejects_Invalid_Input_And_Allows_Correction(string draft)
    {
        var edits = new List<DataGridCellEdit>();
        var cut = Render(EditColumns, EditRows, p =>
        {
            p.Add(x => x.OnCellEdit, EventCallback.Factory.Create<DataGridCellEdit>(this, e => edits.Add(e)));
            p.Add(x => x.Locale, "de");
        });
        DataCell(cut, 0, 1).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 1), "F2");
        var input = cut.Find("input.data-grid-cell-editor");
        input.Input(draft);
        input.Blur();
        Assert.Empty(edits);
        Assert.Equal("true", input.GetAttribute("aria-invalid"));
        Assert.Equal(draft, input.GetAttribute("value"));
        input.Input("2,5");
        input.KeyDown(Key("Enter"));
        Assert.Equal(2.5, Assert.Single(edits).Value);
    }

    [Fact]
    public void P80_T1_Changing_Column_Locale_Keeps_A_Typed_Draft_And_Clearing_Still_Reports_Null()
    {
        var column = new DataGridColumn { Id = "dose", Header = "Dose", Editable = true, Editor = DataGridEditor.Number, Locale = "de" };
        var edits = new List<DataGridCellEdit>();
        var cut = Render(new[] { column }, new[] { R(("dose", 7)) }, p =>
            p.Add(x => x.OnCellEdit, EventCallback.Factory.Create<DataGridCellEdit>(this, e => edits.Add(e))));
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        cut.Find("input.data-grid-cell-editor").Input("1,234");
        cut.Render(p => p.Add(x => x.Columns, new[] { column with { Locale = "en" } }));
        cut.Find("input.data-grid-cell-editor").Blur();
        Assert.Equal(1.234, Assert.Single(edits).Value);
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var input = cut.Find("input.data-grid-cell-editor");
        input.Input(" ");
        input.KeyDown(Key("Enter"));
        Assert.Equal(2, edits.Count);
        Assert.Null(edits[1].Value);
    }

    [Fact]
    public void Section_8_48_Enter_On_An_Editable_Cell_Starts_Editing_Before_Row_Activation()
    {
        var activated = false;
        var cut = Render(EditColumns, EditRows, p => p.Add(x => x.OnRowActivate, EventCallback.Factory.Create<(DataGridRow Row, string Id)>(this, _ => activated = true)));
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "Enter");
        Assert.NotEmpty(cut.FindAll(".data-grid-cell-editor"));
        Assert.False(activated);
        cut.Find(".data-grid-cell-editor").KeyDown(Key("Escape"));
        DataCell(cut, 0, 2).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 2), "F2");
        Assert.Empty(cut.FindAll(".data-grid-cell-editor"));
    }

    [Fact]
    public void Section_8_49_Escape_Cancels_Without_OnCellEdit_And_Announces()
    {
        var edits = new List<DataGridCellEdit>();
        var cut = RenderEdit(edits, new DataGridLabels { EditCancelAnnouncement = h => $"{h} edit cancelled" });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var input = cut.Find(".data-grid-cell-editor");
        input.Input("Zed");
        input.KeyDown(Key("Escape"));
        Assert.Empty(edits);
        Assert.Equal("Name edit cancelled", Status(cut));
    }

    [Fact]
    public void Section_8_50_The_Number_Editor_Commits_A_Number_And_An_Unchanged_Value_Commits_Nothing()
    {
        var edits = new List<DataGridCellEdit>();
        var cut = RenderEdit(edits);
        DataCell(cut, 0, 1).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 1), "F2");
        var input = cut.Find(".data-grid-cell-editor");
        Assert.Equal("number", input.GetAttribute("type"));
        input.Input("31");
        input.KeyDown(Key("Enter"));
        Assert.Equal(31d, Assert.Single(edits).Value);
        Press(DataCell(cut, 0, 1), "F2");
        cut.Find(".data-grid-cell-editor").KeyDown(Key("Enter"));
        Assert.Single(edits);
    }

    [Fact]
    public void Section_8_51_Validate_Refuses_A_Value_The_Cell_Stays_In_Edit_Mode()
    {
        var edits = new List<DataGridCellEdit>();
        var columns = new[] { new DataGridColumn { Id = "name", Header = "Name", Editable = true, Validate = (v, _) => (string?)v == "" ? "Required" : null } };
        var cut = RenderEdit(edits, new DataGridLabels { EditError = (h, m) => $"{h}: {m}" }, columns, new[] { R(("name", "Ann")) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var input = cut.Find(".data-grid-cell-editor");
        input.Input("");
        input.KeyDown(Key("Enter"));
        Assert.Empty(edits);
        Assert.Equal("true", cut.Find(".data-grid-cell-editor").GetAttribute("aria-invalid"));
        Assert.Equal("Required", Text(cut.Find(".data-grid-cell-error")));
        Assert.Equal("Name: Required", Status(cut));
    }

    [Fact]
    public void Section_8_52_Leaving_The_Editor_Commits_And_A_Double_Click_Starts_Editing()
    {
        var edits = new List<DataGridCellEdit>();
        var cut = RenderEdit(edits);
        DataCell(cut, 0, 0).DoubleClick();
        var input = cut.Find(".data-grid-cell-editor");
        input.Input("Cy");
        input.Blur();
        Assert.Equal("Cy", Assert.Single(edits).Value);
    }

    [Fact]
    public void Section_8_53_EditCell_Gates_An_Edit_Button_On_Editable_Cells()
    {
        Assert.Empty(Render(EditColumns, EditRows).FindAll(".data-grid-edit-button"));
        var cut = Render(EditColumns, EditRows, p => p.Add(x => x.Labels, new DataGridLabels { EditCell = (h, r) => $"Edit {h} of {r}" }));
        Assert.Equal(2, cut.FindAll(".data-grid-edit-button").Count);
        cut.Find("button[aria-label='Edit Name of Ann']").Click();
        Assert.NotEmpty(cut.FindAll(".data-grid-cell-editor"));
    }

    [Fact]
    public void Section_8_75_An_Input_Methods_Composing_Keys_Do_Not_Commit_Or_Cancel()
    {
        var edits = new List<DataGridCellEdit>();
        var cut = RenderEdit(edits);
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var input = cut.Find(".data-grid-cell-editor");
        input.Input("にほん");
        input.KeyDown(Key("Process"));
        Assert.Empty(edits);
        Assert.NotEmpty(cut.FindAll(".data-grid-cell-editor"));
        cut.Find(".data-grid-cell-editor").KeyDown(Key("Enter"));
        Assert.Equal("にほん", Assert.Single(edits).Value);
    }

    // ---- Virtualize (§8.54–§8.56) ----

    [Fact]
    public void Section_8_54_Virtualize_Renders_Only_The_Rows_In_View_With_Spacers_And_Aria()
    {
        var cut = Render(rows: ManyRows(200), configure: p => p.Add(x => x.Virtualize, new DataGridVirtualize(20, 100)));
        Assert.True(BodyRows(cut).Count < 20);
        Assert.NotEmpty(cut.FindAll(".data-grid-spacer"));
        Assert.Equal("201", cut.Find("[role='grid']").GetAttribute("aria-rowcount"));
        Assert.Equal("2", BodyRows(cut)[0].GetAttribute("aria-rowindex"));
        Assert.Contains("height:100px", cut.Find(".data-grid-scroll").GetAttribute("style"));
    }

    [Fact]
    public async Task Section_8_55_Scrolling_Moves_The_Window()
    {
        Dom.Setup<double>("readScroll", _ => true).SetResult(1000);
        var cut = Render(rows: ManyRows(200), configure: p => p.Add(x => x.Virtualize, new DataGridVirtualize(20, 100, 0)));
        await cut.Find(".data-grid-scroll").TriggerEventAsync("onscroll", EventArgs.Empty);
        Assert.Equal("Row 50", Text(BodyRows(cut)[0].QuerySelector("[data-col='0']")!));
    }

    [Fact]
    public async Task Section_8_56_The_Roving_Tab_Stops_Row_Stays_Rendered_Outside_The_Window()
    {
        Dom.Setup<double>("readScroll", _ => true).SetResult(2000);
        var cut = Render(rows: ManyRows(200), configure: p => p.Add(x => x.Virtualize, new DataGridVirtualize(20, 100, 0)));
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        await cut.Find(".data-grid-scroll").TriggerEventAsync("onscroll", EventArgs.Empty);
        Assert.Equal("0", DataCell(cut, 0, 0).GetAttribute("tabindex"));
        Assert.Single(Tabbable(cut));
    }

    [Fact]
    public async Task Filtering_After_Scrolling_To_The_End_Keeps_The_Matches_Visible()
    {
        Dom.Setup<double>("readScroll", _ => true).SetResult(3000);
        var cut = Render(rows: ManyRows(200), configure: p => p.Add(x => x.Virtualize, new DataGridVirtualize(20, 100, 0)));
        await cut.Find(".data-grid-scroll").TriggerEventAsync("onscroll", EventArgs.Empty);
        cut.Render(p => p.Add(x => x.Filter, "Row 199"));
        Assert.Equal("Row 199", Text(Assert.Single(BodyRows(cut)).QuerySelector("[data-col='0']")!));
    }

    [Theory]
    [InlineData(20, 100, -2, 5)]
    [InlineData(20, 100, int.MaxValue, 10)]
    [InlineData(0, 100, 1, 10)]
    [InlineData(20, 0, 1, 10)]
    public void Bad_Window_Parameters_Never_Hide_Visible_Rows(int rowHeight, int height, int overscan, int count)
    {
        var cut = Render(rows: ManyRows(10), configure: p => p.Add(x => x.Virtualize, new DataGridVirtualize(rowHeight, height, overscan)));
        Assert.Equal(count, BodyRows(cut).Count);
        Assert.Equal("Row 00", Text(BodyRows(cut)[0].QuerySelector("[data-col='0']")!));
    }

    // ---- Export (§8.67–§8.77, §8.116–§8.119) ----

    private static readonly DataGridLabels ExportLabels = new()
    {
        Export = "Export",
        ExportCsv = "CSV",
        ExportTsv = "TSV",
        ExportExcel = "Excel",
        ExportAnnouncement = (format, count, filename) => $"{count} rows as {format}: {filename}",
    };

    private static readonly IReadOnlyList<DataGridColumn> ExportColumns = new[]
    {
        new DataGridColumn { Id = "name", Header = "Name", Sortable = true },
        new DataGridColumn { Id = "qty", Header = "Qty", Format = (v, _) => $"{v} pcs" },
        new DataGridColumn { Id = "act", Header = "Actions", Exportable = false },
        new DataGridColumn { Id = "email", Header = "Email", Hidable = true },
    };

    private static readonly IReadOnlyList<DataGridRow> ExportRows = new[]
    {
        R(("name", "Bo"), ("qty", 2), ("act", "x"), ("email", "bo@x")),
        R(("name", "Ann"), ("qty", 3), ("act", "x"), ("email", "ann@x")),
        R(("name", "Cy"), ("qty", 1), ("act", "x"), ("email", "cy@x")),
    };

    private (DataGridExport? File, string Text, IRenderedComponent<DataGrid> Cut) Exported(Action<ComponentParameterCollectionBuilder<DataGrid>>? configure = null, string format = "csv", IReadOnlyList<DataGridColumn>? columns = null, IReadOnlyList<DataGridRow>? rows = null, DataGridLabels? labels = null)
    {
        DataGridExport? file = null;
        var cut = Render(columns ?? ExportColumns, rows ?? ExportRows, p =>
        {
            p.Add(x => x.Labels, labels ?? ExportLabels);
            p.Add(x => x.ExportHandler, f => { file = f; return false; });
            configure?.Invoke(p);
        });
        cut.Find($"[data-grid-export-format='{format}']").Click();
        var text = file is null ? "" : Encoding.UTF8.GetString(file.Bytes);
        return (file, text, cut);
    }

    [Fact]
    public void Section_8_67_Labels_Gate_The_Buttons_One_Per_Label_Inside_A_Named_Group()
    {
        Assert.Empty(Render().FindAll(".data-grid-export"));
        var cut = Render(configure: p => p.Add(x => x.Labels, new DataGridLabels { Export = "Export", ExportExcel = "Excel" }));
        Assert.Equal("group", cut.Find(".data-grid-export").GetAttribute("role"));
        Assert.Equal("Export", cut.Find(".data-grid-export").GetAttribute("aria-label"));
        Assert.Single(cut.FindAll(".data-grid-export-button"));
        Assert.Equal("xlsx", cut.Find(".data-grid-export-button").GetAttribute("data-grid-export-format"));
    }

    [Fact]
    public void Section_8_68_Csv_Holds_The_Visible_Exportable_Columns_With_A_Bom()
    {
        var (file, text, _) = Exported();
        Assert.Equal(DataGridExportFormat.Csv, file!.Format);
        Assert.Equal("data-grid.csv", file.Filename);
        Assert.Equal(3, file.RowCount);
        Assert.Equal("﻿Name,Qty,Email\r\nBo,2,bo@x\r\nAnn,3,ann@x\r\nCy,1,cy@x\r\n", text);
    }

    [Fact]
    public void Section_8_69_Hidden_Columns_Are_Left_Out()
    {
        DataGridExport? file = null;
        var cut = Render(ExportColumns, ExportRows, p =>
        {
            p.Add(x => x.Labels, ExportLabels with { ColumnVisibility = "Columns", ColumnVisibilityOption = h => $"Show {h}" });
            p.Add(x => x.ExportHandler, f => { file = f; return false; });
        });
        cut.Find("input[type='checkbox']").Change(false);
        cut.Find("[data-grid-export-format='csv']").Click();
        Assert.Equal("﻿Name,Qty\r\nBo,2\r\nAnn,3\r\nCy,1\r\n", Encoding.UTF8.GetString(file!.Bytes));
    }

    [Fact]
    public void Section_8_70_The_Export_Is_The_Filtered_Sorted_View_Across_Every_Page()
    {
        var (file, text, _) = Exported(p =>
        {
            p.Add(x => x.PageSize, 1);
            p.Add(x => x.Sort, new DataGridSort("name", DataGridSortDirection.Ascending));
            p.Add(x => x.Filter, "x");
        }, labels: ExportLabels with { PageStatus = (_, _, _) => "" });
        Assert.Equal(3, file!.RowCount);
        Assert.Equal(new[] { "Ann,3,ann@x", "Bo,2,bo@x", "Cy,1,cy@x" }, text.Split("\r\n").Skip(1).Take(3).ToArray());
    }

    [Fact]
    public void Section_8_71_ExportScope_Selected_Exports_Only_The_Selected_Rows()
    {
        var (file, text, _) = Exported(p =>
        {
            p.Add(x => x.ExportScope, DataGridExportScope.Selected);
            p.Add(x => x.SelectionMode, DataGridSelectionMode.Multiple);
            p.Add(x => x.Selected, new[] { "1" });
        });
        Assert.Equal(1, file!.RowCount);
        Assert.Contains("Ann,3,ann@x", text);
        Assert.DoesNotContain("Bo,", text);
    }

    [Fact]
    public void Section_8_72_Tsv_And_Excel_Have_The_Right_Extension_And_Type_The_Xlsx_Is_A_Zip()
    {
        var (tsv, tsvText, _) = Exported(p => p.Add(x => x.ExportFilename, "report"), "tsv");
        Assert.Equal("report.tsv", tsv!.Filename);
        Assert.Contains("Name\tQty\tEmail", tsvText);
        var (xlsx, _, _) = Exported(format: "xlsx");
        Assert.Equal("data-grid.xlsx", xlsx!.Filename);
        Assert.Contains("spreadsheetml.sheet", xlsx.MimeType);
        Assert.Equal(new byte[] { 0x50, 0x4B }, xlsx.Bytes.Take(2).ToArray());
    }

    [Fact]
    public void Section_8_73_ExportValue_Overrides_The_Cell_And_Formula_Looking_Text_Is_Defused()
    {
        var columns = new[] { new DataGridColumn { Id = "n", Header = "N", ExportValue = row => $"={row["n"]}" }, new DataGridColumn { Id = "m", Header = "M", Accessor = _ => "plain" } };
        var (_, text, _) = Exported(columns: columns, rows: new[] { R(("n", 1)) });
        Assert.Equal("﻿N,M\r\n'=1,plain\r\n", text);
    }

    [Fact]
    public void Section_8_74_Saves_The_File_And_Announces_Unless_The_Handler_Returns_False_Buttons_Disable_With_Nothing()
    {
        var cut = Render(ExportColumns, ExportRows, p => p.Add(x => x.Labels, ExportLabels));
        cut.Find("[data-grid-export-format='csv']").Click();
        var file = Assert.Single(Dom.Invocations["saveFile"]);
        Assert.Equal("data-grid.csv", file.Arguments[0]);
        Assert.NotEmpty(Assert.IsType<byte[]>(file.Arguments[2]));
        Assert.Equal("3 rows as Csv: data-grid.csv", Status(cut));
        Assert.True(Render(ExportColumns, Array.Empty<DataGridRow>(), p => p.Add(x => x.Labels, ExportLabels)).Find("[data-grid-export-format='csv']").HasAttribute("disabled"));
    }

    [Fact]
    public void Section_8_77_A_Virtualized_Grid_Exports_Every_Row_Not_Only_The_Rendered_Window()
    {
        var (file, text, _) = Exported(p => p.Add(x => x.Virtualize, new DataGridVirtualize(20, 100)),
            columns: new[] { new DataGridColumn { Id = "name", Header = "Name" } }, rows: ManyRows(300), labels: new DataGridLabels { ExportCsv = "CSV" });
        Assert.Equal(300, file!.RowCount);
        Assert.Equal(301, text.TrimEnd().Split("\r\n").Length);
        Assert.Contains("Row 299", text);
    }

    // ---- Cell types (§8.79–§8.97) ----

    [Fact]
    public void Section_8_79_Type_Sets_DataCellType_On_Header_And_Cells_And_Its_Alignment()
    {
        var cut = Render(new[] { new DataGridColumn { Id = "n", Header = "N", Type = DataGridCellType.Number }, new DataGridColumn { Id = "t", Header = "T", Type = DataGridCellType.Text } }, new[] { R(("n", 1), ("t", "a")) });
        Assert.Equal(2, cut.FindAll("[data-cell-type='number']").Count);
        Assert.Equal(2, cut.FindAll("[data-cell-type='text']").Count);
        Assert.Equal("end", DataCell(cut, 0, 0).GetAttribute("data-align"));
        Assert.Equal("start", DataCell(cut, 0, 1).GetAttribute("data-align"));
    }

    [Fact]
    public void Section_8_80_Number_Formats_With_The_Locale_A_Columns_Own_Format_Wins_No_Locale_Shows_As_Stored()
    {
        var columns = new[] { new DataGridColumn { Id = "n", Header = "N", Type = DataGridCellType.Number }, new DataGridColumn { Id = "m", Header = "M", Type = DataGridCellType.Number, Format = (v, _) => $"#{v}" } };
        var cut = Render(columns, new[] { R(("n", 1200.5), ("m", 3)) }, p => p.Add(x => x.Locale, "en-US"));
        Assert.Equal("1,200.5", Text(DataCell(cut, 0, 0)));
        Assert.Equal("#3", Text(DataCell(cut, 0, 1)));
        Assert.Equal("1200.5", Text(DataCell(Render(new[] { columns[0] }, new[] { R(("n", 1200.5)) }), 0, 0)));
    }

    [Fact]
    public void Section_8_81_Link_Renders_An_Anchor_The_Label_Is_The_Text_The_Address_The_Href()
    {
        var cut = Render(new[] { new DataGridColumn { Id = "l", Header = "L", Type = DataGridCellType.Link } }, new[] { R(("l", new DataGridLink("https://example.com/a", "Example"))), R(("l", "/docs")) });
        var a = DataCell(cut, 0, 0).QuerySelector("a")!;
        Assert.Equal("https://example.com/a", a.GetAttribute("href"));
        Assert.Equal("Example", Text(a));
        Assert.Equal("/docs", DataCell(cut, 1, 0).QuerySelector("a")!.GetAttribute("href"));
    }

    [Fact]
    public void Section_8_82_An_Unsafe_Link_Scheme_Is_Shown_As_Text_Never_As_A_Link()
    {
        var cut = Render(new[] { new DataGridColumn { Id = "l", Header = "L", Type = DataGridCellType.Link } }, new[] { R(("l", "javascript:alert(1)")), R(("l", new DataGridLink("data:text/html,x", "Bad"))), R(("l", " java\tscript:alert(1)")) });
        Assert.Empty(cut.FindAll(".data-table-body a"));
        Assert.Equal("Bad", Text(DataCell(cut, 1, 0)));
        Assert.Equal(3, cut.FindAll(".data-grid-link-unsafe").Count);
    }

    [Fact]
    public void Section_8_83_An_External_Link_Opens_A_New_Tab_Safely_And_Says_So()
    {
        var cut = Render(new[] { new DataGridColumn { Id = "l", Header = "L", Type = DataGridCellType.Link } }, new[] { R(("l", new DataGridLink("https://example.com", "Ex", true))) },
            p => p.Add(x => x.Labels, new DataGridLabels { OpensInNewTab = t => $"{t} opens in a new tab" }));
        var a = DataCell(cut, 0, 0).QuerySelector("a")!;
        Assert.Equal("_blank", a.GetAttribute("target"));
        Assert.Equal("noopener noreferrer", a.GetAttribute("rel"));
        Assert.Equal("\u00a0Ex opens in a new tab", a.QuerySelector(".data-grid-visually-hidden")!.TextContent);
        Assert.Equal("Ex\u00a0Ex opens in a new tab", a.TextContent);
    }

    [Fact]
    public void Section_8_84_Links_Sort_By_Label_And_Filter_On_Label_And_Address()
    {
        var cut = Render(new[] { new DataGridColumn { Id = "l", Header = "L", Type = DataGridCellType.Link, Sortable = true } },
            new[] { R(("l", new DataGridLink("https://b.test", "Zed"))), R(("l", new DataGridLink("https://a.test/special", "Amy"))) },
            p => { p.Add(x => x.Labels, new DataGridLabels { Search = "Search" }); p.Add(x => x.Sort, new DataGridSort("l", DataGridSortDirection.Ascending)); });
        Assert.Equal("Amy", Text(DataCell(cut, 0, 0)));
        cut.Find(".data-grid-search").Input("special");
        Assert.Single(BodyRows(cut));
    }

    [Fact]
    public void Section_8_85_Date_Is_A_Time_Element_Locale_Text_ISO_Without_A_Locale()
    {
        var columns = new[] { new DataGridColumn { Id = "d", Header = "D", Type = DataGridCellType.Date, DateFormat = "d MMMM yyyy" } };
        var cut = Render(columns, new[] { R(("d", "2026-10-16")), R(("d", "2026-01-01")) }, p => p.Add(x => x.Locale, "en-GB"));
        Assert.Equal("2026-10-16", DataCell(cut, 0, 0).QuerySelector("time")!.GetAttribute("datetime"));
        Assert.Equal("16 October 2026", Text(DataCell(cut, 0, 0)));
        Assert.Equal("1 January 2026", Text(DataCell(cut, 1, 0)));
        Assert.Equal("2026-10-16", Text(DataCell(Render(new[] { new DataGridColumn { Id = "d", Header = "D", Type = DataGridCellType.Date } }, new[] { R(("d", "2026-10-16")) }), 0, 0)));
    }

    [Fact]
    public void Section_8_86_Time_Is_A_Time_Element_Locale_Text_The_Stored_Text_Without_A_Locale()
    {
        var plain = Render(new[] { new DataGridColumn { Id = "t", Header = "T", Type = DataGridCellType.Time } }, new[] { R(("t", "14:30")) });
        Assert.Equal("14:30", Text(DataCell(plain, 0, 0)));
        Assert.Equal("14:30", DataCell(plain, 0, 0).QuerySelector("time")!.GetAttribute("datetime"));
        var local = Render(new[] { new DataGridColumn { Id = "t", Header = "T", Type = DataGridCellType.Time, TimeFormat = "h:mm tt" } }, new[] { R(("t", "14:30")) }, p => p.Add(x => x.Locale, "en-US"));
        Assert.Equal("2:30 PM", Text(DataCell(local, 0, 0)));
    }

    [Fact]
    public void Section_8_87_Date_And_Time_Editors_Are_Native_Inputs_A_Bad_Date_Is_Refused()
    {
        var edits = new List<DataGridCellEdit>();
        var columns = new[] { new DataGridColumn { Id = "d", Header = "D", Type = DataGridCellType.Date, Editable = true }, new DataGridColumn { Id = "t", Header = "T", Type = DataGridCellType.Time, Editable = true } };
        var cut = RenderEdit(edits, null, columns, new[] { R(("d", "2026-10-16"), ("t", "09:00")) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var input = cut.Find(".data-grid-cell-editor");
        Assert.Equal("date", input.GetAttribute("type"));
        input.Input("2026-02-30");
        input.KeyDown(Key("Enter"));
        Assert.Empty(edits);
        Assert.Equal("true", cut.Find(".data-grid-cell-editor").GetAttribute("aria-invalid"));
        cut.Find(".data-grid-cell-editor").Input("2027-02-03");
        cut.Find(".data-grid-cell-editor").KeyDown(Key("Enter"));
        Assert.Equal("2027-02-03", Assert.Single(edits).Value);
        DataCell(cut, 0, 1).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 1), "F2");
        Assert.Equal("time", cut.Find(".data-grid-cell-editor").GetAttribute("type"));
    }

    private static readonly DataGridOption[] StatusOptions = { new("todo", "To do"), new("done", "Done") };

    [Fact]
    public void Section_8_88_Select_Shows_The_Option_Label_A_Stale_Id_Shows_As_Itself()
    {
        var cut = Render(new[] { new DataGridColumn { Id = "s", Header = "S", Type = DataGridCellType.Select, Options = StatusOptions } }, new[] { R(("s", "done")), R(("s", "gone")), R(("s", null)) });
        Assert.Equal("Done", Text(DataCell(cut, 0, 0)));
        Assert.Equal("gone", Text(DataCell(cut, 1, 0)));
        Assert.Equal("", Text(DataCell(cut, 2, 0)));
    }

    [Fact]
    public void SelectRechecksGroupAvailabilityBeforeBlur()
    {
        var edits = new List<DataGridCellEdit>();
        var options = new DataGridOption[] { new("a", "Alpha"), new("b", "Beta", Group: "More"), new("c", "Gamma", Group: "More") };
        var column = new DataGridColumn { Id = "s", Header = "Status", Type = DataGridCellType.Select, Options = options, Editable = true };
        var cut = RenderEdit(edits, null, new[] { column }, new[] { R(("s", "a")) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        cut.Find("select.data-grid-cell-editor").Change("b");
        cut.Render(p => p.Add(x => x.Columns, new[] { column with { Options = options.Select(o => o with { Disabled = o.Id == "b" }).ToArray() } }));
        cut.Find("select.data-grid-cell-editor").Blur();
        Assert.Empty(edits);
        Assert.Equal("true", cut.Find("select.data-grid-cell-editor").GetAttribute("aria-invalid"));
        cut.Find("select.data-grid-cell-editor").Change("c");
        cut.Find("select.data-grid-cell-editor").KeyDown(Key("Enter"));
        Assert.Equal("c", Assert.Single(edits).Value);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void ZoneChoicesAndErrorsFollowTheLiveColumn(bool remove)
    {
        var edits = new List<DataGridCellEdit>();
        var zones = new DataGridOption[] { new("UTC", "Universal", Disabled: true), new("Asia/Tokyo", "Tokyo") };
        var column = new DataGridColumn { Id = "start time", Header = "Start", Type = DataGridCellType.TimeZone, TimeZones = zones, Editable = true };
        var cut = RenderEdit(edits, new DataGridLabels { InvalidValue = (_, _) => "Check zone" }, new[] { column }, new[] { R(("start time", null)) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        Assert.True(cut.Find("option[value='UTC']").HasAttribute("disabled"));
        Assert.True(cut.Find("option[value='Asia/Tokyo']").HasAttribute("selected"));
        cut.Find("input[type='time']").Input("09:30");
        var updated = remove ? zones.Take(1).ToArray() : zones.Select(o => o with { Disabled = true }).ToArray();
        cut.Render(p => p.Add(x => x.Columns, new[] { column with { TimeZones = updated } }));
        cut.Find(".data-grid-zone-editor").KeyDown(Key("Enter"));
        Assert.Empty(edits);
        var errorId = cut.Find(".data-grid-cell-error").Id;
        Assert.Matches(@"^\S+$", errorId);
        foreach (var control in cut.FindAll(".data-grid-cell-editor"))
        {
            Assert.Equal("true", control.GetAttribute("aria-invalid"));
            Assert.Equal(errorId, control.GetAttribute("aria-describedby"));
        }
    }

    [Fact]
    public void Section_8_89_Select_Edits_With_A_Native_Select_Grouped_Options_And_Reports_The_Id()
    {
        var edits = new List<DataGridCellEdit>();
        var options = new DataGridOption[] { new("a", "Alpha"), new("b", "Beta", Group: "More") };
        var cut = RenderEdit(edits, null, new[] { new DataGridColumn { Id = "s", Header = "Status", Type = DataGridCellType.Select, Options = options, Editable = true } }, new[] { R(("s", "a")) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var select = cut.Find("select.data-grid-cell-editor");
        Assert.Equal("More", select.QuerySelector("optgroup")!.GetAttribute("label"));
        select.Change("b");
        select.KeyDown(Key("Enter"));
        var edit = Assert.Single(edits);
        Assert.Equal(("s", "b", "a"), (edit.ColumnId, edit.Value, edit.Previous));
    }

    [Fact]
    public void Section_8_90_Select_Sorts_By_Label_Or_Option_Order_Filter_Matches_The_Label_Export_Is_The_Label_Or_The_Id()
    {
        var options = new DataGridOption[] { new("z", "Aardvark"), new("a", "Zebra") };
        var rows = new[] { R(("s", "a")), R(("s", "z")) };
        var cut = Render(new[] { new DataGridColumn { Id = "s", Header = "S", Type = DataGridCellType.Select, Options = options, Sortable = true } }, rows,
            p => { p.Add(x => x.Sort, new DataGridSort("s", DataGridSortDirection.Ascending)); p.Add(x => x.Labels, new DataGridLabels { Search = "Search" }); });
        Assert.Equal("Aardvark", Text(DataCell(cut, 0, 0)));
        cut.Find(".data-grid-search").Input("zeb");
        Assert.Single(BodyRows(cut));
        var byOrder = Render(new[] { new DataGridColumn { Id = "s", Header = "S", Type = DataGridCellType.Select, Options = new DataGridOption[] { new("q", "Qux"), new("b", "Bar") }, SortBy = DataGridSortBy.Order, Sortable = true } },
            new[] { R(("s", "b")), R(("s", "q")) }, p => p.Add(x => x.Sort, new DataGridSort("s", DataGridSortDirection.Ascending)));
        Assert.Equal("Qux", Text(DataCell(byOrder, 0, 0)));
        foreach (var exportAs in new[] { DataGridExportAs.Label, DataGridExportAs.Id })
        {
            var (_, text, _) = Exported(columns: new[] { new DataGridColumn { Id = "s", Header = "S", Type = DataGridCellType.Select, Options = options, ExportAs = exportAs } }, rows: new[] { R(("s", "a")) }, labels: new DataGridLabels { ExportCsv = "CSV" });
            Assert.Equal($"﻿S\r\n{(exportAs == DataGridExportAs.Id ? "a" : "Zebra")}\r\n", text);
        }
    }

    private static readonly DataGridColumn PriorityRadio = new()
    {
        Id = "p",
        Header = "Priority",
        Type = DataGridCellType.Radio,
        Editable = true,
        Options = new DataGridOption[] { new("lo", "Low"), new("hi", "High"), new("off", "Unavailable", Disabled: true) }
    };

    [Fact]
    public void RadioCellsKeepAmbiguousIdsInSeparateGroups()
    {
        var cut = Render(new[] { PriorityRadio, PriorityRadio with { Id = "b-p" } },
            new[] { R(("p", "lo"), ("b-p", "hi")), R(("p", "hi"), ("b-p", "lo")) },
            p => p.Add(x => x.RowId, (_, index) => index == 0 ? "a-b" : "a"));
        var groups = cut.FindAll(".data-grid-radio-group");
        Assert.Equal(4, groups.Select(g => g.QuerySelector("input")!.GetAttribute("name")).Distinct().Count());
        Assert.All(groups, g => Assert.Single(g.QuerySelectorAll("input[checked]")));
    }

    [Theory]
    [InlineData("Enter")]
    [InlineData("F2")]
    public void RadioCellsNeverOpenASeparateTextEditor(string key)
    {
        var cut = Render(new[] { PriorityRadio }, new[] { R(("p", "hi")) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), key);
        Assert.Empty(cut.FindAll(".data-grid-cell-editor"));
        Assert.Equal(3, cut.FindAll(".data-grid-radio-group input").Count);
        if (key == "Enter")
            Assert.NotEmpty(Dom.Invocations["focusRadio"]);
    }

    [Fact]
    public void RadioCellsRejectUnavailableChoicesAndUndoAnAcceptedChange()
    {
        var edits = new List<DataGridCellEdit>();
        var cut = RenderEdit(edits, new DataGridLabels { EditError = (_, message) => message },
            new[] { PriorityRadio with { Validate = (value, _) => value as string == "hi" ? "Unavailable" : null } },
            new[] { R(("p", "lo")) });
        cut.Find("input[value='hi']").Change(true);
        Assert.Equal("Unavailable", Status(cut));
        Assert.True(cut.Find("input[value='lo']").HasAttribute("checked"));
        cut.Find("input[value='off']").Change(true);
        Assert.Empty(edits);
        cut.Render(p => p.Add(x => x.Columns, new[] { PriorityRadio }));
        cut.Find("input[value='hi']").Change(true);
        Assert.Equal("hi", Assert.Single(edits).Value);
        cut.Render(p => p.Add(x => x.Rows, new[] { R(("p", "hi")) }));
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "z", ctrl: true);
        Assert.Equal(2, edits.Count);
        Assert.Equal("lo", edits[1].Value);
    }

    [Fact]
    public void Section_8_91_Radio_Group_Is_A_Fieldset_With_A_Legend_One_Radio_Per_Option_A_Name_Per_Row_And_Column()
    {
        var edits = new List<DataGridCellEdit>();
        var options = new DataGridOption[] { new("lo", "Low"), new("hi", "High") };
        var cut = RenderEdit(edits, null, new[] { new DataGridColumn { Id = "p", Header = "Priority", Type = DataGridCellType.Radio, Options = options, Editable = true } }, new[] { R(("p", "lo")), R(("p", "hi")) });
        var groups = cut.FindAll("fieldset.data-grid-radio-group");
        Assert.Equal(2, groups.Count);
        Assert.Equal("Priority", groups[0].QuerySelector("legend")!.TextContent);
        Assert.Equal(2, cut.FindAll("input[type='radio']").Select(r => r.GetAttribute("name")).Distinct().Count());
        Assert.True(groups[0].QuerySelector("input[value='lo']")!.HasAttribute("checked"));
        groups[0].QuerySelector("input[value='hi']")!.Change(true);
        var edit = Assert.Single(edits);
        Assert.Equal(("p", "hi", "lo"), (edit.ColumnId, edit.Value, edit.Previous));
    }

    [Fact]
    public void Section_8_92_A_ReadOnly_Radio_Column_Shows_The_Label_As_Text()
    {
        var cut = Render(new[] { new DataGridColumn { Id = "p", Header = "P", Type = DataGridCellType.Radio, Options = new DataGridOption[] { new("lo", "Low") } } }, new[] { R(("p", "lo")) });
        Assert.Empty(cut.FindAll("fieldset"));
        Assert.Equal("Low", Text(DataCell(cut, 0, 0)));
    }

    [Fact]
    public void Section_8_94_Editing_A_Link_Changes_The_Address_And_Keeps_The_Label_A_Bad_Scheme_Is_Refused()
    {
        var edits = new List<DataGridCellEdit>();
        var cut = RenderEdit(edits, new DataGridLabels { InvalidValue = (h, t) => $"{h} is not a valid {t}" },
            new[] { new DataGridColumn { Id = "l", Header = "L", Type = DataGridCellType.Link, Editable = true } }, new[] { R(("l", new DataGridLink("https://a.test", "A"))) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var input = cut.Find(".data-grid-cell-editor");
        Assert.Equal("https://a.test", input.GetAttribute("value"));
        input.Input("javascript:alert(1)");
        input.KeyDown(Key("Enter"));
        Assert.Empty(edits);
        Assert.Equal("L is not a valid link", Text(cut.Find(".data-grid-cell-error")));
        cut.Find(".data-grid-cell-editor").Input("https://b.test");
        cut.Find(".data-grid-cell-editor").KeyDown(Key("Enter"));
        Assert.Equal(new DataGridLink("https://b.test", "A"), Assert.Single(edits).Value);
    }

    [Fact]
    public void Section_8_95_Date_Exports_Typed_Time_And_Link_Export_As_Text()
    {
        var (_, text, _) = Exported(columns: new[]
        {
            new DataGridColumn { Id = "d", Header = "D", Type = DataGridCellType.Date },
            new DataGridColumn { Id = "t", Header = "T", Type = DataGridCellType.Time },
            new DataGridColumn { Id = "l", Header = "L", Type = DataGridCellType.Link },
        }, rows: new[] { R(("d", "2026-10-16"), ("t", "09:05"), ("l", new DataGridLink("https://a.test", "Home"))) }, labels: new DataGridLabels { ExportCsv = "CSV" });
        Assert.Equal("﻿D,T,L\r\n2026-10-16,09:05,Home\r\n", text);
    }

    [Fact]
    public void Section_8_96_The_Columns_Own_Hooks_Override_The_Types()
    {
        var cut = Render(new[] { new DataGridColumn { Id = "d", Header = "D", Type = DataGridCellType.Date, Format = (_, _) => "custom", Align = DataGridAlign.End } }, new[] { R(("d", "2026-10-16")) });
        Assert.Equal("custom", Text(DataCell(cut, 0, 0)));
        Assert.Equal("end", DataCell(cut, 0, 0).GetAttribute("data-align"));
    }

    [Fact]
    public void Section_8_97_A_Column_Without_A_Type_Is_Untouched()
    {
        var cut = Render(new[] { new DataGridColumn { Id = "x", Header = "X" } }, new[] { R(("x", "plain")) });
        Assert.False(DataCell(cut, 0, 0).HasAttribute("data-cell-type"));
        Assert.Equal("plain", Text(DataCell(cut, 0, 0)));
    }

    // ---- Time zone, person, file, rollup, formula (§8.98–§8.119) ----

    private static readonly DataGridOption[] Zones = { new("Europe/London", "London"), new("America/New_York", "New York") };

    [Fact]
    public void Section_8_98_TimeZone_Shows_The_Time_And_The_Zone_Id_As_Given_Never_Converted()
    {
        var column = new[] { new DataGridColumn { Id = "t", Header = "T", Type = DataGridCellType.TimeZone } };
        Assert.Equal("14:30 Europe/London", Text(DataCell(Render(column, new[] { R(("t", new DataGridZonedTime("14:30", "Europe/London"))) }), 0, 0)));
        Assert.Equal("09:00 +01:00", Text(DataCell(Render(column, new[] { R(("t", new DataGridZonedTime("09:00", "+01:00"))) }), 0, 0)));
    }

    [Fact]
    public void Section_8_99_TimeZone_Sorts_By_The_UTC_Minute_At_The_Reference_Date_Else_By_The_Stated_Time()
    {
        var rows = new[]
        {
            R(("t", new DataGridZonedTime("13:00", "America/New_York"))), // 17:00 UTC in July
            R(("t", new DataGridZonedTime("17:30", "Europe/London"))), // 16:30 UTC
            R(("t", new DataGridZonedTime("10:00", "+00:00"))), // 10:00 UTC
        };
        string[] Times(IRenderedComponent<DataGrid> cut) => Enumerable.Range(0, 3).Select(i => Text(DataCell(cut, i, 0))[..5]).ToArray();
        var withReference = Render(new[] { new DataGridColumn { Id = "t", Header = "T", Type = DataGridCellType.TimeZone, Sortable = true, ReferenceDate = "2026-07-01" } }, rows,
            p => p.Add(x => x.Sort, new DataGridSort("t", DataGridSortDirection.Ascending)));
        Assert.Equal(new[] { "10:00", "17:30", "13:00" }, Times(withReference));
        var without = Render(new[] { new DataGridColumn { Id = "t", Header = "T", Type = DataGridCellType.TimeZone, Sortable = true } }, rows,
            p => p.Add(x => x.Sort, new DataGridSort("t", DataGridSortDirection.Ascending)));
        Assert.Equal(new[] { "10:00", "13:00", "17:30" }, Times(without));
    }

    [Fact]
    public void AddingZeroSecondsDoesNotCreateAnEditOrChangeStoredPrecisionOnZoneChange()
    {
        var edits = new List<DataGridCellEdit>();
        var column = new DataGridColumn { Id = "t", Header = "Start", Type = DataGridCellType.TimeZone, Editable = true, TimeZones = Zones };
        var cut = RenderEdit(edits, null, new[] { column }, new[] { R(("t", new DataGridZonedTime("09:30", "Europe/London"))) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        cut.Find("input[type='time']").Input("09:30:00");
        cut.Find("input[type='time']").KeyDown(Key("Enter"));
        Assert.Empty(edits);
        Press(DataCell(cut, 0, 0), "F2");
        cut.Find("input[type='time']").Input("09:30:00");
        cut.Find(".data-grid-zone-editor").Change("America/New_York");
        cut.Find(".data-grid-zone-editor").KeyDown(Key("Enter"));
        Assert.Equal(new DataGridZonedTime("09:30", "America/New_York"), Assert.Single(edits).Value);
    }

    [Theory]
    [InlineData("09:30:00", "09:30", false)]
    [InlineData("09:30", "09:30:00", false)]
    [InlineData("09:30", "09:30:01", true)]
    public void TimeInputsOnlyReportRealChanges(string stored, string draft, bool changed)
    {
        var edits = new List<DataGridCellEdit>();
        var column = new DataGridColumn { Id = "t", Header = "Start", Type = DataGridCellType.Time, Editable = true };
        var cut = RenderEdit(edits, null, new[] { column }, new[] { R(("t", stored)) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        cut.Find("input[type='time']").Input(draft);
        cut.Find("input[type='time']").KeyDown(Key("Enter"));
        if (changed) Assert.Equal(draft, Assert.Single(edits).Value);
        else Assert.Empty(edits);
    }

    [Fact]
    public void Section_8_100_The_TimeZone_Editor_Is_A_Time_Field_And_A_Zone_Select_Commit_Reports_Both()
    {
        var edits = new List<DataGridCellEdit>();
        var cut = RenderEdit(edits, new DataGridLabels { TimeZone = h => $"{h} zone" },
            new[] { new DataGridColumn { Id = "t", Header = "Start", Type = DataGridCellType.TimeZone, Editable = true, TimeZones = Zones } }, new[] { R(("t", new DataGridZonedTime("09:00", "Europe/London"))) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        Assert.Equal("09:00", cut.Find("input[type='time']").GetAttribute("value"));
        var zone = cut.Find("select[aria-label='Start zone']");
        zone.Change("America/New_York");
        zone.KeyDown(Key("Enter"));
        Assert.Equal(new DataGridZonedTime("09:00", "America/New_York"), Assert.Single(edits).Value);
    }

    [Fact]
    public void Section_8_101_Person_Shows_Names_As_Text_Avatars_Are_Decorative_MorePeople_Counts_The_Rest()
    {
        var people = new[] { new DataGridPerson("a", "Ann", "ann@x"), new DataGridPerson("b", "Bo"), new DataGridPerson("c") };
        var columns = new[]
        {
            new DataGridColumn
            {
                Id = "p", Header = "P", Type = DataGridCellType.Person, MaxPeople = 2,
                Avatar = person => b => { b.OpenElement(0, "i"); b.AddAttribute(1, "class", "av"); b.CloseElement(); },
            },
        };
        var cut = Render(columns, new[] { R(("p", people)), R(("p", new DataGridPerson("z", "Zed"))) },
            p => p.Add(x => x.Labels, new DataGridLabels { MorePeople = n => $"+{n} more", Search = "Search" }));
        Assert.Equal(new[] { "Ann", "Bo" }, DataCell(cut, 0, 0).QuerySelectorAll(".data-grid-person-name").Select(Text).ToArray());
        Assert.Equal("+1 more", Text(DataCell(cut, 0, 0).QuerySelector(".data-grid-people-more")!));
        Assert.Equal("true", DataCell(cut, 0, 0).QuerySelector(".data-grid-avatar")!.GetAttribute("aria-hidden"));
        cut.Find(".data-grid-search").Input("ann@x");
        Assert.Single(BodyRows(cut));
    }

    [Fact]
    public void Section_8_102_A_Person_With_No_Name_Falls_Back_To_The_Id_Export_Is_The_Names_Joined()
    {
        var (_, text, cut) = Exported(columns: new[] { new DataGridColumn { Id = "p", Header = "P", Type = DataGridCellType.Person } },
            rows: new[] { R(("p", new[] { new DataGridPerson("a", "Ann"), new DataGridPerson("u7") })) }, labels: new DataGridLabels { ExportCsv = "CSV" });
        Assert.Equal("Annu7", Text(DataCell(cut, 0, 0)));
        Assert.Equal("﻿P\r\nAnn; u7\r\n", text);
    }

    [Fact]
    public void Section_8_103_File_Shows_Names_A_Link_Only_For_A_Safe_Href_Sizes_Through_The_Formatter_And_Remove_Reports()
    {
        var removed = new List<DataGridFileRemove>();
        var files = new[] { new DataGridFile("1", "a.pdf", 2048, Href: "https://x.test/a.pdf"), new DataGridFile("2", "b.txt", Href: "javascript:alert(1)") };
        var cut = Render(new[] { new DataGridColumn { Id = "f", Header = "Files", Type = DataGridCellType.File, Editable = true, FormatSize = n => $"{n / 1024} KB" } }, new[] { R(("f", files)) }, p =>
        {
            p.Add(x => x.Labels, new DataGridLabels { RemoveFile = n => $"Remove {n}" });
            p.Add(x => x.OnFileRemove, EventCallback.Factory.Create<DataGridFileRemove>(this, r => removed.Add(r)));
        });
        var cell = DataCell(cut, 0, 0);
        var links = cell.QuerySelectorAll("a");
        Assert.Single(links);
        Assert.Equal("https://x.test/a.pdf", links[0].GetAttribute("href"));
        Assert.Equal("2 KB", Text(cell.QuerySelector(".data-grid-file-size")!));
        Assert.Equal("Files", cell.QuerySelector("input[type='file']")!.GetAttribute("aria-label"));
        cut.Find("button[aria-label='Remove b.txt']").Click();
        Assert.Equal("2", Assert.Single(removed).FileId);
    }

    [Fact]
    public void Section_8_103_The_File_Input_Reports_The_Chosen_Files_And_Uploads_Nothing()
    {
        var chosen = new List<DataGridFilesSelected>();
        var cut = Render(new[] { new DataGridColumn { Id = "f", Header = "Files", Type = DataGridCellType.File, Editable = true } }, new[] { R(("f", Array.Empty<DataGridFile>())) },
            p => p.Add(x => x.OnFilesSelected, EventCallback.Factory.Create<DataGridFilesSelected>(this, e => chosen.Add(e))));
        cut.FindComponent<InputFile>().UploadFiles(InputFileContent.CreateFromText("hello", "c.txt"));
        var selection = Assert.Single(chosen);
        Assert.Equal("c.txt", selection.Files.Single().Name);
        Assert.Equal("f", selection.ColumnId);
    }

    [Fact]
    public void Section_8_104_File_Sorts_By_First_Name_Then_Count()
    {
        var cut = Render(new[] { new DataGridColumn { Id = "f", Header = "F", Type = DataGridCellType.File, Sortable = true } },
            new[] { R(("f", new[] { new DataGridFile("1", "b", null) })), R(("f", new[] { new DataGridFile("2", "a"), new DataGridFile("3", "z") })) },
            p => p.Add(x => x.Sort, new DataGridSort("f", DataGridSortDirection.Ascending)));
        Assert.Equal("az", Text(DataCell(cut, 0, 0)));
    }

    [Fact]
    public void Section_8_105_Rollup_Derives_Its_Number_From_The_Related_Values_Empty_Is_Empty_Count_Of_None_Is_Zero()
    {
        var columns = new[]
        {
            new DataGridColumn { Id = "h", Header = "Hours", Type = DataGridCellType.Rollup, Aggregate = DataGridAggregate.Sum, ResultType = DataGridResultType.Number },
            new DataGridColumn { Id = "c", Header = "Count", Type = DataGridCellType.Rollup, Aggregate = DataGridAggregate.Count, Relation = r => (IEnumerable<object?>)r["h"]! },
        };
        var rows = new[] { R(("h", new object?[] { 1, 2, 3 }), ("c", null)), R(("h", new object?[0]), ("c", null)), R(("h", new object?[] { null, "x" }), ("c", null)) };
        var cut = Render(columns, rows);
        Assert.Equal("6", Text(DataCell(cut, 0, 0)));
        Assert.Equal("", Text(DataCell(cut, 1, 0)));
        Assert.Equal("0", Text(DataCell(cut, 1, 1)));
        Assert.Equal("end", DataCell(cut, 0, 0).GetAttribute("data-align"));
    }

    [Fact]
    public void Section_8_106_Aggregates_Avg_Median_Min_Max_Range_CountUnique_PercentTrue_PercentEmpty_And_A_Custom_Reduce()
    {
        var values = new object?[] { 1, 2, 2, 9 };
        Assert.Equal(3.5, CellTypes.AggregateValues(DataGridAggregate.Avg, values));
        Assert.Equal(2d, CellTypes.AggregateValues(DataGridAggregate.Median, values));
        Assert.Equal(1d, CellTypes.AggregateValues(DataGridAggregate.Min, values));
        Assert.Equal(9d, CellTypes.AggregateValues(DataGridAggregate.Max, values));
        Assert.Equal(8d, CellTypes.AggregateValues(DataGridAggregate.Range, values));
        Assert.Equal(3, CellTypes.AggregateValues(DataGridAggregate.CountUnique, values));
        Assert.Null(CellTypes.AggregateValues(DataGridAggregate.PercentTrue, values));
        Assert.Equal(0d, CellTypes.AggregateValues(DataGridAggregate.PercentEmpty, values));
        Assert.Equal(50d, CellTypes.AggregateValues(DataGridAggregate.PercentTrue, new object?[] { true, false }));
        Assert.Null(CellTypes.AggregateValues(DataGridAggregate.Sum, Array.Empty<object?>()));
        Assert.Equal(0, CellTypes.AggregateValues(DataGridAggregate.Count, Array.Empty<object?>()));
        var cut = Render(new[] { new DataGridColumn { Id = "x", Header = "x", Type = DataGridCellType.Rollup, Reduce = (v, _) => v.Count * 10, Relation = r => (IEnumerable<object?>)r["v"]! } }, new[] { R(("v", values)) });
        Assert.Equal("40", Text(DataCell(cut, 0, 0)));
    }

    [Fact]
    public void Section_8_107_A_Rollup_Cell_Is_ReadOnly_The_Header_Carries_Its_Description()
    {
        var cut = Render(new[] { new DataGridColumn { Id = "h", Header = "Hours", Type = DataGridCellType.Rollup, Aggregate = DataGridAggregate.Sum, Editable = true } }, new[] { R(("h", new object?[] { 1, 2 })) },
            p => p.Add(x => x.Labels, new DataGridLabels { RollupDescription = h => $"Sum of {h}", EditCell = (_, _) => "Edit" }));
        var cell = DataCell(cut, 0, 0);
        Assert.Equal("true", cell.GetAttribute("aria-readonly"));
        Assert.True(cell.HasAttribute("data-readonly"));
        cell.FocusIn(new FocusEventArgs());
        Press(cell, "F2");
        cell.DoubleClick();
        Assert.Empty(cut.FindAll(".data-grid-cell-editor"));
        Assert.Empty(cut.FindAll(".data-grid-edit-button"));
        var describedBy = cut.Find(".data-table-head .data-table-th").GetAttribute("aria-describedby")!;
        Assert.Equal("Sum of Hours", cut.Find($"#{describedBy}").TextContent);
    }

    [Fact]
    public void Section_8_108_Rollup_Sorts_And_Exports_On_The_Typed_Result()
    {
        var (_, text, cut) = Exported(columns: new[] { new DataGridColumn { Id = "h", Header = "H", Type = DataGridCellType.Rollup, Aggregate = DataGridAggregate.Sum, ResultType = DataGridResultType.Number, Sortable = true } },
            rows: new[] { R(("h", new object?[] { 5 })), R(("h", new object?[] { 1, 1 })) }, configure: p => p.Add(x => x.Sort, new DataGridSort("h", DataGridSortDirection.Ascending)), labels: new DataGridLabels { ExportCsv = "CSV" });
        Assert.Equal("2", Text(DataCell(cut, 0, 0)));
        Assert.Equal("﻿H\r\n2\r\n5\r\n", text);
    }

    private static DataGridFormulaResult Evaluate(string expression, DataGridFormulaContext context)
    {
        var m = System.Text.RegularExpressions.Regex.Match(expression, @"^=\s*(\d+)\s*/\s*(\d+)$");
        if (m.Success) return int.Parse(m.Groups[2].Value) == 0 ? DataGridFormulaResult.Error("Division by zero") : DataGridFormulaResult.Of(double.Parse(m.Groups[1].Value) / double.Parse(m.Groups[2].Value));
        if (expression == "=ROWS") return DataGridFormulaResult.Of(context.Rows.Count);
        if (expression == "=THROW") throw new InvalidOperationException("boom");
        return DataGridFormulaResult.Of(context.Row["n"]);
    }

    [Fact]
    public void Section_8_109_Formula_Shows_The_Result_Of_The_Consumers_Evaluate_Computed_Once_Per_Row()
    {
        var calls = 0;
        var column = new DataGridColumn { Id = "f", Header = "F", Type = DataGridCellType.Formula, ResultType = DataGridResultType.Number, Evaluate = (e, c) => { calls++; return Evaluate(e, c); } };
        var cut = Render(new[] { column }, new[] { R(("f", "=6/3")), R(("f", "=ROWS")) });
        Assert.Equal("2", Text(DataCell(cut, 0, 0)));
        Assert.Equal("2", Text(DataCell(cut, 1, 0)));
        Assert.Equal(2, calls);
    }

    [Fact]
    public void Section_8_110_A_Formula_Error_Is_Plain_Text_With_DataError_A_Thrown_Error_Becomes_Its_Message()
    {
        var cut = Render(new[] { new DataGridColumn { Id = "f", Header = "F", Type = DataGridCellType.Formula, Evaluate = Evaluate } }, new[] { R(("f", "=1/0")), R(("f", "=THROW")), R(("f", "=4/2")) });
        Assert.Equal("Division by zero", Text(DataCell(cut, 0, 0)));
        Assert.True(DataCell(cut, 0, 0).HasAttribute("data-error"));
        Assert.Equal("boom", Text(DataCell(cut, 1, 0)));
        Assert.False(DataCell(cut, 2, 0).HasAttribute("data-error"));
    }

    [Fact]
    public void Section_8_111_The_Formula_Editor_Shows_The_Expression_Commits_An_Expression_And_Is_Named_By_FormulaEditor()
    {
        var edits = new List<DataGridCellEdit>();
        var cut = RenderEdit(edits, new DataGridLabels { FormulaEditor = h => $"{h} expression" },
            new[] { new DataGridColumn { Id = "f", Header = "F", Type = DataGridCellType.Formula, Evaluate = Evaluate, Editable = true } }, new[] { R(("f", "=6/3")) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var input = cut.Find("input[aria-label='F expression']");
        Assert.Equal("=6/3", input.GetAttribute("value"));
        input.Input("=8/2");
        input.KeyDown(Key("Enter"));
        var edit = Assert.Single(edits);
        Assert.Equal(("f", "=8/2", "=6/3"), (edit.ColumnId, edit.Value, edit.Previous));
    }

    [Fact]
    public void Section_8_112_Validate_Refuses_An_Expression_With_The_Engines_Message()
    {
        var edits = new List<DataGridCellEdit>();
        var cut = RenderEdit(edits, null,
            new[] { new DataGridColumn { Id = "f", Header = "F", Type = DataGridCellType.Formula, Evaluate = Evaluate, Editable = true, Validate = (v, row) => Evaluate(v!.ToString()!, new DataGridFormulaContext(row, Array.Empty<DataGridRow>(), "f")) is DataGridFormulaError e ? e.Message : null } },
            new[] { R(("f", "=6/3")) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        var input = cut.Find(".data-grid-cell-editor");
        input.Input("=1/0");
        input.KeyDown(Key("Enter"));
        Assert.Empty(edits);
        Assert.Equal("true", cut.Find(".data-grid-cell-editor").GetAttribute("aria-invalid"));
        Assert.Equal("Division by zero", Text(cut.Find(".data-grid-cell-error")));
    }

    [Fact]
    public void Section_8_113_Formula_Export_Is_The_Typed_Result_Or_The_Error_Text_Sort_And_Filter_Use_The_Result()
    {
        var (_, text, cut) = Exported(columns: new[] { new DataGridColumn { Id = "f", Header = "F", Type = DataGridCellType.Formula, Evaluate = Evaluate, Sortable = true, ResultType = DataGridResultType.Number } },
            rows: new[] { R(("f", "=9/3")), R(("f", "=1/0")), R(("f", "=4/2")) }, configure: p => p.Add(x => x.Sort, new DataGridSort("f", DataGridSortDirection.Ascending)),
            labels: new DataGridLabels { ExportCsv = "CSV", Search = "Search" });
        Assert.Equal("2", Text(DataCell(cut, 0, 0)));
        Assert.Equal("﻿F\r\n2\r\n3\r\nDivision by zero\r\n", text);
        cut.Find(".data-grid-search").Input("division");
        Assert.Single(BodyRows(cut));
    }

    [Fact]
    public void Section_8_114_A_Person_Cell_Is_ReadOnly_Without_A_PersonEditor_With_One_The_Editor_Gets_Commit()
    {
        var edits = new List<DataGridCellEdit>();
        var cut = RenderEdit(edits, null, new[] { new DataGridColumn { Id = "p", Header = "P", Type = DataGridCellType.Person, Editable = true } }, new[] { R(("p", new DataGridPerson("a", "Ann"))) });
        DataCell(cut, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(cut, 0, 0), "F2");
        Assert.Empty(cut.FindAll("[data-pick]"));
        var withEditor = RenderEdit(edits, null, new[]
        {
            new DataGridColumn
            {
                Id = "p", Header = "P", Type = DataGridCellType.Person, Editable = true,
                PersonEditor = ctx => b => { b.OpenElement(0, "button"); b.AddAttribute(1, "type", "button"); b.AddAttribute(2, "data-pick", ""); b.AddAttribute(3, "onclick", EventCallback.Factory.Create(this, () => ctx.Commit(new DataGridPerson("b", "Bo")))); b.AddContent(4, "pick"); b.CloseElement(); },
            },
        }, new[] { R(("p", new DataGridPerson("a", "Ann"))) });
        DataCell(withEditor, 0, 0).FocusIn(new FocusEventArgs());
        Press(DataCell(withEditor, 0, 0), "F2");
        withEditor.Find("[data-pick]").Click();
        var edit = Assert.Single(edits);
        Assert.Equal(("p", new DataGridPerson("b", "Bo"), new DataGridPerson("a", "Ann")), (edit.ColumnId, (DataGridPerson)edit.Value!, (DataGridPerson)edit.Previous!));
    }

    [Fact]
    public void Section_8_116_TimeZone_ExportUtc_Adds_A_UTC_Column_At_The_Reference_Date_Absent_Without_The_Label_Or_A_Reference_Date()
    {
        var rows = new[] { R(("t", new DataGridZonedTime("13:00", "America/New_York"))), R(("t", new DataGridZonedTime("09:00", "+01:00"))) };
        string Run(DataGridColumn column, DataGridLabels labels) => Exported(columns: new[] { column }, rows: rows, labels: labels).Text;
        var withLabel = new DataGridLabels { ExportCsv = "CSV", ExportUtcHeader = h => $"{h} (UTC)" };
        var column = new DataGridColumn { Id = "t", Header = "Start", Type = DataGridCellType.TimeZone, ExportUtc = true, ReferenceDate = "2026-07-01" };
        Assert.Equal("﻿Start,Start (UTC)\r\n13:00 America/New_York,17:00\r\n09:00 +01:00,08:00\r\n", Run(column, withLabel));
        Assert.Equal("﻿Start\r\n13:00 America/New_York\r\n09:00 +01:00\r\n", Run(column with { ReferenceDate = null }, withLabel));
        Assert.Equal("﻿Start\r\n13:00 America/New_York\r\n09:00 +01:00\r\n", Run(column, new DataGridLabels { ExportCsv = "CSV" }));
    }

    [Fact]
    public void Section_8_117_Person_ExportAs_Email_Exports_The_Emails_Joined()
    {
        var (_, text, _) = Exported(columns: new[] { new DataGridColumn { Id = "p", Header = "P", Type = DataGridCellType.Person, ExportAs = DataGridExportAs.Email } },
            rows: new[] { R(("p", new[] { new DataGridPerson("a", "Ann", "ann@x"), new DataGridPerson("b", "Bo", "bo@x") })), R(("p", new[] { new DataGridPerson("c", "Cy") })) },
            labels: new DataGridLabels { ExportCsv = "CSV" });
        Assert.Equal("﻿P\r\nann@x; bo@x\r\n\r\n", text);
    }

    [Fact]
    public void Section_8_119_ExportFormulas_Keeps_Live_Formulas_In_Xlsx_Only_Csv_Still_Carries_The_Result()
    {
        var column = new DataGridColumn { Id = "f", Header = "F", Type = DataGridCellType.Formula, Evaluate = (e, _) => DataGridFormulaResult.Of(double.Parse(e[1..]) * 2) };
        var rows = new[] { R(("f", "=21")) };
        var labels = new DataGridLabels { ExportCsv = "CSV", ExportExcel = "Excel" };
        var (_, csv, _) = Exported(p => p.Add(x => x.ExportFormulas, true), "csv", new[] { column }, rows, labels);
        Assert.Equal("﻿F\r\n42\r\n", csv);
        var (_, live, _) = Exported(p => p.Add(x => x.ExportFormulas, true), "xlsx", new[] { column }, rows, labels);
        Assert.Contains("<f>21</f><v>42</v>", Encoding.UTF8.GetString(Exported(p => p.Add(x => x.ExportFormulas, true), "xlsx", new[] { column }, rows, labels).File!.Bytes));
        Assert.DoesNotContain("<f>", Encoding.UTF8.GetString(Exported(null, "xlsx", new[] { column }, rows, labels).File!.Bytes));
        Assert.Contains("<v>42</v>", Encoding.UTF8.GetString(Exported(null, "xlsx", new[] { column }, rows, labels).File!.Bytes));
        _ = live;
    }

    // §8.150–§8.151: focus follows the record, and an unknown total.
    [Fact]
    public void Section_8_150_The_Roving_Cell_Stays_On_The_Same_Record_When_The_Rows_Change_Order()
    {
        var cols = new[] { new DataGridColumn { Id = "name", Header = "Name" } };
        DataGridRow Person(string id, string name) => new() { ["id"] = id, ["name"] = name };
        var people = new[] { Person("a", "Ann"), Person("b", "Bob"), Person("c", "Cara") };
        var cut = Render(cols, people, p => p.Add(x => x.RowId, (row, _) => (string)row["id"]!));
        DataCell(cut, 1, 0).FocusIn(new FocusEventArgs());
        Assert.Contains("Bob", Text(Tabbable(cut).Single()));
        cut.Render(p => p.Add(x => x.Rows, new[] { people[2], people[0], people[1] }));
        Assert.Contains("Bob", Text(Tabbable(cut).Single()));
    }

    [Fact]
    public void Section_8_151_RowCountUnknown_Sets_AriaRowcount_To_Minus_One()
    {
        var cut = Render(configure: p => p.Add(x => x.RowCountUnknown, true));
        Assert.Equal("-1", cut.Find("[role=grid]").GetAttribute("aria-rowcount"));
    }

    [Fact]
    public void Section_8_152_CoverageLabel_Is_Above_The_Rows_And_Describes_The_Table()
    {
        const string coverage = "Results from the last 12 months, newest first. The laboratory system did not answer.";
        var cut = Render(configure: p => p.Add(x => x.CoverageLabel, coverage));
        var line = cut.Find(".data-grid-coverage");
        Assert.Equal(coverage, line.TextContent);
        Assert.Equal(line.Id, cut.Find("table.data-table").GetAttribute("aria-describedby"));
        Assert.True(cut.Markup.IndexOf("data-grid-coverage") < cut.Markup.IndexOf("<table"));
    }
}
