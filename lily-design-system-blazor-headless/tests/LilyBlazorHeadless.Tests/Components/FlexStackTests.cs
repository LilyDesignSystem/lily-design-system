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

    // Without a style attribute (Roadmaps' tracker, 2026-12-17; tasks.md P96-T28): under a Content Security Policy
    // without 'unsafe-inline' styles a style attribute is dropped, so InlineStyle false writes none and exposes the
    // layout as data-* for the consumer's own stylesheet.
    [Fact]
    public void InlineStyle_false_writes_no_style_attribute()
    {
        var cut = RenderComponent<FlexStack>(p => p
            .AddChildContent("x")
            .Add(x => x.InlineStyle, false)
            .Add(x => x.Direction, "row")
            .Add(x => x.Gap, "md")
            .Add(x => x.Align, "center")
            .Add(x => x.Justify, "space-between"));
        var root = cut.Find(".flex-stack");
        Assert.False(root.HasAttribute("style"));
        Assert.Equal("row", root.GetAttribute("data-direction"));
        Assert.Equal("md", root.GetAttribute("data-gap"));
        Assert.Equal("center", root.GetAttribute("data-align"));
        Assert.Equal("space-between", root.GetAttribute("data-justify"));
    }

    [Fact]
    public void InlineStyle_false_leaves_out_data_align_and_data_justify_when_unset()
    {
        var cut = RenderComponent<FlexStack>(p => p.AddChildContent("x").Add(x => x.InlineStyle, false));
        var root = cut.Find(".flex-stack");
        Assert.False(root.HasAttribute("style"));
        Assert.Equal("column", root.GetAttribute("data-direction"));
        Assert.Equal("1rem", root.GetAttribute("data-gap"));
        Assert.False(root.HasAttribute("data-align"));
        Assert.False(root.HasAttribute("data-justify"));
    }

    [Fact]
    public void InlineStyle_false_stays_without_a_style_attribute_when_its_props_change()
    {
        var cut = RenderComponent<FlexStack>(p => p.AddChildContent("x").Add(x => x.InlineStyle, false).Add(x => x.Gap, "sm"));
        cut.SetParametersAndRender(p => p.Add(x => x.Gap, "lg").Add(x => x.Direction, "row"));
        var root = cut.Find(".flex-stack");
        Assert.False(root.HasAttribute("style"));
        Assert.Equal("lg", root.GetAttribute("data-gap"));
        Assert.Equal("row", root.GetAttribute("data-direction"));
    }

    [Fact]
    public void By_default_writes_no_layout_data_beyond_data_direction()
    {
        var cut = RenderComponent<FlexStack>(p => p.AddChildContent("x").Add(x => x.Align, "center").Add(x => x.Justify, "end"));
        var root = cut.Find(".flex-stack");
        Assert.Contains("display: flex", root.GetAttribute("style"));
        Assert.False(root.HasAttribute("data-gap"));
        Assert.False(root.HasAttribute("data-align"));
        Assert.False(root.HasAttribute("data-justify"));
    }
}
