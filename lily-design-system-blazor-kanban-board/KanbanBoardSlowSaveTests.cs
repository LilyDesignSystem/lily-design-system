// A save that can fail (tasks.md P89-T1b): the data grid's contract (its spec §8.170 to §8.173) in this component.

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

public class KanbanBoardSlowSaveTests : BunitContext
{
    private static readonly DataGridColumn[] FieldList =
    {
        new() { Id = "points", Header = "Points", Type = DataGridCellType.Number, Editable = true },
        new() { Id = "owner", Header = "Owner", Type = DataGridCellType.Select, Editable = true, Options = new DataGridOption[] { new("a", "Ann"), new("b", "Bo") } },
    };

    private static readonly KanbanLabels Words = new()
    {
        EditAnnouncement = (_, h, v) => $"{h} is now {v}",
        EditRefused = (_, h, why) => $"{h}: {why}",
        SavingEdit = (_, h) => $"Saving {h}",
        SaveFailed = (_, h) => $"{h} was not saved",
        FieldUndoAnnouncement = (_, h, v) => $"{h} back to {v}",
        SavingTitle = t => $"Saving {t}",
        SaveTitleFailed = t => $"{t} was not saved",
        TitleEditAnnouncement = (was, now) => $"{was} is now {now}",
    };

    private readonly List<KanbanFieldEdit> _asked = new();
    private readonly List<KanbanFieldEdit> _made = new();
    private TaskCompletionSource _server = new();
    private IRenderedComponent<KanbanBoard> _cut = null!;

    public KanbanBoardSlowSaveTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private static KanbanCard[] Data(DataGridRow values, string title = "T") => new[]
    {
        new KanbanCard { Id = "t", ColumnId = "todo", Title = title, Values = values },
        new KanbanCard { Id = "u", ColumnId = "todo", Title = "U" },
    };

    /// <summary>A board whose saves wait for Answer, and whose data changes only once one has succeeded.</summary>
    private void Mount(Func<KanbanFieldEdit, Task>? handler = null)
    {
        var values = new DataGridRow { ["points"] = 3, ["owner"] = "a" };
        _cut = Render<KanbanBoard>(p => p
            .Add(x => x.Label, "B")
            .Add(x => x.Columns, new[] { new KanbanColumn { Id = "todo", Title = "To do" } })
            .Add(x => x.Cards, Data(values))
            .Add(x => x.Fields, FieldList)
            .Add(x => x.Labels, Words)
            .Add(x => x.FieldEditHandler, handler ?? (edit => { _asked.Add(edit); return (_server = new()).Task; }))
            .Add(x => x.OnFieldEdit, EventCallback.Factory.Create<KanbanFieldEdit>(this, edit =>
            {
                _made.Add(edit);
                values = new DataGridRow { ["points"] = values["points"], ["owner"] = values["owner"], [edit.FieldId] = edit.Value };
                _cut.Render(p => p.Add(x => x.Cards, Data(values)));
            })));
    }

    private IElement Field(string id) => _cut.Find($"[data-field='{id}']");
    private IElement Button(string id) => Field(id).QuerySelector(".kanban-board-field-button")!;
    private IElement Editor => _cut.Find(".kanban-board-field-editor");
    private bool IsOpen => _cut.FindAll(".kanban-board-field-editor").Count > 0;
    private string? ShownError => _cut.FindAll(".kanban-board-field-error").SingleOrDefault()?.TextContent;
    private string Status => _cut.Find(".kanban-board-status").TextContent;
    private static KeyboardEventArgs Key(string key, bool ctrl = false) => new() { Key = key, CtrlKey = ctrl };
    private void Undo() => _cut.Find("td[data-row='0'][data-col='0']").KeyDown(Key("z", ctrl: true));
    private int Scripts(string part) => JSInterop.Invocations.Count(i => i.Arguments.Any(a => a is string js && js.Contains(part)));
    private int FocusMoves => JSInterop.Invocations.Count;

