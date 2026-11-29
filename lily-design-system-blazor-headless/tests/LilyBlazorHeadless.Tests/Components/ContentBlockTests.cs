using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class ContentBlockTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<ContentBlock>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".content-block");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<ContentBlock>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".content-block");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<ContentBlock>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".content-block");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Never_names_its_root()
    {
        var cut = RenderComponent<ContentBlock>();
        Assert.False(cut.Find(".content-block").HasAttribute("aria-label"));
    }

    // P49-T15: Svelte's width, as data-width.
    [Fact]
    public void Width_is_data_width()
    {
        var cut = RenderComponent<ContentBlock>(p => p.AddChildContent("x"));
        Assert.Equal("normal", cut.Find(".content-block").GetAttribute("data-width"));
        cut.SetParametersAndRender(p => p.Add(x => x.Width, "wide"));
        Assert.Equal("wide", cut.Find(".content-block").GetAttribute("data-width"));
    }
}
