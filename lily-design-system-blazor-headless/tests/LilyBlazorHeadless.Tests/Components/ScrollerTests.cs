using Bunit.JSInterop;
using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class ScrollerTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Scroller>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".scroller");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Scroller>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".scroller");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Scroller>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".scroller");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Is_a_named_group_when_labelled()
    {
        var cut = RenderComponent<Scroller>(p => p
            .AddChildContent("body")
            .Add(x => x.Label, "Story"));
        var root = cut.Find(".scroller");
        Assert.Equal("group", root.GetAttribute("role"));
        Assert.Equal("Story", root.GetAttribute("aria-label"));
    }

    [Fact]
    public void Has_no_role_without_a_label()
    {
        var cut = RenderComponent<Scroller>(p => p.AddChildContent("body"));
        Assert.False(cut.Find(".scroller").HasAttribute("role"));
    }

    // P49-T15: Svelte's background, offset and callbacks, through a ScrollerBase foreground.
    [Fact]
    public void Background_composes_the_background_and_foreground()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var cut = RenderComponent<Scroller>(p => p.Add(x => x.Background, b => b.AddContent(0, "map")).Add(x => x.Offset, 0.3).AddChildContent("<p>step</p>"));
        Assert.Equal("polite", cut.Find(".scroller > .scroller-background").GetAttribute("aria-live"));
        Assert.Equal("map", cut.Find(".scroller-background").TextContent);
        Assert.Equal("step", cut.Find(".scroller > .scroller-base.scroller-foreground > p").TextContent);
        Assert.Equal(0.3, cut.FindComponent<ScrollerBase>().Instance.Offset);
        Assert.Empty(RenderComponent<Scroller>(p => p.AddChildContent("x")).FindAll(".scroller-background, .scroller-base"));
    }
}
