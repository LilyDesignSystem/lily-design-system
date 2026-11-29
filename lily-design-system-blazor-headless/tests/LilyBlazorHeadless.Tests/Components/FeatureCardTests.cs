using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class FeatureCardTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<FeatureCard>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".feature-card");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<FeatureCard>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".feature-card");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<FeatureCard>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".feature-card");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's heading, image and description.
    [Fact]
    public void Parts_render_with_a_heading()
    {
        var cut = RenderComponent<FeatureCard>(p => p.Add(x => x.Heading, "Fast").Add(x => x.ImageUrl, "/a.png").Add(x => x.Description, "Quick to load").AddChildContent("<p>more</p>"));
        var card = cut.Find("article.feature-card");
        Assert.Equal("Fast", card.GetAttribute("aria-label"));
        Assert.Equal("", cut.Find(".feature-card-image").GetAttribute("alt"));
        Assert.Equal("Fast", cut.Find(".feature-card-header > h3.feature-card-heading").TextContent);
        Assert.Equal("Quick to load", cut.Find(".feature-card-description").TextContent);
        Assert.Equal("more", cut.Find("article > p:last-child").TextContent);
    }

    [Fact]
    public void Heading_alone_and_no_heading()
    {
        var alone = RenderComponent<FeatureCard>(p => p.Add(x => x.Heading, "Fast").Add(x => x.ImageUrl, "/a.png").Add(x => x.ImageAlt, "A rocket").Add(x => x.Label, "Feature"));
        Assert.Equal("A rocket", alone.Find(".feature-card-image").GetAttribute("alt"));
        Assert.Equal("Feature", alone.Find("article").GetAttribute("aria-label"));
        Assert.Empty(alone.FindAll(".feature-card-description"));
        var none = RenderComponent<FeatureCard>(p => p.AddChildContent("x"));
        Assert.Empty(none.FindAll(".feature-card-header, .feature-card-image"));
    }
}
