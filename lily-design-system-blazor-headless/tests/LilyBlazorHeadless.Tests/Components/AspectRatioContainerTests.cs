using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class AspectRatioContainerTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<AspectRatioContainer>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".aspect-ratio-container");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<AspectRatioContainer>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".aspect-ratio-container");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<AspectRatioContainer>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".aspect-ratio-container");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Never_names_its_root()
    {
        var cut = RenderComponent<AspectRatioContainer>();
        Assert.False(cut.Find(".aspect-ratio-container").HasAttribute("aria-label"));
    }

    // P49-T15: Svelte's ratio.
    [Fact]
    public void Ratio_is_style_and_data()
    {
        var cut = RenderComponent<AspectRatioContainer>(p => p.AddChildContent("x").Add(x => x.Ratio, 1.5));
        var root = cut.Find(".aspect-ratio-container");
        Assert.Equal("aspect-ratio: 1.5;", root.GetAttribute("style"));
        Assert.Equal("1.5", root.GetAttribute("data-aspect-ratio-container"));
    }
}
