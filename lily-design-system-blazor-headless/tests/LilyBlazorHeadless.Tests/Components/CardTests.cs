using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class CardTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Card>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".card");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Card>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".card");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Card>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".card");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's heading, headingLevel, href and wholeCardLink.
    [Theory]
    [InlineData(1, "h1")]
    [InlineData(2, "h2")]
    [InlineData(3, "h3")]
    [InlineData(4, "h4")]
    [InlineData(5, "h5")]
    [InlineData(6, "h6")]
    [InlineData(9, "h3")]
    public void Heading_renders_at_its_level(int level, string tag)
    {
        var cut = RenderComponent<Card>(p => p.Add(x => x.Heading, "Physiotherapy").Add(x => x.HeadingLevel, level).AddChildContent("<p>10:30</p>"));
        Assert.Equal("Physiotherapy", cut.Find($".card > {tag}").TextContent);
        Assert.Empty(cut.FindAll(".card a"));
    }

    [Fact]
    public void Href_makes_the_heading_a_link_and_WholeCardLink_marks_it()
    {
        var cut = RenderComponent<Card>(p => p.Add(x => x.Heading, "Physiotherapy").Add(x => x.Href, "/a"));
        var a = cut.Find(".card > h3 > a");
        Assert.Equal("/a", a.GetAttribute("href"));
        Assert.False(a.HasAttribute("data-lily-card-link"));
        cut.SetParametersAndRender(p => p.Add(x => x.WholeCardLink, true));
        Assert.True(cut.Find(".card > h3 > a").HasAttribute("data-lily-card-link"));
        Assert.Empty(RenderComponent<Card>(p => p.AddChildContent("x")).FindAll("h1, h2, h3, h4, h5, h6"));
    }
}
