using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class ProgressCircleTests : BunitContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = Render<ProgressCircle>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".progress-circle");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = Render<ProgressCircle>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".progress-circle");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = Render<ProgressCircle>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".progress-circle");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Progress_is_how_far_through_the_range_and_the_callers_style_is_kept()
    {
        var cut = Render<ProgressCircle>(p => p.Add(x => x.Label, "Profile").Add(x => x.Value, 4).Add(x => x.Max, 6).AddUnmatched("style", "color: red"));
        Assert.Equal("--progress: 66.6667; color: red", cut.Find(".progress-circle").GetAttribute("style"));
    }

    [Theory]
    [InlineData(5, 5, 5)]
    [InlineData(double.NaN, 0, 100)]
    public void Progress_is_0_with_nothing_to_measure(double value, double min, double max)
    {
        var cut = Render<ProgressCircle>(p => p.Add(x => x.Label, "Profile").Add(x => x.Value, value).Add(x => x.Min, min).Add(x => x.Max, max));
        Assert.Equal("--progress: 0", cut.Find(".progress-circle").GetAttribute("style"));
    }
}
