using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class SectionHeadingTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<SectionHeading>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".section-heading");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<SectionHeading>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".section-heading");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<SectionHeading>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".section-heading");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's heading, level, eyebrow and subtitle.
    [Fact]
    public void Heading_at_its_level_with_eyebrow_and_subtitle()
    {
        var cut = RenderComponent<SectionHeading>(p => p.Add(x => x.Heading, "Results").Add(x => x.Eyebrow, "Ward 4").Add(x => x.Subtitle, "Today"));
        Assert.Equal("Results", cut.Find("header.section-heading > h2.section-heading-heading").TextContent);
        Assert.Equal("Ward 4", cut.Find(".section-heading-eyebrow").TextContent);
        Assert.Equal("Today", cut.Find(".section-heading-subtitle").TextContent);
        cut.SetParametersAndRender(p => p.Add(x => x.Level, 4));
        Assert.Equal("Results", cut.Find("h4.section-heading-heading").TextContent);
    }

    [Theory]
    [InlineData(3, "h3")]
    [InlineData(5, "h5")]
    [InlineData(6, "h6")]
    [InlineData(9, "h2")]
    public void Each_level_renders_its_heading(int level, string tag)
    {
        var cut = RenderComponent<SectionHeading>(p => p.Add(x => x.Heading, "Results").Add(x => x.Level, level));
        Assert.Equal("Results", cut.Find($"{tag}.section-heading-heading").TextContent);
        Assert.Empty(cut.FindAll(".section-heading-eyebrow, .section-heading-subtitle"));
    }

    // A Label is the accessible name; without one no aria-label is written.
    [Fact]
    public void Label_is_written_only_when_given()
    {
        Assert.False(RenderComponent<SectionHeading>(p => p.Add(x => x.Heading, "Results")).Find(".section-heading").HasAttribute("aria-label"));
        Assert.Equal("Name", RenderComponent<SectionHeading>(p => p.Add(x => x.Heading, "Results").Add(x => x.Label, "Name")).Find(".section-heading").GetAttribute("aria-label"));
    }
}
