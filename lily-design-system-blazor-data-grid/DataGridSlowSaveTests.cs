// A save that can fail (§8.170 to §8.173, tasks.md P89-T1).

using System;
using System.Collections.Generic;
using System.Linq;
using System.Net.Http;
using System.Threading.Tasks;
using AngleSharp.Dom;
using Bunit;
using LilyDesignSystem.Blazor.Helpers;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class DataGridSlowSaveTests : TestContext
{
    private static readonly DataGridColumn[] Cols =
    {
        new() { Id = "name", Header = "Name", Editable = true },
        new() { Id = "dose", Header = "Dose", Editable = true, Editor = DataGridEditor.Number },
        new() { Id = "route", Header = "Route", Type = DataGridCellType.Radio, Editable = true, Options = new DataGridOption[] { new("oral", "Oral"), new("iv", "IV") } },
    };

    private static readonly DataGridLabels Words = new()
    {
        EditAnnouncement = (h, v) => $"{h} is now {v}",
        EditError = (h, m) => $"{h}: {m}",
        SavingEdit = h => $"Saving {h}",
        SaveFailed = h => $"{h} was not saved",
        UndoAnnouncement = (h, v) => $"{h} back to {v}",
    };

    private readonly List<DataGridCellEdit> _asked = new();
    private readonly List<DataGridCellEdit> _made = new();
    private TaskCompletionSource _server = new();
    private IRenderedComponent<DataGrid> _cut = null!;

    public DataGridSlowSaveTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    /// <summary>A grid whose saves wait for Answer, and whose rows change only once one has succeeded.</summary>
    private void Mount(Func<DataGridCellEdit, Task>? handler = null)
    {
        _cut = RenderComponent<DataGrid>(p => p
            .Add(x => x.Label, "G")
            .Add(x => x.Columns, Cols)
            .Add(x => x.Rows, new[] { new DataGridRow { ["name"] = "Ann", ["dose"] = 5, ["route"] = "oral" } })
            .Add(x => x.Labels, Words)
            .Add(x => x.CellEditHandler, handler ?? (edit => { _asked.Add(edit); return (_server = new()).Task; }))
            .Add(x => x.OnCellEdit, EventCallback.Factory.Create<DataGridCellEdit>(this, edit =>
            {
                _made.Add(edit);
                var row = new DataGridRow();
                foreach (var (key, value) in edit.Row) row[key] = value;
                row[edit.ColumnId] = edit.Value;
                _cut.SetParametersAndRender(p => p.Add(x => x.Rows, new[] { row }));
            })));
    }

    private IElement Cell(int col) => _cut.Find($".data-table-body [data-row='0'][data-col='{col}']");
    private IElement Editor => _cut.Find(".data-grid-cell-editor");
    private bool IsOpen => _cut.FindAll(".data-grid-cell-editor").Count > 0;
    private string Status => _cut.Find(".data-grid-status").TextContent;
    private IElement Radio(string id) => Cell(2).QuerySelector($"input[value='{id}']")!;
    private static KeyboardEventArgs Key(string key, bool ctrl = false) => new() { Key = key, CtrlKey = ctrl };
    private int FocusMoves => JSInterop.Invocations.Count(i => i.Arguments.Any(a => a is string js && js.StartsWith("document.getElementById(") && js.Contains("focus({preventScroll:true})")));

    private void Type(int col, string text)
    {
        Cell(col).FocusIn(new FocusEventArgs());
        Cell(col).KeyDown(Key("F2"));
        Editor.Input(text);
        Editor.KeyDown(Key("Enter"));
    }

    private void Answer(Action<TaskCompletionSource> how)
    {
        _cut.InvokeAsync(() => how(_server)).GetAwaiter().GetResult();
        _cut.WaitForState(() => _cut.FindAll("td[aria-busy]").Count == 0);
    }

    [Fact]
    public void Section_8_170_The_Cell_Is_Busy_And_Its_Editor_Open_Until_The_Save_Settles()
    {
        Mount();
        Type(0, "Bea");
        Assert.Equal("true", Cell(0).GetAttribute("aria-busy"));
        Assert.Equal("Bea", Editor.GetAttribute("value"));
        Assert.True(Editor.HasAttribute("readonly"));
        Assert.Equal("Saving Name", Status);
        Assert.Empty(_made); // nothing says it is made yet
        var before = FocusMoves;
        Answer(s => s.SetResult());
        Assert.False(IsOpen);
        Assert.Contains("Bea", Cell(0).TextContent);
        Assert.Equal("Name is now Bea", Status);
        Assert.Equal("Bea", Assert.Single(_made).Value);
        _cut.WaitForAssertion(() => Assert.True(FocusMoves > before));
        Cell(0).KeyDown(Key("z", ctrl: true));
        Assert.Equal("Ann", _asked[^1].Value);
    }

    [Fact]
    public void Section_8_171_A_Failed_Save_Keeps_The_Draft_And_Says_So_And_Can_Be_Tried_Again()
    {
        Mount();
        Type(0, "Bea");
        Answer(s => s.SetException(new HttpRequestException("Connection refused")));
        Assert.Equal("Bea", Editor.GetAttribute("value"));
        Assert.False(Editor.HasAttribute("readonly"));
        Assert.Equal("true", Editor.GetAttribute("aria-invalid"));
        Assert.Equal("Name was not saved", _cut.Find("#" + Editor.GetAttribute("aria-describedby")).TextContent);
        Assert.Equal("Name was not saved", Status);
        Editor.KeyDown(Key("Enter"));
        Answer(s => s.SetException(new DataGridSaveException("Taken by another ward")));
        Assert.Equal("Taken by another ward", _cut.Find(".data-grid-cell-error").TextContent);
        Assert.Equal("Name: Taken by another ward", Status);
        // A request that times out is a cancelled task, not a save.
        Editor.KeyDown(Key("Enter"));
        Answer(s => s.SetCanceled());
        Assert.Equal("Name was not saved", Status);
        Assert.Equal(3, _asked.Count);
        Assert.Empty(_made);
        Editor.KeyDown(Key("Escape"));
        Assert.Contains("Ann", Cell(0).TextContent);
        Cell(0).KeyDown(Key("z", ctrl: true));
        Assert.Equal(3, _asked.Count); // a save that failed is not there to undo
    }

    [Fact]
    public void Section_8_172_One_Save_At_A_Time()
    {
        Mount();
        Type(0, "Bea");
        Editor.KeyDown(Key("Enter"));
        Editor.Blur();
        Editor.KeyDown(Key("Escape"));
        Cell(1).DoubleClick();
        Radio("iv").Change("iv");
        Assert.Single(_asked);
        Assert.Equal("Bea", Editor.GetAttribute("value"));
        Assert.Null(Cell(1).QuerySelector("input"));
        Assert.True(Radio("oral").HasAttribute("checked"));
        Answer(s => s.SetResult());
        Type(1, "7");
        Assert.Equal(7d, _asked[^1].Value);
        Assert.Equal(2, _asked.Count);
    }

    [Fact]
    public void Section_8_172_The_Focus_Is_Not_Brought_Back_When_The_Person_Has_Moved_On()
    {
        Mount();
        Type(0, "Bea");
        Editor.Blur();
        var before = FocusMoves;
        Answer(s => s.SetResult());
        Assert.False(IsOpen);
        Assert.Equal(before, FocusMoves);
    }

    [Fact]
    public void Section_8_173_A_Radio_Choice_Or_An_Undo_That_Fails_Keeps_The_Old_Value_And_Says_So()
    {
        Mount();
        Radio("iv").Change("iv");
        Assert.Equal("true", Cell(2).GetAttribute("aria-busy"));
        // The browser has moved the dot already: the group is drawn again on the old choice, and the focus put back in it.
        Assert.Contains(JSInterop.Invocations, i => i.Arguments.Any(a => a is string js && js.Contains("input[type=radio]:checked")));
        Assert.True(Radio("oral").HasAttribute("checked"));
        Answer(s => s.SetException(new InvalidOperationException("x")));
        Assert.True(Radio("oral").HasAttribute("checked"));
        Assert.Equal("Route was not saved", Cell(2).QuerySelector(".data-grid-cell-error")!.TextContent);
        Radio("iv").Change("iv");
        Assert.Empty(_cut.FindAll(".data-grid-cell-error"));
        Answer(s => s.SetResult());
        Assert.True(Radio("iv").HasAttribute("checked"));
        foreach (var fails in new[] { true, false })
        {
            Cell(0).KeyDown(Key("z", ctrl: true));
            Assert.Equal("oral", _asked[^1].Value);
            Answer(s => { if (fails) s.SetException(new InvalidOperationException("x")); else s.SetResult(); });
            Assert.True(Radio(fails ? "iv" : "oral").HasAttribute("checked"));
            Assert.Equal(fails ? "Route was not saved" : "Route back to Oral", Status);
        }
    }

    [Fact]
    public void Section_8_170_A_Mistake_In_The_Handler_Itself_Is_Passed_On_And_The_Grid_Is_Not_Left_Busy()
    {
        Mount(_ => throw new InvalidOperationException("a bug"));
        Cell(0).FocusIn(new FocusEventArgs());
        Cell(0).KeyDown(Key("F2"));
        Editor.Input("Bea");
        Assert.Equal("a bug", Assert.Throws<InvalidOperationException>(() => Editor.KeyDown(Key("Enter"))).Message);
        Assert.Empty(_cut.FindAll("td[aria-busy]"));
        Assert.Empty(_made);
    }

    [Fact]
    public void Section_8_170_Without_A_Handler_An_Edit_Is_Made_At_Once()
    {
        Mount(_ => Task.CompletedTask);
        Type(0, "Bea");
        Assert.False(IsOpen);
        Assert.Equal("Name is now Bea", Status);
        _cut.SetParametersAndRender(p => p.Add(x => x.CellEditHandler, null));
        Type(0, "Cy");
        Assert.Equal(2, _made.Count);
    }
}
