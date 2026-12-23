using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class SortableListItemTests : TestContext
{
    private readonly List<string> _log = new();

    private readonly BunitJSModuleInterop _module;

    public SortableListItemTests()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        _module = JSInterop.SetupModule(SortableListItem.ModulePath);
        _module.SetupVoid("restoreMoveFocus", _ => true).SetVoidResult();
    }

    private IRenderedComponent<SortableListItem> Item(bool first = false, bool last = false, bool toEnds = false) =>
        RenderComponent<SortableListItem>(p => p
            .Add(x => x.MoveFirstLabel, toEnds ? "Move Milk to the top" : null)
            .Add(x => x.MoveLastLabel, toEnds ? "Move Milk to the bottom" : null)
            .Add(x => x.OnMoveFirst, EventCallback.Factory.Create(this, () => _log.Add("first")))
            .Add(x => x.OnMoveLast, EventCallback.Factory.Create(this, () => _log.Add("last")))
            .Add(x => x.MoveUpLabel, "Move Milk up")
            .Add(x => x.MoveDownLabel, "Move Milk down")
            .Add(x => x.First, first)
            .Add(x => x.Last, last)
            .Add(x => x.CssClass, "extra")
            .AddUnmatched("data-test", "value")
            .Add(x => x.OnMoveUp, EventCallback.Factory.Create(this, () => _log.Add("up")))
            .Add(x => x.OnMoveDown, EventCallback.Factory.Create(this, () => _log.Add("down")))
            .AddChildContent("Milk"));

    [Fact]
    public void Is_an_li_with_its_content_and_two_named_buttons()
    {
        var cut = Item();
        var li = cut.Find("li.sortable-list-item.extra");
        Assert.Equal("value", li.GetAttribute("data-test"));
        Assert.StartsWith("Milk", li.TextContent);
        Assert.Equal("Move Milk up", cut.Find(".sortable-list-item-up").GetAttribute("aria-label"));
        Assert.Equal("Move Milk down", cut.Find(".sortable-list-item-down").TextContent);
        Assert.False(cut.Find(".sortable-list-item-up").HasAttribute("aria-disabled"));
        Assert.Equal(2, cut.FindAll("button").Count);
    }

    [Fact]
    public void Move_to_the_top_and_the_bottom_are_two_more_buttons_that_report_and_take_focus_back()
    {
        var cut = Item(toEnds: true);
        Assert.Equal(
            new[] { "sortable-list-item-first", "sortable-list-item-up", "sortable-list-item-down", "sortable-list-item-last" },
            cut.FindAll("button").Select(b => b.ClassName));
        Assert.Equal("Move Milk to the top", cut.Find(".sortable-list-item-first").GetAttribute("aria-label"));
        cut.Find(".sortable-list-item-first").Click();
        cut.Find(".sortable-list-item-last").Click();
        Assert.Equal(new[] { "first", "last" }, _log);
        Assert.Equal(2, _module.Invocations.Count(i => i.Identifier == "restoreMoveFocus"));
    }

    [Fact]
    public void At_the_ends_move_to_the_top_and_the_bottom_are_aria_disabled_and_do_nothing()
    {
        var cut = Item(first: true, last: true, toEnds: true);
        Assert.Equal("true", cut.Find(".sortable-list-item-first").GetAttribute("aria-disabled"));
        Assert.Equal("true", cut.Find(".sortable-list-item-last").GetAttribute("aria-disabled"));
        cut.Find(".sortable-list-item-first").Click();
        cut.Find(".sortable-list-item-last").Click();
        Assert.Empty(_log);
        Assert.Empty(JSInterop.Invocations);
    }

    [Fact]
    public void Each_button_reports_its_move_and_takes_focus_back()
    {
        var cut = Item();
        cut.Find(".sortable-list-item-up").Click();
        cut.Find(".sortable-list-item-down").Click();
        Assert.Equal(new[] { "up", "down" }, _log);
        Assert.Equal(2, _module.Invocations.Count(i => i.Identifier == "restoreMoveFocus"));
    }

    [Fact]
    public void Each_move_checks_its_own_button_after_render()
    {
        var cut = Item(toEnds: true);
        foreach (var direction in new[] { "last", "first", "down", "up" })
        {
            var button = cut.Find($".sortable-list-item-{direction}");
            button.Click();
            var check = _module.Invocations.Last(i => i.Identifier == "restoreMoveFocus");
            check.Arguments[0].ShouldBeElementReferenceTo(button);
        }
    }

    [Fact]
    public void At_both_ends_the_buttons_are_aria_disabled_and_do_nothing()
    {
        var cut = Item(first: true, last: true);
        Assert.Equal("true", cut.Find(".sortable-list-item-up").GetAttribute("aria-disabled"));
        Assert.Equal("true", cut.Find(".sortable-list-item-down").GetAttribute("aria-disabled"));
        cut.Find(".sortable-list-item-up").Click();
        cut.Find(".sortable-list-item-down").Click();
        Assert.Empty(_log);
        Assert.Empty(JSInterop.Invocations);
    }
}
