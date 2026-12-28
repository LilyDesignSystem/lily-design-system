using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class SectionLinkTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<SectionLink>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".section-link");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<SectionLink>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".section-link");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<SectionLink>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".section-link");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Links_to_top_by_default_or_to_Href()
    {
        var cut = RenderComponent<SectionLink>(p => p
            .AddChildContent("body"));
        Assert.Equal("#top", cut.Find(".section-link").GetAttribute("href"));
        cut = RenderComponent<SectionLink>(p => p
            .AddChildContent("body")
            .Add(x => x.Href, "#start"));
        Assert.Equal("#start", cut.Find(".section-link").GetAttribute("href"));
    }
}
