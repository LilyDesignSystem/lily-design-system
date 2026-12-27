using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class MenuGroupTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<MenuGroup>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".menu-group");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<MenuGroup>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".menu-group");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<MenuGroup>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".menu-group");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // The stable sub-classes the Svelte catalog renders (tasks.md P96-T76).
    [Fact]
    public void Shows_the_label_as_menu_group_heading()
    {
        var cut = RenderComponent<MenuGroup>(p => p.Add(x => x.Label, "Story").AddChildContent("body"));
        var heading = cut.Find(".menu-group-heading");
        Assert.Equal("Story", heading.TextContent.Trim());
        Assert.Equal("true", heading.GetAttribute("aria-hidden"));
    }
}
