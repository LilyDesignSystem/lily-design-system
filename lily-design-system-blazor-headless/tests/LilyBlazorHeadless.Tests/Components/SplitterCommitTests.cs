using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// Splitter Step and OnCommit (tasks.md P85-T9, finding 33). The drag and the keys are ActionBar.razor.js, generated from
// shared/widget-keys.ts and tested there.
public class SplitterCommitTests : TestContext
{
    public SplitterCommitTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    [Fact]
    public void The_keys_attach_with_Step()
    {
        var module = JSInterop.SetupModule(KeyedComponentBase.ModulePath);
        RenderComponent<Splitter>(p => p.Add(x => x.Label, "Resize").Add(x => x.Step, 5));
        var attach = Assert.Single(module.Invocations, i => i.Identifier == "attach");
        var options = attach.Arguments[2]!;
        Assert.Equal(5.0, options.GetType().GetProperty("step")!.GetValue(options));
    }

    [Fact]
    public async Task OnKeyedCommit_reports_the_settled_value_to_OnCommit()
    {
        double? committed = null;
        var cut = RenderComponent<Splitter>(p => p.Add(x => x.Label, "Resize").Add(x => x.OnCommit, (double v) => committed = v));
        await cut.InvokeAsync(() => cut.Instance.OnKeyedCommit(42));
        Assert.Equal(42, committed);
    }

    [Fact]
    public async Task A_keyed_component_that_does_not_commit_ignores_it()
    {
        var cut = RenderComponent<ActionBar>();
        await cut.InvokeAsync(() => cut.Instance.OnKeyedCommit(1));
    }

    [Fact]
    public void The_keys_attach_with_UnitSize()
    {
        var module = JSInterop.SetupModule(KeyedComponentBase.ModulePath);
        RenderComponent<Splitter>(p => p.Add(x => x.Label, "Width").Add(x => x.UnitSize, 1));
        var options = Assert.Single(module.Invocations, i => i.Identifier == "attach").Arguments[2]!;
        Assert.Equal(1.0, options.GetType().GetProperty("unitSize")!.GetValue(options));
    }

    // A value changed from outside moves the divider (tasks.md P85-T9): the property is rendered, as in React, Vue and Solid.
    [Fact]
    public void A_Value_changed_from_outside_moves_the_position()
    {
        var cut = RenderComponent<Splitter>(p => p.Add(x => x.Label, "Resize").Add(x => x.Value, 30));
        Assert.Equal("--splitter-position: 30%;", cut.Find(".splitter").GetAttribute("style"));
        cut.SetParametersAndRender(p => p.Add(x => x.Value, 70));
        Assert.Equal("--splitter-position: 70%;", cut.Find(".splitter").GetAttribute("style"));
        Assert.Equal("70", cut.Find(".splitter").GetAttribute("aria-valuenow"));
    }

    [Fact]
    public void The_position_is_in_pixels_with_UnitSize_and_stays_in_the_range()
    {
        var cut = RenderComponent<Splitter>(p => p.Add(x => x.Label, "Width").Add(x => x.Value, 256).Add(x => x.Min, 200)
            .Add(x => x.Max, 480).Add(x => x.UnitSize, 2));
        Assert.Equal("--splitter-position: 512px;", cut.Find(".splitter").GetAttribute("style"));
        cut.SetParametersAndRender(p => p.Add(x => x.Value, 900));
        Assert.Equal("--splitter-position: 960px;", cut.Find(".splitter").GetAttribute("style"));
        Assert.Equal("480", cut.Find(".splitter").GetAttribute("aria-valuenow"));
    }

    // As shared/widget-keys.ts splitterPosition and splitterValue: a unit that is not a positive number gives a
    // percentage, and a value that is not a number is shown at 50.
    [Theory]
    [InlineData(0)]
    [InlineData(-2)]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    public void A_UnitSize_that_is_not_a_positive_number_gives_a_percentage(double unit)
    {
        var cut = RenderComponent<Splitter>(p => p.Add(x => x.Label, "Width").Add(x => x.Value, 30).Add(x => x.UnitSize, unit));
        Assert.Equal("--splitter-position: 30%;", cut.Find(".splitter").GetAttribute("style"));
    }

    [Theory]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    public void A_Value_that_is_not_a_number_is_shown_at_50(double value)
    {
        var cut = RenderComponent<Splitter>(p => p.Add(x => x.Label, "Resize").Add(x => x.Value, value));
        Assert.Equal("--splitter-position: 50%;", cut.Find(".splitter").GetAttribute("style"));
        Assert.Equal("50", cut.Find(".splitter").GetAttribute("aria-valuenow"));
    }

    [Fact]
    public void The_consumers_own_style_is_kept()
    {
        var cut = RenderComponent<Splitter>(p => p.Add(x => x.Label, "Resize").AddUnmatched("style", "inline-size: 4px")
            .AddUnmatched("data-test", "d"));
        var root = cut.Find(".splitter");
        Assert.Equal("--splitter-position: 50%; inline-size: 4px", root.GetAttribute("style"));
        Assert.Equal("d", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Numbers_are_written_with_a_point_in_every_culture()
    {
        var before = System.Globalization.CultureInfo.CurrentCulture;
        System.Globalization.CultureInfo.CurrentCulture = System.Globalization.CultureInfo.GetCultureInfo("de-DE");
        try
        {
            var cut = RenderComponent<Splitter>(p => p.Add(x => x.Label, "Breite").Add(x => x.Value, 12.5).Add(x => x.Min, 0.5)
                .Add(x => x.Max, 99.5));
            var root = cut.Find(".splitter");
            Assert.Equal("--splitter-position: 12.5%;", root.GetAttribute("style"));
            Assert.Equal("12.5", root.GetAttribute("aria-valuenow"));
            Assert.Equal("0.5", root.GetAttribute("aria-valuemin"));
            Assert.Equal("99.5", root.GetAttribute("aria-valuemax"));
        }
        finally { System.Globalization.CultureInfo.CurrentCulture = before; }
    }
}
