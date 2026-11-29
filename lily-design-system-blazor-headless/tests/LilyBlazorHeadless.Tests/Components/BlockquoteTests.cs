using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class BlockquoteTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Blockquote>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".blockquote");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Blockquote>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".blockquote");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Blockquote>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".blockquote");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: the citation, as Svelte's citationText.
    [Fact]
    public void CitationText_is_a_footer_after_the_quotation()
    {
        var cut = RenderComponent<Blockquote>(p => p.AddChildContent("<p>To be.</p>").Add(x => x.CitationText, "Hamlet"));
        var footer = cut.Find(".blockquote > footer.blockquote-citation");
        Assert.Equal("Hamlet", footer.TextContent);
        Assert.Empty(RenderComponent<Blockquote>(p => p.AddChildContent("x")).FindAll(".blockquote-citation"));
    }

    // A Label is the accessible name; without one no aria-label is written.
    [Fact]
    public void Label_is_written_only_when_given()
    {
        Assert.False(RenderComponent<Blockquote>(p => p.AddChildContent("x")).Find(".blockquote").HasAttribute("aria-label"));
        Assert.Equal("Name", RenderComponent<Blockquote>(p => p.AddChildContent("x").Add(x => x.Label, "Name")).Find(".blockquote").GetAttribute("aria-label"));
    }
}
