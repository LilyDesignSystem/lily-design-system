using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class MasonryTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Masonry>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".masonry");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Masonry>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".masonry");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Masonry>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".masonry");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Never_names_its_root()
    {
        var cut = RenderComponent<Masonry>();
        Assert.False(cut.Find(".masonry").HasAttribute("aria-label"));
    }

    // P49-T15: Svelte's column style and gap.
    [Fact]
    public void Writes_the_columns_and_gap()
    {
        var cut = RenderComponent<Masonry>(p => p.AddChildContent("x").Add(x => x.Columns, 2).Add(x => x.Gap, "0.5rem"));
        Assert.Equal("column-count: 2; column-gap: 0.5rem;", cut.Find(".masonry").GetAttribute("style"));
    }
}