    private void Type(string text)
    {
        Button("points").Click();
        Editor.Input(text);
        Editor.KeyDown(Key("Enter"));
    }

    private async Task AnswerAsync(Action<TaskCompletionSource> how)
    {
        await _cut.InvokeAsync(() => how(_server));
        _cut.WaitForState(() => _cut.FindAll("[aria-busy]").Count == 0);
    }

    [Fact]
    public async Task P89_T1b_The_Field_Is_Busy_And_Its_Editor_Open_Until_The_Save_Settles()
    {
        Mount();
        Type("8");
        Assert.Equal("true", Field("points").GetAttribute("aria-busy"));
        Assert.Equal("8", Editor.GetAttribute("value"));
        Assert.True(Editor.HasAttribute("readonly"));
        Assert.Equal("Saving Points", Status);
        Assert.Empty(_made); // nothing says it is made yet
        var before = FocusMoves;
        await AnswerAsync(s => s.SetResult());
        Assert.False(IsOpen);
        Assert.Equal("8", Button("points").TextContent);
        Assert.Equal("Points is now 8", Status);
        Assert.Equal(8d, Assert.Single(_made).Value);
        _cut.WaitForAssertion(() => Assert.True(FocusMoves > before));
    }

    [Fact]
    public async Task P89_T1b_A_Failed_Save_Keeps_The_Draft_And_Says_So_And_Can_Be_Tried_Again()
    {
        Mount();
        Type("8");
        await AnswerAsync(s => s.SetException(new HttpRequestException("Connection refused")));
        Assert.Equal("8", Editor.GetAttribute("value"));
        Assert.False(Editor.HasAttribute("readonly"));
        Assert.Equal("true", Editor.GetAttribute("aria-invalid"));
        Assert.Equal("Points was not saved", _cut.Find("#" + Editor.GetAttribute("aria-describedby")).TextContent);
        Assert.Equal("Points was not saved", Status);
        Editor.KeyDown(Key("Enter"));
        Assert.Equal("Saving Points", Status);
        await AnswerAsync(s => s.SetException(new DataGridSaveException("Taken by another ward")));
        Assert.Equal("Taken by another ward", ShownError);
        Assert.Equal("Points: Taken by another ward", Status);
        Editor.Input("9");
        Assert.Null(ShownError);
        Assert.False(Editor.HasAttribute("aria-invalid"));
        // A request that times out is a cancelled task, not a save.
        Editor.KeyDown(Key("Enter"));
        await AnswerAsync(s => s.SetCanceled());
        Assert.Equal("Points was not saved", Status);
        Assert.Empty(_made);
        Editor.KeyDown(Key("Escape"));
        Assert.Null(ShownError);
        Assert.Equal("3", Button("points").TextContent);
        Undo();
        Assert.Equal(3, _asked.Count); // a save that failed is not there to undo
    }

    [Fact]
    public async Task P89_T1b_One_Save_At_A_Time()
    {
        Mount();
        Type("8");
        Editor.KeyDown(Key("Enter"));
        Editor.Blur();
        Editor.KeyDown(Key("Escape"));
        Button("owner").Click();
        Assert.Single(_asked);
        Assert.NotNull(Field("points").QuerySelector("input"));
        await AnswerAsync(s => s.SetResult());
        // A select cannot be read-only, so a choice made while it is saved is put back.
        Button("owner").Click();
        Editor.Change("b");
        Assert.Equal("true", Editor.GetAttribute("aria-disabled"));
        Editor.Change("a");
        Assert.Equal(1, Scripts("e.value=\"b\""));
        Assert.Equal(2, _asked.Count);
        await AnswerAsync(s => s.SetException(new InvalidOperationException("x")));
        Assert.Equal("b", Editor.GetAttribute("value"));
        Assert.Equal("true", Editor.GetAttribute("aria-invalid"));
        Assert.Equal("Owner was not saved", _cut.Find("#" + Editor.GetAttribute("aria-describedby")).TextContent);
        Editor.KeyDown(Key("Enter"));
        await AnswerAsync(s => s.SetResult());
        Assert.Equal("Bo", Button("owner").TextContent);
        Assert.Equal("Owner is now Bo", Status); // the option's words, not its id (P89-T1d)
        Undo();
        await AnswerAsync(s => s.SetResult());
        Assert.Equal("Owner back to Ann", Status);
    }

