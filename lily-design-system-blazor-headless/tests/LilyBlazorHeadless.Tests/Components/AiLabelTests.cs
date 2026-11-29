using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class AiLabelTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<AiLabel>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".ai-label");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<AiLabel>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".ai-label");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<AiLabel>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".ai-label");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: the visible text, as Svelte's text.
    [Fact]
    public void Text_is_the_content()
    {
        var cut = RenderComponent<AiLabel>(p => p.Add(x => x.Label, "Made with AI").Add(x => x.Text, "AI"));
        Assert.Equal("AI", cut.Find(".ai-label").TextContent);
    }
}
