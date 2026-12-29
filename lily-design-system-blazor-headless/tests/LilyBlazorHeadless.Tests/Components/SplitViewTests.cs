using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class SplitViewTests : BunitContext
{
    public SplitViewTests()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
    }

    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = Render<SplitView>(p => p
            .Add(x => x.Label, "Panes"));
        var root = cut.Find(".split-view");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = Render<SplitView>(p => p
            .Add(x => x.Label, "Panes")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".split-view");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = Render<SplitView>(p => p
            .Add(x => x.Label, "Panes")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".split-view");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Is_a_named_group_when_labelled()
    {
        var cut = Render<SplitView>(p => p.Add(x => x.Label, "Story"));
        var root = cut.Find(".split-view");
        Assert.Equal("group", root.GetAttribute("role"));
        Assert.Equal("Story", root.GetAttribute("aria-label"));
    }
}