    [Fact]
    public async Task P89_T1b_The_Focus_Is_Not_Brought_Back_When_The_Person_Has_Moved_On()
    {
        Mount();
        Type("8");
        Editor.Blur();
        var before = FocusMoves;
        await AnswerAsync(s => s.SetResult());
        Assert.False(IsOpen);
        Assert.Equal(before, FocusMoves);
        Type("7"); // the next editor starts afresh
        before = FocusMoves;
        await AnswerAsync(s => s.SetResult());
        _cut.WaitForAssertion(() => Assert.True(FocusMoves > before));
        Type("9");
        before = FocusMoves;
        Editor.Blur();
        Editor.Focus(); // and came back to it
        await AnswerAsync(s => s.SetResult());
        _cut.WaitForAssertion(() => Assert.True(FocusMoves > before));
    }

    [Fact]
    public async Task P89_T1b_An_Undo_That_Fails_Leaves_The_Value_And_Is_Still_There()
    {
        Mount();
        Type("8");
        await AnswerAsync(s => s.SetResult());
        Undo();
        Undo(); // waits for the first
        Button("owner").Click(); // so does an editor
        Assert.False(IsOpen);
        Assert.Equal(2, _asked.Count);
        Assert.Equal("true", Field("points").GetAttribute("aria-busy"));
        await AnswerAsync(s => s.SetException(new InvalidOperationException("x")));
        Assert.Equal("8", Button("points").TextContent);
        Assert.Equal("Points was not saved", Field("points").QuerySelector(".kanban-board-field-error")!.TextContent);
        Assert.Single(_made);
        Undo();
        Assert.Null(ShownError);
        await AnswerAsync(s => s.SetResult());
        Assert.Equal("3", Button("points").TextContent);
        Assert.Equal("Points back to 3", Status);
        Assert.Equal(new object?[] { 8d, 3, 3 }, _asked.Select(e => e.Value).ToArray());
    }

