using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class SortableListItemTests : TestContext
{
    private readonly List<string> _log = new();

    public SortableListItemTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IRenderedComponent<SortableListItem> Item(bool first = false, bool last = false) =>
        RenderComponent<SortableListItem>(p => p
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
    }

    [Fact]
    public void Each_button_reports_its_move_and_takes_focus_back()
    {
        var cut = Item();
        cut.Find(".sortable-list-item-up").Click();
        cut.Find(".sortable-list-item-down").Click();
        Assert.Equal(new[] { "up", "down" }, _log);
        Assert.Equal(2, JSInterop.Invocations.Count(i => i.Identifier == "Blazor._internal.domWrapper.focus"));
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
