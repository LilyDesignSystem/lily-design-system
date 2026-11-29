using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class RangeInputTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<RangeInput>(p => { });
        var root = cut.Find(".range-input");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<RangeInput>(p => p
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".range-input");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<RangeInput>(p => p
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".range-input");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    // P49-T15: Svelte's min, max and step.
    [Fact]
    public void Min_max_and_step_default_as_Svelte_and_can_be_set()
    {
        var cut = RenderComponent<RangeInput>(p => p.Add(x => x.Label, "Volume"));
        var input = cut.Find(".range-input");
        Assert.Equal("0", input.GetAttribute("min"));
        Assert.Equal("100", input.GetAttribute("max"));
        Assert.Equal("1", input.GetAttribute("step"));
        cut.SetParametersAndRender(p => p.Add(x => x.Min, -10).Add(x => x.Max, 10).Add(x => x.Step, 0.5));
        input = cut.Find(".range-input");
        Assert.Equal("-10", input.GetAttribute("min"));
        Assert.Equal("10", input.GetAttribute("max"));
        Assert.Equal("0.5", input.GetAttribute("step"));
    }
}
