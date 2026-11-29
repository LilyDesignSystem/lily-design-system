using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class GraphicBlockTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<GraphicBlock>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".graphic-block");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<GraphicBlock>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".graphic-block");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<GraphicBlock>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".graphic-block");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's title, description and notes.
    [Fact]
    public void Caption_parts_and_content()
    {
        var cut = RenderComponent<GraphicBlock>(p => p.Add(x => x.Label, "Chart").Add(x => x.Title, "Rainfall").Add(x => x.Description, "By month").Add(x => x.Notes, "Source: Met Office").AddChildContent("<svg></svg>"));
        Assert.Equal("Rainfall", cut.Find("figcaption.graphic-block-caption > .graphic-block-title").TextContent);
        Assert.Equal("By month", cut.Find(".graphic-block-description").TextContent);
        Assert.Equal("Source: Met Office", cut.Find(".graphic-block-notes").TextContent);
        Assert.NotNull(cut.Find(".graphic-block-content > svg"));
        var one = RenderComponent<GraphicBlock>(p => p.Add(x => x.Label, "Chart").Add(x => x.Notes, "n"));
        Assert.Empty(one.FindAll(".graphic-block-title, .graphic-block-description"));
        var two = RenderComponent<GraphicBlock>(p => p.Add(x => x.Label, "Chart").Add(x => x.Description, "d"));
        Assert.Empty(two.FindAll(".graphic-block-title, .graphic-block-notes"));
        Assert.Empty(RenderComponent<GraphicBlock>(p => p.Add(x => x.Label, "Chart").AddChildContent("<svg></svg>")).FindAll("figcaption, .graphic-block-content"));
    }
}
