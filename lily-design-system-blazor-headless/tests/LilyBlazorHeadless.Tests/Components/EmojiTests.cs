using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class EmojiTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Emoji>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".emoji");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Emoji>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".emoji");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Emoji>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".emoji");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: the character, as Svelte's emoji.
    [Fact]
    public void EmojiText_is_the_content()
    {
        var cut = RenderComponent<Emoji>(p => p.Add(x => x.Label, "Party").Add(x => x.EmojiText, "🎉"));
        Assert.Equal("🎉", cut.Find(".emoji").TextContent);
    }
}
