using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class ContainerWithFixedWidthTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<ContainerWithFixedWidth>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".container-with-fixed-width");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<ContainerWithFixedWidth>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".container-with-fixed-width");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<ContainerWithFixedWidth>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".container-with-fixed-width");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Never_names_its_root()
    {
        var cut = RenderComponent<ContainerWithFixedWidth>();
        Assert.False(cut.Find(".container-with-fixed-width").HasAttribute("aria-label"));
    }

    // P49-T15: Svelte's maxWidth.
    [Fact]
    public void MaxWidth_is_data_and_style()
    {
        var cut = RenderComponent<ContainerWithFixedWidth>(p => p.AddChildContent("x"));
        var root = cut.Find(".container-with-fixed-width");
        Assert.Equal("1200px", root.GetAttribute("data-max-width"));
        Assert.Equal("max-width: 1200px; margin-inline: auto;", root.GetAttribute("style"));
        cut.SetParametersAndRender(p => p.Add(x => x.MaxWidth, "60rem"));
        Assert.Equal("60rem", cut.Find(".container-with-fixed-width").GetAttribute("data-max-width"));
    }
}
