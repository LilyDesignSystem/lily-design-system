using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class SortableListTests : TestContext
{
    [Fact]
    public void Is_a_named_ordered_list_with_its_items()
    {
        var cut = RenderComponent<SortableList>(p => p
            .Add(x => x.Label, "Priorities")
            .Add(x => x.CssClass, "extra")
            .AddUnmatched("data-test", "value")
            .AddChildContent("<li>Milk</li><li>Eggs</li>"));
        var ol = cut.Find("ol.sortable-list.extra");
        Assert.Equal("Priorities", ol.GetAttribute("aria-label"));
        Assert.Equal("value", ol.GetAttribute("data-test"));
        Assert.Equal(2, ol.QuerySelectorAll("li").Length);
    }
}
