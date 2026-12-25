using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class RangeInputTests : TestContext
{
    public RangeInputTests()
    {
        var module = JSInterop.SetupModule(SwitchButton.FormResetModulePath);
        var handle = module.SetupModule("attachRangeReset", _ => true);
        handle.SetupVoid("dispose").SetVoidResult();
    }

    [Theory]
    [InlineData(120, 50, 135, "120", "120", "120")]
    [InlineData(double.NaN, double.PositiveInfinity, double.NaN, "0", "100", "50")]
    [InlineData(-5, 0, 30, "-5", "0", "0")]
    public void Renders_a_bounded_position(double min, double max, double value, string lower, string upper, string position)
    {
        var input = RenderComponent<RangeInput>(p => p
            .Add(x => x.Min, min).Add(x => x.Max, max).Add(x => x.Value, value)).Find("input");
        Assert.Equal(lower, input.GetAttribute("min"));
        Assert.Equal(upper, input.GetAttribute("max"));
        Assert.Equal(position, input.GetAttribute("value"));
    }

    [Fact]
    public void Clamps_edits_and_ignores_a_pending_input_after_disabling()
    {
        var edits = new List<double>();
        var cut = RenderComponent<RangeInput>(p => p
            .Add(x => x.Min, 100).Add(x => x.Max, 200).Add(x => x.Value, 150)
            .Add(x => x.ValueChanged, (double value) => edits.Add(value))
            .AddUnmatched("form", "settings").AddUnmatched("name", "speed"));
        var input = cut.Find("input");
        Assert.Equal("settings", input.GetAttribute("form"));
        Assert.Equal("speed", input.GetAttribute("name"));
        input.Input("215");
        cut.SetParametersAndRender(p => p.AddUnmatched("disabled", true));
        cut.Find("input").Input("125");
        Assert.Equal(new double[] { 200 }, edits);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(null)]
    public void A_disabled_attribute_that_is_off_leaves_it_enabled(bool? disabled)
    {
        var cut = RenderComponent<RangeInput>(p => p
            .Add(x => x.AdditionalAttributes, new Dictionary<string, object> { ["disabled"] = disabled! }));
        cut.Find("input").Input("60");
        Assert.Equal("60", cut.Find("input").GetAttribute("value"));
    }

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
