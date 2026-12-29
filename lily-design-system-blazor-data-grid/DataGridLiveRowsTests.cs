// What a saved view, a filter and live data may do to the rows (tasks.md P100-T1 to T6).

using System.Collections.Generic;
using System.Linq;
using AngleSharp.Dom;
using Bunit;
using LilyDesignSystem.Blazor.Helpers;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class DataGridLiveRowsTests : TestContext
{
    private static DataGridRow Person(string id, string name, string allergy, int wait) => new() { ["id"] = id, ["name"] = name, ["allergy"] = allergy, ["wait"] = wait };

    private static readonly DataGridRow[] People = { Person("a", "Ann", "Latex", 30), Person("b", "Bo", "None", 20), Person("c", "Cy", "Nuts", 10) };

    private static DataGridColumn[] Cols(bool allergyHidable = true) => new[]
    {
        new DataGridColumn { Id = "name", Header = "Name", Sortable = true },
        new DataGridColumn { Id = "allergy", Header = "Allergy", Hidable = allergyHidable },
        new DataGridColumn { Id = "wait", Header = "Wait", Sortable = true, Hidable = true, Type = DataGridCellType.Number },
    };

    private static DataGridLabels Labels(bool columns = true) => new()
    {
        Search = "Search",
        ColumnVisibility = columns ? "Columns" : null,
        ColumnVisibilityOption = h => $"Show {h}",
        SelectAll = "Select all rows",
        SelectRow = r => $"Select {r}",
        HiddenSort = (h, d) => $"Sorted by {h}, {d}",
        Export = "Export",
        ExportCsv = "CSV",
    };

    public DataGridLiveRowsTests()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        JSInterop.SetupVoid("eval", _ => true).SetVoidResult();
    }

    private void Saved(string view) => JSInterop.Setup<string?>("eval", _ => true).SetResult(view);

    private IRenderedComponent<DataGrid> Render(Action<ComponentParameterCollectionBuilder<DataGrid>>? configure = null, DataGridColumn[]? columns = null, DataGridLabels? labels = null)
        => RenderComponent<DataGrid>(p =>
        {
            p.Add(x => x.Label, "G");
            p.Add(x => x.Columns, columns ?? Cols());
            p.Add(x => x.Rows, People);
            p.Add(x => x.RowId, (row, _) => (string)row["id"]!);
            p.Add(x => x.Labels, labels ?? Labels());
            configure?.Invoke(p);
        });

    private static string Heads(IRenderedComponent<DataGrid> cut) => string.Join("|", cut.FindAll(".data-table-head .data-table-th").Select(th => th.TextContent.Trim()).Where(t => t.Length > 0));
    private static string Names(IRenderedComponent<DataGrid> cut) => string.Join("|", cut.FindAll(".data-table-body .data-table-row").Select(r => People.Select(p => (string)p["name"]!).Append("Di").First(n => r.TextContent.Contains(n))));
    private static IElement SelectAll(IRenderedComponent<DataGrid> cut) => cut.Find(".data-table-head input");
    private static string Described(IRenderedComponent<DataGrid> cut) => string.Join(" ", (cut.Find("[role=grid]").GetAttribute("aria-describedby") ?? "").Split(' ', StringSplitOptions.RemoveEmptyEntries).Select(id => cut.Find("#" + id).TextContent));

    [Fact]
    public void P100_T1_A_Saved_View_Does_Not_Hide_A_Column_That_Is_No_Longer_Hidable()
    {
        Saved("""{"version":1,"hiddenColumnIds":["allergy","wait"]}""");
        Assert.Equal("Name|Allergy", Heads(Render(p => p.Add(x => x.StorageKey, "k"), Cols(allergyHidable: false))));
    }

    [Fact]
    public void P100_T1_Nothing_Is_Hidden_With_No_Label_For_The_Control_That_Would_Bring_It_Back()
    {
        Saved("""{"version":1,"hiddenColumnIds":["allergy"]}""");
        Assert.Equal("Name|Allergy|Wait", Heads(Render(p => p.Add(x => x.StorageKey, "k"), labels: Labels(columns: false))));
    }

    [Fact]
    public void P100_T1_A_Column_The_Person_Hid_Comes_Back_When_It_Stops_Being_Hidable()
    {
        var cut = Render();
        cut.FindAll(".data-grid-column-visibility input")[0].Change(false);
        Assert.Equal("Name|Wait", Heads(cut));
        cut.SetParametersAndRender(p => p.Add(x => x.Columns, Cols(allergyHidable: false)));
        Assert.Equal("Name|Allergy|Wait", Heads(cut));
    }

    [Fact]
    public void P100_T6_OnViewRestore_Says_What_Was_Applied_And_Why_The_Rest_Was_Not()
    {
        Saved("""{"version":1,"columnWidths":{"name":-1,"wait":90},"hiddenColumnIds":["allergy","gone"],"sort":{"columnId":"","direction":"none"}}""");
        var reports = new List<DataGridViewStateReport>();
        Render(p => p.Add(x => x.StorageKey, "k").Add(x => x.OnViewRestore, r => reports.Add(r)));
        var report = Assert.Single(reports);
        Assert.Equal(new[] { "columnWidths", "hiddenColumnIds" }, report.Applied);
        Assert.Equal(new[] { new DataGridViewStateDrop("columnWidths", "invalid", "name"), new DataGridViewStateDrop("hiddenColumnIds", "unknown-column", "gone") }, report.Dropped);
    }

    [Fact]
    public void P100_T6_With_Nothing_Saved_OnViewRestore_Is_Not_Raised()
    {
        var called = false;
        Render(p => p.Add(x => x.StorageKey, "k").Add(x => x.OnViewRestore, _ => called = true));
        Assert.False(called);
    }

    [Theory]
    [InlineData("[]", "view", "unreadable")]
    [InlineData("{ not json", "view", "unreadable")]
    [InlineData("""{"version":2}""", "view", "version")]
    [InlineData("""{"columnWidths":[80]}""", "columnWidths", "invalid")]
    [InlineData("""{"hiddenColumnIds":"a"}""", "hiddenColumnIds", "invalid")]
    [InlineData("""{"sort":"a"}""", "sort", "invalid")]
    [InlineData("""{"columnOrder":[7]}""", "columnOrder", "invalid")]
    public void P100_T6_Each_Part_Left_Out_Has_A_Reason(string raw, string part, string reason)
        => Assert.Equal(new DataGridViewStateDrop(part, reason), Assert.Single(DataGridViewStates.Check(raw, null, null).Report!.Dropped));

    [Fact]
    public void P100_T2_Selected_Rows_A_Filter_Hides_Are_Exported_In_The_Current_Sort()
    {
        DataGridExport? file = null;
        var cut = Render(p => p
            .Add(x => x.SelectionMode, DataGridSelectionMode.Multiple)
            .Add(x => x.Selected, new[] { "a", "b", "c" })
            .Add(x => x.Filter, "bo")
            .Add(x => x.Sort, new DataGridSort("wait", DataGridSortDirection.Ascending))
            .Add(x => x.ExportScope, DataGridExportScope.Selected)
            .Add(x => x.OnExport, f => { file = f; }));
        Assert.Equal("Bo", Names(cut));
        cut.Find("[data-grid-export-format=csv]").Click();
        Assert.Equal(3, file!.RowCount);
        var text = System.Text.Encoding.UTF8.GetString(file.Bytes);
        Assert.True(text.IndexOf("Cy") < text.IndexOf("Bo") && text.IndexOf("Bo") < text.IndexOf("Ann"));
    }

    [Fact]
    public void P100_T2_Select_All_Leaves_Rows_The_Filter_Hides_And_The_Announcement_Counts_Them()
    {
        IReadOnlyList<string> selected = new[] { "a" };
        var labels = new DataGridLabels { SelectAll = "All", SelectionAnnouncementWithHidden = (n, hidden) => $"{n} selected, {hidden} hidden" };
        var cut = Render(p => p
            .Add(x => x.SelectionMode, DataGridSelectionMode.Multiple)
            .Add(x => x.Selected, selected)
            .Add(x => x.SelectedChanged, next => selected = next)
            .Add(x => x.Filter, "bo"), labels: labels);
        SelectAll(cut).Click();
        Assert.Equal(new[] { "a", "b" }, selected);
        Assert.Equal("2 selected, 1 hidden", cut.Find(".data-grid-status").TextContent);
        SelectAll(cut).Click();
        Assert.Equal(new[] { "a" }, selected);
    }

    [Fact]
    public void P100_T2_SelectAllScope_Sets_What_The_Checkbox_Covers_And_Its_Name_Can_Say_How_Many()
    {
        IReadOnlyList<string> selected = Array.Empty<string>();
        var cut = Render(p => p
            .Add(x => x.SelectionMode, DataGridSelectionMode.Multiple)
            .Add(x => x.SelectedChanged, next => selected = next)
            .Add(x => x.PageSize, 2), labels: new DataGridLabels { SelectAll = "All", SelectAllCount = n => $"Select {n} rows" });
        Assert.Equal("Select 3 rows", SelectAll(cut).GetAttribute("aria-label"));
        cut.SetParametersAndRender(p => p.Add(x => x.SelectAllScope, DataGridSelectAllScope.Page));
        Assert.Equal("Select 2 rows", SelectAll(cut).GetAttribute("aria-label"));
        SelectAll(cut).Click();
        Assert.Equal(new[] { "a", "b" }, selected);
        Assert.True(SelectAll(cut).HasAttribute("checked"));
    }

    [Fact]
    public void SelectAll_Mixed_State_Follows_External_Selection_Filters_And_Pages()
    {
        var cut = Render(p => p.Add(x => x.SelectionMode, DataGridSelectionMode.Multiple)
            .Add(x => x.PageSize, 2));
        bool Mixed() => JSInterop.Invocations.SelectMany(i => i.Arguments).OfType<string>()
            .Last(s => s.Contains("e.indeterminate=")).Contains("e.indeterminate=true");

        Assert.False(Mixed());
        cut.SetParametersAndRender(p => p.Add(x => x.Selected, new[] { "a" }));
        Assert.True(Mixed());
        cut.SetParametersAndRender(p => p.Add(x => x.Filter, "Ann"));
        Assert.True(SelectAll(cut).HasAttribute("checked"));
        Assert.False(Mixed());
        cut.SetParametersAndRender(p => p.Add(x => x.Filter, "").Add(x => x.SelectAllScope, DataGridSelectAllScope.Page));
        Assert.True(Mixed());
        cut.Find(".data-grid-page-next").Click();
        Assert.False(SelectAll(cut).HasAttribute("checked"));
        Assert.False(Mixed());
        cut.SetParametersAndRender(p => p.Add(x => x.SelectAllScope, DataGridSelectAllScope.All));
        Assert.True(Mixed());
    }

    [Fact]
    public async Task Shift_Uses_The_Last_Click_Even_When_Selection_Callbacks_Finish_Out_Of_Order()
    {
        var first = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var changes = new List<IReadOnlyList<string>>();
        var cut = Render(p => p.Add(x => x.SelectionMode, DataGridSelectionMode.Multiple)
            .Add(x => x.SelectedChanged, EventCallback.Factory.Create<IReadOnlyList<string>>(this, next =>
            {
                changes.Add(next);
                return changes.Count == 1 ? first.Task : Task.CompletedTask;
            })));
        IElement Row(int i) => cut.FindAll(".data-table-body input[type=checkbox]")[i];
        var pending = Row(0).ClickAsync(new MouseEventArgs());
        cut.WaitForAssertion(() => Assert.Single(changes));
        await Row(1).ClickAsync(new MouseEventArgs());
        first.SetResult();
        await pending;
        await Row(2).ClickAsync(new MouseEventArgs { ShiftKey = true });
        Assert.Equal(new[] { "b", "c" }, changes.Last());
    }

    [Theory]
    [InlineData(true, "Name Descending")]
    [InlineData(false, "Page 3")]
    public async Task A_late_callback_cannot_announce_an_older_sort_or_page(bool sort, string expected)
    {
        var first = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var calls = 0;
        Task Changed() => ++calls == 1 ? first.Task : Task.CompletedTask;
        var cut = Render(p => p.Add(x => x.PageSize, 1)
            .Add(x => x.SortChanged, EventCallback.Factory.Create<DataGridSort>(this, Changed))
            .Add(x => x.PageChanged, EventCallback.Factory.Create<int>(this, Changed)),
            labels: new DataGridLabels
            {
                SortAnnouncement = (header, direction) => $"{header} {direction}",
                PageAnnouncement = (page, _) => $"Page {page}",
            });
        IElement Button() => sort
            ? cut.FindAll(".data-grid-sort-button").Single(b => b.TextContent.Trim() == "Name")
            : cut.Find(".data-grid-page-next");
        var pending = Button().ClickAsync(new MouseEventArgs());
        cut.WaitForAssertion(() => Assert.Equal(1, calls));
        await Button().ClickAsync(new MouseEventArgs());
        first.SetResult();
        await pending;
        Assert.Equal(2, calls);
        Assert.Equal(expected, cut.Find(".data-grid-status").TextContent);
    }

    [Fact]
    public void P100_T3_A_Hidden_Column_That_Orders_The_Rows_Is_Named_Until_It_Is_Shown()
    {
        Saved("""{"version":1,"hiddenColumnIds":["wait"],"sort":{"columnId":"wait","direction":"descending"}}""");
        var cut = Render(p => p.Add(x => x.StorageKey, "k").Add(x => x.CoverageLabel, "3 of 9"));
        Assert.Equal("3 of 9 Sorted by Wait, Descending", Described(cut));
        IElement Toggle() => cut.FindAll(".data-grid-column-visibility label").Single(l => l.TextContent.Contains("Show Wait")).QuerySelector("input")!;
        Toggle().Change(true);
        Assert.Equal("3 of 9", Described(cut));
        Assert.Empty(cut.FindAll(".data-grid-hidden-sort"));
        Toggle().Change(false);
        Assert.Equal("3 of 9 Sorted by Wait, Descending", Described(cut));
    }

    [Fact]
    public void P100_T4_HoldOrder_Keeps_Each_Row_In_Place_Counts_What_Waits_Then_Applies_It()
    {
        var pending = new List<DataGridPendingRows>();
        var cut = Render(p => p
            .Add(x => x.HoldOrder, true)
            .Add(x => x.OnPendingRows, n => pending.Add(n))
            .Add(x => x.Sort, new DataGridSort("wait", DataGridSortDirection.Ascending)));
        Assert.Equal("Cy|Bo|Ann", Names(cut));
        cut.Find(".data-table-body [data-row='0'][data-col='0']").FocusIn(new FocusEventArgs());
        cut.SetParametersAndRender(p => p.Add(x => x.Rows, new[] { People[0], People[1], Person("c", "Cy", "Nuts", 99), Person("d", "Di", "None", 1) }));
        Assert.Equal("Cy|Bo|Ann", Names(cut));
        Assert.Contains("99", cut.Find(".data-table-body .data-table-row").TextContent);
        Assert.Equal(new[] { new DataGridPendingRows(1, 1, 0) }, pending);
        var focusCalls = JSInterop.Invocations.Count(i => ((string)i.Arguments[0]!).Contains("focus("));
        cut.SetParametersAndRender(p => p.Add(x => x.HoldOrder, false));
        Assert.Equal("Di|Bo|Ann|Cy", Names(cut));
        Assert.Equal(DataGridPendingRows.None, pending[^1]);
        Assert.Equal(2, pending.Count);
        // The record that held the focus has moved, so the focus is put back on its new cell.
        Assert.Contains("Cy", cut.FindAll(".data-table-body [tabindex='0']").Single().TextContent);
        Assert.Equal(focusCalls + 1, JSInterop.Invocations.Count(i => ((string)i.Arguments[0]!).Contains("focus(")));
        Assert.Contains("-cell-3-0", (string)JSInterop.Invocations.Last(i => ((string)i.Arguments[0]!).Contains("focus(")).Arguments[0]!);
    }

    [Fact]
    public void P100_T4_A_Sort_The_Person_Makes_While_Held_Applies_At_Once()
    {
        var cut = Render(p => p.Add(x => x.HoldOrder, true));
        cut.FindAll(".data-grid-sort-button").Single(b => b.TextContent.Trim() == "Wait").Click();
        Assert.Equal("Cy|Bo|Ann", Names(cut));
    }

    [Fact]
    public void A_Row_That_Moves_While_The_Focus_Is_Elsewhere_Does_Not_Take_It()
    {
        var cut = Render();
        var cell = cut.Find(".data-table-body [data-row='2'][data-col='0']");
        cell.FocusIn(new FocusEventArgs());
        cut.Find(".data-table-body [data-row='2'][data-col='0']").FocusOut(new FocusEventArgs());
        cut.Find(".data-grid-search").Input("cy");
        Assert.Equal("Cy", Names(cut));
        Assert.DoesNotContain(JSInterop.Invocations, i => ((string)i.Arguments[0]!).Contains("focus("));
    }

    private static string? IdOf(DataGridRow row) => (string)row["id"]!;

    [Fact]
    public void P100_T5_Changes_Are_Made_In_One_Step_And_The_Input_Is_Left_Alone()
    {
        var before = People.Select(p => new Dictionary<string, object?>(p)).ToList();
        var result = DataGridRowChanges.Apply(People, IdOf,
            add: new[] { Person("d", "Di", "None", 1) },
            update: new[] { new DataGridRow { ["id"] = "b", ["wait"] = 5 }, new DataGridRow { ["id"] = "b", ["allergy"] = "Egg" } },
            remove: new[] { "c" });
        Assert.Equal(new[] { "a", "b", "d" }, result.Rows.Select(IdOf));
        Assert.Same(People[0], result.Rows[0]);
        Assert.Equal(("Bo", "Egg", 5), ((string)result.Rows[1]["name"]!, (string)result.Rows[1]["allergy"]!, (int)result.Rows[1]["wait"]!));
        Assert.Equal((new[] { "d" }, new[] { "b" }, new[] { "c" }), (result.Added.ToArray(), result.Updated.ToArray(), result.Removed.ToArray()), new TupleComparer());
        Assert.Empty(result.Skipped);
        Assert.Equal(before, People.Select(p => new Dictionary<string, object?>(p)));
    }

    private sealed class TupleComparer : IEqualityComparer<(string[], string[], string[])>
    {
        public bool Equals((string[], string[], string[]) x, (string[], string[], string[]) y) => x.Item1.SequenceEqual(y.Item1) && x.Item2.SequenceEqual(y.Item2) && x.Item3.SequenceEqual(y.Item3);
        public int GetHashCode((string[], string[], string[]) obj) => 0;
    }

    [Fact]
    public void P100_T5_Each_Change_Not_Made_Is_Reported_With_Its_Reason()
    {
        var result = DataGridRowChanges.Apply(People, IdOf,
            add: new[] { Person("a", "Again", "", 0) },
            update: new[] { new DataGridRow { ["wait"] = 1 }, new DataGridRow { ["id"] = "x" } },
            remove: new[] { "y" });
        Assert.Same(People, result.Rows);
        Assert.Equal(new[]
        {
            new DataGridSkippedRowChange("remove", 0, "unknown-id", "y"),
            new DataGridSkippedRowChange("update", 0, "no-id"),
            new DataGridSkippedRowChange("update", 1, "unknown-id", "x"),
            new DataGridSkippedRowChange("add", 0, "duplicate-id", "a"),
        }, result.Skipped);
    }
}
