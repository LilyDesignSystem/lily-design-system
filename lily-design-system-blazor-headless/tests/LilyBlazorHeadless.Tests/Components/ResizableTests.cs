using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class ResizableTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Resizable>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".resizable");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Resizable>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".resizable");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Resizable>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".resizable");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's direction, and the region takes focus so the keyboard can scroll it.
    [Fact]
    public void Direction_and_focus()
    {
        var cut = RenderComponent<Resizable>(p => p.Add(x => x.Label, "Notes").AddChildContent("x"));
        var root = cut.Find(".resizable");
        Assert.Equal("both", root.GetAttribute("data-resize"));
        Assert.Equal("0", root.GetAttribute("tabindex"));
        cut.SetParametersAndRender(p => p.Add(x => x.Direction, "vertical"));
        Assert.Equal("vertical", cut.Find(".resizable").GetAttribute("data-resize"));
    }
}
