// Leaving a cell editor (§8.176, §8.177, tasks.md P89-T1g).

using System;
using System.Collections.Generic;
using System.Linq;
using AngleSharp.Dom;
using Bunit;
using LilyBlazorHeadless.Components;
using LilyDesignSystem.Blazor.Helpers;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class DataGridLeaveEditorTests : BunitContext
{
    private readonly List<DataGridCellEdit> _made = new();
    private IReadOnlyList<string> _selected = Array.Empty<string>();
    private DataGridRow[] _rows =
    {
        new() { ["id"] = "1", ["name"] = "Ann", ["dose"] = 5 },
        new() { ["id"] = "2", ["name"] = "Bo", ["dose"] = 6 },
        new() { ["id"] = "3", ["name"] = "Cy", ["dose"] = 7 },
    };
    private IRenderedComponent<DataGrid> _cut = null!;

    private readonly BunitJSModuleInterop Dom;

    public DataGridLeaveEditorTests()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        Dom = JSInterop.SetupModule(DataGrid.ModulePath);
        Dom.Mode = JSRuntimeMode.Loose;
    }

    /// <summary>A grid sorted by dose, so an edited dose can move its row.</summary>
    private void Mount()
    {
        _cut = Render<DataGrid>(p => p
            .Add(x => x.Label, "G")
            .Add(x => x.Columns, new DataGridColumn[]
            {
                new() { Id = "name", Header = "Name", Sortable = true },
                new() { Id = "dose", Header = "Dose", Sortable = true, Editable = true, Editor = DataGridEditor.Number },
            })
            .Add(x => x.Rows, _rows)
            .Add(x => x.RowId, (row, _) => (string)row["id"]!)
            .Add(x => x.Sort, new DataGridSort("dose", DataGridSortDirection.Ascending))
            .Add(x => x.SelectionMode, DataGridSelectionMode.Multiple)
            .Add(x => x.SelectedChanged, EventCallback.Factory.Create<IReadOnlyList<string>>(this, ids => _selected = ids))
            .Add(x => x.OnCellEdit, EventCallback.Factory.Create<DataGridCellEdit>(this, edit =>
            {
                _made.Add(edit);
                _rows = _rows.Select(row =>
                {
                    if ((string)row["id"]! != edit.RowId) return row;
                    var copy = new DataGridRow();
                    foreach (var (key, value) in row) copy[key] = value;
                    copy[edit.ColumnId] = edit.Value;
                    return copy;
                }).ToArray();
                _cut.Render(p => p.Add(x => x.Rows, _rows));
            })));
    }

    private IElement Root => _cut.Find(".data-grid");
    private IElement Editor => _cut.Find(".data-grid-cell-editor");
    private bool IsOpen => _cut.FindAll(".data-grid-cell-editor").Count > 0;
    private IElement Cell(int row, int col) => _cut.Find($".data-table-body [data-row='{row}'][data-col='{col}']");
    private string Names => string.Join(" ", Enumerable.Range(0, 3).Select(row => Cell(row, 1).TextContent.Trim()));
    private static KeyboardEventArgs Key(string key) => new() { Key = key };

    /// <summary>The calls that move the focus to a cell, as the function and the cell's id.</summary>
    private List<string> FocusCalls => Dom.Invocations.Where(i => i.Identifier is "focusOn" or "focusIfAway").Select(i => $"{i.Identifier} {i.Arguments[0]}").ToList();

    private void Open(string draft)
    {
        Cell(0, 2).FocusIn(new FocusEventArgs());
        Cell(0, 2).DoubleClick();
        Editor.Input(draft);
    }

    [Fact]
    public void Section_8_176_Leaving_The_Editor_Saves_And_Does_Not_Call_The_Focus_Back()
    {
        Mount();
        Open("9");
        var before = FocusCalls.Count;
        Editor.Blur();
        Assert.False(IsOpen);
        Assert.Equal("Bo Cy Ann", Names);
        // Only for another window that took the focus: the cell has it on the way back.
        var call = Assert.Single(FocusCalls.Skip(before));
        Assert.StartsWith("focusIfAway ", call);
        Assert.EndsWith("-cell-2-2", call);
    }

    [Theory]
    [InlineData("Enter", "-cell-2-2")]
    [InlineData("Escape", "-cell-0-2")]
    public void Section_8_176_Enter_And_Escape_Give_The_Focus_To_The_Cell_Where_Its_Record_Is(string key, string cell)
    {
        Mount();
        Open("9");
        Editor.KeyDown(Key(key));
        Assert.False(IsOpen);
        Assert.StartsWith("focusOn ", FocusCalls[^1]);
        Assert.EndsWith(cell, FocusCalls[^1]);
    }

    [Fact]
    public async Task Section_8_176_A_Focus_Event_From_A_Cell_As_It_Was_Drawn_Before_Its_Row_Moved_Is_Its_Records()
    {
        Mount();
        Open("9");
        // Blazor gives the focus back to the editor as it moves the row, so the old cell's handler runs after the move.
        var asDrawn = _cut.FindComponents<DataTableTD>().First(td => td.Markup.Contains("data-grid-cell-editor")).Instance;
        var focusIn = (EventCallback<FocusEventArgs>)asDrawn.AdditionalAttributes!["onfocusin"];
        Editor.KeyDown(Key("Enter"));
        await _cut.InvokeAsync(() => focusIn.InvokeAsync(new FocusEventArgs()));
        _cut.Render();
        Assert.Equal("0", Cell(2, 2).GetAttribute("tabindex"));
        Assert.Equal("-1", Cell(0, 2).GetAttribute("tabindex"));
    }

    [Fact]
    public void Section_8_177_A_Press_On_Another_Control_Saves_On_The_Release_And_The_Click_Reaches_Its_Record()
    {
        Mount();
        Open("9");
        var checkbox = Cell(1, 0).QuerySelector("input")!; // Bo's
        checkbox.MouseDown();
        Editor.Blur();
        Assert.Empty(_made);
        Assert.Equal("Ann Bo Cy", Names); // nothing has moved under the pointer
        checkbox.MouseUp();
        Assert.Equal(9d, Assert.Single(_made).Value);
        Assert.Equal("Bo Cy Ann", Names);
        Cell(0, 0).QuerySelector("input")!.Click();
        Assert.Equal(new[] { "2" }, _selected);
    }

    [Theory]
    [InlineData("onmouseleave")]
    [InlineData("oncontextmenu")]
    [InlineData("ondragstart")]
    public void Section_8_177_A_Press_That_Ends_Without_A_Click_Saves_Then(string end)
    {
        Mount();
        Open("9");
        Root.MouseDown();
        Editor.Blur();
        Assert.Empty(_made);
        Root.TriggerEvent(end, end == "ondragstart" ? new DragEventArgs() : new MouseEventArgs());
        Assert.Single(_made);
        Assert.False(IsOpen);
    }

    [Fact]
    public void Section_8_177_An_Old_Press_Is_Forgotten()
    {
        Mount();
        Open("8");
        Root.MouseDown();
        Editor.KeyDown(Key("Escape"));
        Open("9");
        Root.MouseUp(); // the end of a press that did not leave the editor
        Assert.Empty(_made);
        Root.MouseDown();
        Editor.KeyDown(Key("Escape"));
        Open("9");
        Editor.Blur();
        Assert.Single(_made);
    }

    [Fact]
    public void Section_8_177_The_Root_Listens_Only_While_An_Editor_Is_Open_And_Leaves_A_Consumers_Handler_Alone()
    {
        Mount();
        Assert.False(Root.HasAttribute("blazor:onmousedown"));
        Open("8");
        Assert.True(Root.HasAttribute("blazor:onmousedown"));
        Assert.True(Root.HasAttribute("blazor:onmouseup"));
        Editor.KeyDown(Key("Escape"));
        Assert.False(Root.HasAttribute("blazor:onmouseup"));

        var released = 0;
        _cut.Render(p => p.AddUnmatched("onmouseup", EventCallback.Factory.Create<MouseEventArgs>(this, () => released++)));
        Open("9");
        Assert.False(Root.HasAttribute("blazor:onmousedown"));
        Root.MouseUp();
        Assert.Equal(1, released);
        Editor.Blur();
        Assert.Single(_made);
    }
}
