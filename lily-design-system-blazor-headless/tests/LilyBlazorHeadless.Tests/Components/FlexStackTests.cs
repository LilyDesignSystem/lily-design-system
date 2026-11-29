using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class FlexStackTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<FlexStack>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".flex-stack");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<FlexStack>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".flex-stack");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<FlexStack>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".flex-stack");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Never_names_its_root()
    {
        var cut = RenderComponent<FlexStack>();
        Assert.False(cut.Find(".flex-stack").HasAttribute("aria-label"));
    }

    // P49-T15: Svelte's layout style, gap, align and justify.
    [Fact]
    public void Writes_the_flex_layout_from_its_props()
    {
        var cut = RenderComponent<FlexStack>(p => p.AddChildContent("x"));
        Assert.Equal("display: flex; flex-direction: column; gap: 1rem;", cut.Find(".flex-stack").GetAttribute("style"));
        cut.SetParametersAndRender(p => p.Add(x => x.Direction, "row").Add(x => x.Gap, "2rem").Add(x => x.Align, "center").Add(x => x.Justify, "space-between"));
        Assert.Equal("display: flex; flex-direction: row; gap: 2rem; align-items: center; justify-content: space-between;", cut.Find(".flex-stack").GetAttribute("style"));
    }
}
