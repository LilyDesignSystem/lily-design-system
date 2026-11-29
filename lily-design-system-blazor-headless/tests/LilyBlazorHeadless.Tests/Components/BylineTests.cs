using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class BylineTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Byline>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".byline");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Byline>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".byline");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Byline>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".byline");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Never_names_its_root()
    {
        var cut = RenderComponent<Byline>();
        Assert.False(cut.Find(".byline").HasAttribute("aria-label"));
    }

    // P49-T15: Svelte's authors, published and updated parts.
    [Fact]
    public void Authors_published_and_updated_have_their_parts()
    {
        var cut = RenderComponent<Byline>(p => p
            .AddChildContent("Sam Okoro")
            .Add(x => x.Published, b => b.AddContent(0, "1 May"))
            .Add(x => x.Updated, b => b.AddContent(0, "2 May")));
        Assert.Equal("Sam Okoro", cut.Find(".byline > .byline-authors").TextContent);
        Assert.Equal("1 May", cut.Find(".byline > .byline-published").TextContent);
        Assert.Equal("2 May", cut.Find(".byline > .byline-updated").TextContent);
        Assert.Empty(RenderComponent<Byline>(p => p.AddChildContent("x")).FindAll(".byline-published, .byline-updated"));
    }
}
