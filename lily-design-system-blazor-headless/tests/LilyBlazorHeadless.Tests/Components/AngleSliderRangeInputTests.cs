using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class AngleSliderRangeInputTests : TestContext
{
    public AngleSliderRangeInputTests()
    {
        var module = JSInterop.SetupModule(SwitchButton.FormResetModulePath);
        var handle = module.SetupModule("attachRangeReset", _ => true);
        handle.SetupVoid("dispose").SetVoidResult();
    }

    [Fact]
    public async Task Reset_updates_the_binding_and_spoken_value_once_even_when_disabled()
    {
        var edits = new List<double>();
        var cut = RenderComponent<AngleSliderRangeInput>(p => p
            .Add(x => x.Value, 187.5).Add(x => x.Step, 15)
            .Add(x => x.ValueChanged, (double value) => edits.Add(value)));
        cut.Find("input").Input("225");
        cut.SetParametersAndRender(p => p.AddUnmatched("disabled", true).Add(x => x.Max, 170));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(165));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(165));
        Assert.Equal("165°", cut.Find("input").GetAttribute("aria-valuetext"));
        Assert.Equal(new double[] { 225, 165 }, edits);
        await cut.Instance.DisposeAsync();
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(0));
        Assert.Equal(2, edits.Count);
    }

    [Theory]
    [InlineData(0, 360, 187.5, 15, "195")]
    [InlineData(-90, 90, -22.5, 15, "-15")]
    [InlineData(10, 180, 180, 15, "175")]
    [InlineData(120, 30, 90, 15, "120")]
    [InlineData(0, 1, 0.15, 0.1, "0.2")]
    [InlineData(double.NaN, double.PositiveInfinity, double.NaN, 1, "180")]
    [InlineData(0, 360, 10.4, 0, "10")]
    [InlineData(0, 360, 10.4, double.NaN, "10")]
    public void Announces_the_submitted_step(double min, double max, double value, double step, string expected)
    {
        var field = RenderComponent<AngleSliderRangeInput>(p => p
            .Add(x => x.Min, min).Add(x => x.Max, max).Add(x => x.Step, step).Add(x => x.Value, value)
            .Add(x => x.ValueTextSuffix, " degrees")).Find("input");
        Assert.Equal(expected, field.GetAttribute("value"));
        Assert.Equal(expected, field.GetAttribute("aria-valuenow"));
        Assert.Equal(expected + " degrees", field.GetAttribute("aria-valuetext"));
        Assert.Equal(field.GetAttribute("max"), field.GetAttribute("aria-valuemax"));
    }

    [Fact]
    public void Reports_only_enabled_positions()
    {
        var edits = new List<double>();
        var cut = RenderComponent<AngleSliderRangeInput>(p => p.Add(x => x.Step, 15)
            .Add(x => x.ValueChanged, (double value) => edits.Add(value)));
        cut.Find("input").Input("188");
        cut.SetParametersAndRender(p => p.AddUnmatched("disabled", true));
        cut.Find("input").Input("60");
        Assert.Equal(new double[] { 195 }, edits);
    }

    [Theory]
    [InlineData(false)]
    [InlineData(null)]
    public void A_disabled_attribute_that_is_off_leaves_it_enabled(bool? disabled)
    {
        var cut = RenderComponent<AngleSliderRangeInput>(p => p
            .Add(x => x.AdditionalAttributes, new Dictionary<string, object> { ["disabled"] = disabled! }));
        cut.Find("input").Input("60");
        Assert.Equal("60°", cut.Find("input").GetAttribute("aria-valuetext"));
    }

    [Theory]
    [InlineData(360, 1e-300)]
    [InlineData(1e30, 1)]
    public void A_scale_too_fine_or_too_large_for_decimal_steps_keeps_the_position(double max, double step)
    {
        var field = RenderComponent<AngleSliderRangeInput>(p => p
            .Add(x => x.Max, max).Add(x => x.Step, step).Add(x => x.Value, 0.15)).Find("input");
        Assert.Equal("0.15", field.GetAttribute("aria-valuenow"));
    }

    [Fact]
    public async Task Disposing_twice_is_safe()
    {
        var cut = RenderComponent<AngleSliderRangeInput>();
        await cut.Instance.DisposeAsync();
        await cut.Instance.DisposeAsync();
        Assert.Single(JSInterop.Invocations["dispose"]);
    }

    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<AngleSliderRangeInput>(p => { });
        var root = cut.Find(".angle-slider-range-input");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<AngleSliderRangeInput>(p => p
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".angle-slider-range-input");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<AngleSliderRangeInput>(p => p
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".angle-slider-range-input");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }
}
