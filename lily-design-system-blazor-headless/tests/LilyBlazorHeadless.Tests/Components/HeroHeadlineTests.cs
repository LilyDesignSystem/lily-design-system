using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class HeroHeadlineTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<HeroHeadline>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".hero-headline");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<HeroHeadline>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".hero-headline");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<HeroHeadline>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".hero-headline");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Is_a_named_group_when_labelled()
    {
        var cut = RenderComponent<HeroHeadline>(p => p
            .AddChildContent("body")
            .Add(x => x.Label, "Story"));
        var root = cut.Find(".hero-headline");
        Assert.Equal("group", root.GetAttribute("role"));
        Assert.Equal("Story", root.GetAttribute("aria-label"));
    }

    // P49-T15: Svelte's media, before the children.
    [Fact]
    public void Media_comes_first()
    {
        var cut = RenderComponent<HeroHeadline>(p => p.Add(x => x.Label, "Hero").Add(x => x.Media, b => b.AddMarkupContent(0, "<img src='/h.jpg' alt=''>")).AddChildContent("<h1>Welcome</h1>"));
        var root = cut.Find(".hero-headline");
        Assert.Equal("IMG", root.Children[0].TagName);
        Assert.Equal("H1", root.Children[1].TagName);
    }
}
