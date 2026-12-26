using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class RangeInputBaseTests : TestContext
{
    public RangeInputBaseTests()
    {
        var module = JSInterop.SetupModule(SwitchButton.FormResetModulePath);
        var handle = module.SetupModule("attachRangeReset", _ => true);
        handle.SetupVoid("dispose").SetVoidResult();
    }

    [Fact]
    public Task Slider_resets_once_on_the_current_scale_even_when_disabled() => CheckReset<Slider>();

    [Fact]
    public Task RangeInput_resets_once_on_the_current_scale_even_when_disabled() => CheckReset<RangeInput>();

    private async Task CheckReset<T>() where T : RangeInputBase
    {
        var edits = new List<double>();
        var cut = RenderComponent<T>(p => p
            .Add(x => x.Value, 150.25).Add(x => x.Min, 100).Add(x => x.Max, 200).Add(x => x.Step, 0.25)
            .Add(x => x.ValueChanged, (double value) => edits.Add(value)));
        cut.Find("input").Input("180");
        cut.SetParametersAndRender(p => p.Add(x => x.Max, 140.5)
            .Add(x => x.AdditionalAttributes, new Dictionary<string, object> { ["disabled"] = true }));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(150.25));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(150.25));
        Assert.Equal("140.5", cut.Find("input").GetAttribute("value"));
        Assert.Equal(new double[] { 180, 140.5 }, edits);

        await cut.Instance.DisposeAsync();
        await cut.Instance.DisposeAsync();
        cut.SetParametersAndRender(p => p.Add(x => x.AdditionalAttributes, new Dictionary<string, object>()));
        cut.Find("input").Input("125");
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(100));
        Assert.Equal(new double[] { 180, 140.5 }, edits);
        Assert.Single(JSInterop.Invocations["dispose"]);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    public void Invalid_steps_use_the_native_default(double step)
    {
        CheckStep<Slider>(step);
        CheckStep<RangeInput>(step);
        CheckStep<AngleSliderRangeInput>(step);
    }

    private void CheckStep<T>(double step) where T : RangeInputBase
    {
        var cut = RenderComponent<T>(p => p.Add(x => x.Step, step));
        Assert.Equal("1", cut.Find("input").GetAttribute("step"));
    }

    [Fact]
    public void Slider_attaches_once_with_the_first_bounded_value() => CheckAttachment<Slider>();

    [Fact]
    public void RangeInput_attaches_once_with_the_first_bounded_value() => CheckAttachment<RangeInput>();

    private void CheckAttachment<T>() where T : RangeInputBase
    {
        var cut = RenderComponent<T>(p => p
            .Add(x => x.Value, 250).Add(x => x.Min, 100).Add(x => x.Max, 150.25)
            .Add(x => x.Step, 0.25).AddUnmatched("form", "settings"));
        cut.SetParametersAndRender(p => p.Add(x => x.Value, 122.5).Add(x => x.Max, 200));
        var call = Assert.Single(JSInterop.Invocations["attachRangeReset"]);
        Assert.Equal(150.25, call.Arguments[1]);
        Assert.Equal("OnFormReset", call.Arguments[3]);
        Assert.Equal("122.5", cut.Find("input").GetAttribute("value"));
    }

    [Fact]
    public void Fractional_values_round_trip_in_a_comma_culture()
    {
        var culture = System.Globalization.CultureInfo.CurrentCulture;
        System.Globalization.CultureInfo.CurrentCulture = new System.Globalization.CultureInfo("de-DE");
        try
        {
            CheckFraction<Slider>();
            CheckFraction<RangeInput>();
            CheckFraction<AngleSliderRangeInput>();
        }
        finally
        {
            System.Globalization.CultureInfo.CurrentCulture = culture;
        }
    }

    private void CheckFraction<T>() where T : RangeInputBase
    {
        double? edit = null;
        var cut = RenderComponent<T>(p => p.Add(x => x.Step, 0.5).Add(x => x.Value, 12.5)
            .Add(x => x.ValueChanged, (double value) => edit = value));
        var field = cut.Find("input");
        Assert.Equal("12.5", field.GetAttribute("value"));
        field.Input("13.5");
        Assert.Equal(13.5, edit);
        Assert.Equal("13.5", field.GetAttribute("value"));
    }
}
