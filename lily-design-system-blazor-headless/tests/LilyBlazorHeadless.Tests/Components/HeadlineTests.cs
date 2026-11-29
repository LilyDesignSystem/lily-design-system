using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class HeadlineTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Headline>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".headline");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Headline>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".headline");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Headline>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".headline");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Never_names_its_root()
    {
        var cut = RenderComponent<Headline>();
        Assert.False(cut.Find(".headline").HasAttribute("aria-label"));
    }

    // P49-T15: Svelte's level, subtitle and byline; without a level the children are written as they are.
    [Theory]
    [InlineData(1, "h1")]
    [InlineData(2, "h2")]
    [InlineData(3, "h3")]
    [InlineData(4, "h4")]
    [InlineData(5, "h5")]
    [InlineData(6, "h6")]
    public void Level_wraps_the_children_in_its_heading(int level, string tag)
    {
        var cut = RenderComponent<Headline>(p => p.Add(x => x.Level, level).AddChildContent("Flood warning"));
        Assert.Equal("Flood warning", cut.Find($".headline > {tag}.headline-heading").TextContent);
    }

    [Fact]
    public void Subtitle_and_byline_and_no_level()
    {
        var cut = RenderComponent<Headline>(p => p
            .AddChildContent("<h1>Flood warning</h1>")
            .Add(x => x.Subtitle, b => b.AddContent(0, "Rivers rising"))
            .Add(x => x.Byline, b => b.AddContent(0, "By Sam Okoro")));
        Assert.Empty(cut.FindAll(".headline-heading"));
        Assert.Equal("Rivers rising", cut.Find(".headline > .headline-subtitle").TextContent);
        Assert.Equal("By Sam Okoro", cut.Find(".headline > .headline-byline").TextContent);
    }
}
