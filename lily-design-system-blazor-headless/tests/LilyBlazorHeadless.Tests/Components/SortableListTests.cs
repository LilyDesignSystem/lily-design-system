using Microsoft.AspNetCore.Components;
using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class SortableListTests : TestContext
{
    public SortableListTests() => JSInterop.SetupModule(SortableList.ModulePath).SetupModule("attach", _ => true);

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

    [Fact]
    public void Attaches_the_focus_keeper_to_its_own_list()
    {
        var cut = RenderComponent<SortableList>(p => p.Add(x => x.Label, "Priorities"));
        var attach = JSInterop.Invocations.Single(i => i.Identifier == "attach");
        Assert.Single(attach.Arguments);
        Assert.IsType<ElementReference>(attach.Arguments[0]);
    }

    [Fact]
    public async Task Disposing_without_ever_rendering_interactively_is_safe()
    {
        // Server prerendering disposes a component that never ran OnAfterRender.
        await new SortableList().DisposeAsync();
    }

    [Fact]
    public void A_later_render_attaches_nothing_more()
    {
        var cut = RenderComponent<SortableList>(p => p.Add(x => x.Label, "Priorities"));
        cut.SetParametersAndRender(p => p.Add(x => x.Label, "Your priorities"));
        Assert.Single(JSInterop.Invocations, i => i.Identifier == "attach");
        Assert.Equal("Your priorities", cut.Find("ol").GetAttribute("aria-label"));
    }
}