    [Fact]
    public void P89_T1b_A_Mistake_In_The_Handler_Itself_Is_Passed_On_And_The_Field_Is_Not_Left_Busy()
    {
        Mount(_ => throw new InvalidOperationException("a bug"));
        Button("points").Click();
        Editor.Input("8");
        Assert.Equal("a bug", Assert.Throws<InvalidOperationException>(() => Editor.KeyDown(Key("Enter"))).Message);
        Assert.Empty(_cut.FindAll("[aria-busy]"));
        Assert.Empty(_made);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task P89_T1b_New_Data_While_Typing_Commits_Only_When_The_Person_Has_Left(bool inEditor)
    {
        var where = JSInterop.Setup<bool>("eval", i => i.Arguments[0] is string js && js.EndsWith("return !!e&&d.activeElement===e;})()"));
        Mount();
        Button("points").Click();
        Editor.Input("8");
        var data = Data(new DataGridRow { ["points"] = 3, ["owner"] = "b" });
        _cut.Render(p => p.Add(x => x.Cards, data));
        Editor.Blur(); // Chromium sends one when the editor is drawn anew in another place
        Assert.Empty(_asked);
        await _cut.InvokeAsync(() => where.SetResult(inEditor));
        _cut.WaitForAssertion(() => Assert.Equal(inEditor ? 0 : 1, _asked.Count));
        Assert.Equal("8", Editor.GetAttribute("value"));
        // Nothing shows when the answer has been read, and until then a blur is held and, the person being in the editor,
        // dropped. So blur until one is taken as theirs.
        for (var i = 0; inEditor && _asked.Count == 0 && i < 200; i++)
        {
            Editor.Blur();
            if (_asked.Count == 0) await Task.Delay(25);
        }
        Assert.Single(_asked);
        // The person is elsewhere, so new data takes the focus from nobody.
        _cut.Render(p => p.Add(x => x.Cards, data));
        Assert.Single(where.Invocations);
    }

    [Fact]
    public void P89_T1b_Either_Parameter_Makes_The_Fields_Editable()
    {
        Mount(_ => Task.CompletedTask);
        Type("8");
        Assert.Equal("Points is now 8", Status);
        _cut.Render(p => p.Add(x => x.FieldEditHandler, null));
        Type("9");
        Assert.Equal(2, _made.Count);
        _cut.Render(p => p.Add(x => x.FieldEditHandler, _ => Task.CompletedTask).Add(x => x.OnFieldEdit, default(EventCallback<KanbanFieldEdit>)));
        Assert.NotNull(Button("points"));
        _cut.Render(p => p.Add(x => x.FieldEditHandler, null));
        Assert.Null(Button("points"));
    }

    [Fact]
    public async Task P89_T1b_A_Title_Waits_For_Its_Save_Too()
    {
        var asked = new List<KanbanTitleEdit>();
        var made = new List<KanbanTitleEdit>();
        _cut = Render<KanbanBoard>(p => p
            .Add(x => x.Label, "B")
            .Add(x => x.Columns, new[] { new KanbanColumn { Id = "todo", Title = "To do" } })
            .Add(x => x.Cards, Data(new DataGridRow()))
            .Add(x => x.Labels, Words)
            .Add(x => x.TitleEditHandler, edit => { asked.Add(edit); return (_server = new()).Task; })
            .Add(x => x.OnTitleEdit, EventCallback.Factory.Create<KanbanTitleEdit>(this, edit =>
            {
                made.Add(edit);
                _cut.Render(p => p.Add(x => x.Cards, Data(new DataGridRow(), edit.Title)));
            })));
        IElement Title(int card) => _cut.FindAll(".kanban-board-card-title")[card];
        IElement TitleEditor() => _cut.Find(".kanban-board-title-editor");
        Title(0).DoubleClick();
        TitleEditor().Input("Mend it");
        Title(0).DoubleClick(); // chooses a word in the open editor
        Assert.Equal("Mend it", TitleEditor().GetAttribute("value"));
        foreach (var key in new[] { "Enter", "Enter", "Escape" }) TitleEditor().KeyDown(Key(key));
        Title(1).DoubleClick();
        Assert.Single(asked);
        Assert.Empty(made);
        Assert.Null(Title(1).QuerySelector("input"));
        Assert.Equal("true", TitleEditor().GetAttribute("aria-busy"));
        Assert.True(TitleEditor().HasAttribute("readonly"));
        Assert.Equal("Saving T", Status);
        await AnswerAsync(s => s.SetException(new InvalidOperationException("x")));
        Assert.Equal("Mend it", TitleEditor().GetAttribute("value"));
        Assert.Equal("true", TitleEditor().GetAttribute("aria-invalid"));
        Assert.Equal("T was not saved", _cut.Find("#" + TitleEditor().GetAttribute("aria-describedby")).TextContent);
        Assert.Equal("T was not saved", Status);
        TitleEditor().Input("Mend");
        Assert.Empty(_cut.FindAll(".kanban-board-title-error"));
        TitleEditor().KeyDown(Key("Enter"));
        TitleEditor().Blur();
        var before = FocusMoves;
        await AnswerAsync(s => s.SetResult());
        Assert.Equal("T is now Mend", Status);
        Assert.Equal("Mend", Title(0).TextContent.Trim());
        Assert.Equal("Mend", Assert.Single(made).Title);
        Assert.Equal(before, FocusMoves); // the person has moved on
    }

    // ---- A press on another control while an editor is open (tasks.md P89-T1e) ----

    private IElement Root => _cut.Find("#" + _cut.Find("div.kanban-board").Id);

    [Fact]
    public void P89_T1e_A_Press_On_Another_Field_Keeps_This_One_Open_Until_The_Release()
    {
        Mount(edit => { _asked.Add(edit); return Task.CompletedTask; });
        Button("points").Click();
        Editor.Input("8");
        Button("owner").MouseDown();
        Editor.Blur();
        Assert.Empty(_asked);
        Assert.NotNull(Field("points").QuerySelector("input")); // nothing has moved under the pointer
        Button("owner").MouseUp();
        Assert.Equal(8d, Assert.Single(_asked).Value);
        Button("owner").Click();
        Assert.NotNull(Field("owner").QuerySelector("select"));
        Assert.Equal("8", Button("points").TextContent);
    }

    [Theory]
    [InlineData("onmouseleave")]
    [InlineData("oncontextmenu")]
    [InlineData("ondragstart")]
    public void P89_T1e_A_Press_That_Ends_Without_A_Click_Saves_Then(string end)
    {
        Mount();
        Button("points").Click();
        Editor.Input("8");
        Root.MouseDown();
        Editor.Blur();
        Assert.Empty(_asked);
        Root.TriggerEvent(end, end == "ondragstart" ? new DragEventArgs() : new MouseEventArgs());
        Assert.Single(_asked);
        Assert.Equal("Saving Points", Status);
    }

    [Fact]
    public void P89_T1e_Leaving_Without_A_Press_Saves_At_Once_And_An_Old_Press_Is_Forgotten()
    {
        Mount();
        Button("points").Click();
        Root.MouseDown();
        Editor.KeyDown(Key("Escape"));
        Button("points").Click();
        Editor.Input("8");
        Root.MouseUp(); // the end of a press that did not leave the editor
        Assert.Empty(_asked);
        Editor.Blur();
        Assert.Single(_asked);
    }

    [Fact]
    public void P89_T1e_An_Editor_Opened_During_An_Old_Press_Is_Saved_At_Once()
    {
        Mount();
        Button("points").Click();
        Root.MouseDown();
        Editor.KeyDown(Key("Escape"));
        Button("points").Click();
        Editor.Input("8");
        Editor.Blur();
        Assert.Single(_asked);
    }

    [Fact]
    public void P89_T1e_The_Root_Listens_Only_While_An_Editor_Is_Open_And_Leaves_A_Consumers_Handler_Alone()
    {
        Mount();
        Assert.False(Root.HasAttribute("blazor:onmousedown"));
        Button("points").Click();
        Assert.True(Root.HasAttribute("blazor:onmousedown"));
        Assert.True(Root.HasAttribute("blazor:onmouseup"));
        Editor.KeyDown(Key("Escape"));
        Assert.False(Root.HasAttribute("blazor:onmouseup"));

        var released = 0;
        _cut.Render(p => p.AddUnmatched("onmouseup", EventCallback.Factory.Create<MouseEventArgs>(this, () => released++)));
        Button("points").Click();
        Assert.False(Root.HasAttribute("blazor:onmousedown"));
        Editor.Input("8");
        Root.MouseUp();
        Assert.Equal(1, released);
        Editor.Blur();
        Assert.Single(_asked);
    }

    [Fact]
    public void P89_T1e_A_Press_Keeps_A_Title_Open_Until_The_Release()
    {
        var asked = new List<KanbanTitleEdit>();
        Mount();
        _cut.Render(p => p.Add(x => x.TitleEditHandler, edit => { asked.Add(edit); return Task.CompletedTask; }));
        _cut.FindAll(".kanban-board-card-title")[0].DoubleClick();
        _cut.Find(".kanban-board-title-editor").Input("Mend it");
        Button("owner").MouseDown();
        _cut.Find(".kanban-board-title-editor").Blur();
        Assert.Empty(asked);
        Button("owner").MouseUp();
        Assert.Equal("Mend it", Assert.Single(asked).Title);
        Assert.Empty(_cut.FindAll(".kanban-board-title-editor"));
    }
}
