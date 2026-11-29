using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class PictogramTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Pictogram>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".pictogram");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Pictogram>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".pictogram");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Pictogram>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".pictogram");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's icon, layout, heading and description.
    [Fact]
    public void Icon_and_caption()
    {
        var cut = RenderComponent<Pictogram>(p => p.Add(x => x.Icon, b => b.AddContent(0, "★")).Add(x => x.Heading, "Fast").Add(x => x.Description, "Quick"));
        Assert.Equal("centered", cut.Find("figure.pictogram").GetAttribute("data-layout"));
        Assert.Equal("true", cut.Find(".pictogram-icon").GetAttribute("aria-hidden"));
        Assert.Equal("Fast", cut.Find("figcaption.pictogram-caption > h3.pictogram-heading").TextContent);
        Assert.Equal("Quick", cut.Find(".pictogram-description").TextContent);
        var own = RenderComponent<Pictogram>(p => p.Add(x => x.Icon, b => b.AddContent(0, "★")).Add(x => x.Description, "Ignored").Add(x => x.Label, "Speed").AddChildContent("<p>Mine</p>"));
        Assert.Empty(own.FindAll(".pictogram-heading, .pictogram-description"));
        Assert.Equal("Mine", own.Find("figcaption > p").TextContent);
        Assert.Equal("Speed", own.Find("figure").GetAttribute("aria-label"));
        var bare = RenderComponent<Pictogram>(p => p.Add(x => x.Icon, b => b.AddContent(0, "★")));
        Assert.Empty(bare.Find("figcaption").Children);
        Assert.Empty(RenderComponent<Pictogram>(p => p.AddChildContent("x")).FindAll(".pictogram-icon"));
    }
}
