using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class IconListItemTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<IconListItem>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".icon-list-item");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<IconListItem>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".icon-list-item");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<IconListItem>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".icon-list-item");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's icon.
    [Fact]
    public void Icon_and_text_parts()
    {
        var cut = RenderComponent<IconListItem>(p => p.Add(x => x.Icon, b => b.AddContent(0, "✓")).AddChildContent("Done").Add(x => x.Label, "Step"));
        Assert.Equal("true", cut.Find(".icon-list-item > .icon-list-item-icon").GetAttribute("aria-hidden"));
        Assert.Equal("Done", cut.Find(".icon-list-item > .icon-list-item-text").TextContent);
        Assert.Equal("Step", cut.Find("li").GetAttribute("aria-label"));
        var plain = RenderComponent<IconListItem>(p => p.AddChildContent("Done"));
        Assert.Empty(plain.FindAll(".icon-list-item-icon, .icon-list-item-text"));
        Assert.False(plain.Find("li").HasAttribute("aria-label"));
    }
}
