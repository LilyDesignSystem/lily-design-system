using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class PostalCodeViewTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<PostalCodeView>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".postal-code-view");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<PostalCodeView>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".postal-code-view");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<PostalCodeView>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".postal-code-view");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Never_names_its_root()
    {
        var cut = RenderComponent<PostalCodeView>();
        Assert.False(cut.Find(".postal-code-view").HasAttribute("aria-label"));
    }

    // P49-T15: Svelte's text; children win.
    [Fact]
    public void Text_is_the_content_and_children_win()
    {
        Assert.Equal("SW1A 1AA", RenderComponent<PostalCodeView>(p => p.Add(x => x.Text, "SW1A 1AA")).Find(".postal-code-view").TextContent);
        Assert.Equal("Mine", RenderComponent<PostalCodeView>(p => p.Add(x => x.Text, "x").AddChildContent("Mine")).Find(".postal-code-view").TextContent);
    }
}
