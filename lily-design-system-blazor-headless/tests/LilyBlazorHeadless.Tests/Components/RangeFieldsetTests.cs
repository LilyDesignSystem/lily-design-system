using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class RangeFieldsetTests : TestContext
{
    public RangeFieldsetTests()
    {
        var module = JSInterop.SetupModule(SwitchButton.FormResetModulePath);
        var handle = module.SetupModule("attachRangePairReset", _ => true);
        handle.SetupVoid("dispose").SetVoidResult();
    }

    [Fact]
    public void Attaches_once_with_the_first_ordered_pair_even_if_the_parameters_change()
    {
        var cut = Render(p => p.Add(x => x.Minimum, 90).Add(x => x.Maximum, 45.5)
            .Add(x => x.Step, 0.5).AddUnmatched("form", "prices"));
        cut.SetParametersAndRender(p => p.Add(x => x.Minimum, 10).Add(x => x.Maximum, 70));
        var call = Assert.Single(JSInterop.Invocations["attachRangePairReset"]);
        Assert.Equal(45.5, call.Arguments[1]);
        Assert.Equal(45.5, call.Arguments[2]);
        Assert.Equal("OnFormReset", call.Arguments[4]);
    }

    [Theory]
    [InlineData(double.NaN)]
    [InlineData(double.PositiveInfinity)]
    [InlineData(0)]
    [InlineData(-1)]
    public void Both_thumbs_use_the_native_default_for_an_invalid_step(double step)
    {
        var cut = Render(p => p.Add(x => x.Step, step));
        Assert.All(cut.FindAll("input"), input => Assert.Equal("1", input.GetAttribute("step")));
    }

    [Fact]
    public async Task Reset_restores_both_bindings_once_on_the_current_scale_even_when_disabled()
    {
        var lows = new List<double?>();
        var highs = new List<double?>();
        var changes = new List<(double, double)>();
        var cut = Render(p => p.Add(x => x.Minimum, 20.5).Add(x => x.Maximum, 80.5).Add(x => x.Step, 0.5)
            .Add(x => x.MinimumChanged, value => lows.Add(value))
            .Add(x => x.MaximumChanged, value => highs.Add(value))
            .Add(x => x.OnChange, pair => changes.Add(pair)));
        cut.SetParametersAndRender(p => p.Add(x => x.Minimum, 35).Add(x => x.Maximum, 55)
            .Add(x => x.Min, 30).Add(x => x.Max, 70).Add(x => x.Disabled, true));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(20.5, 80.5));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(30, 70));
        Assert.Equal(["30", "70"], cut.FindAll("input").Select(input => input.GetAttribute("value")));
        Assert.Equal(30, Assert.Single(lows));
        Assert.Equal(70, Assert.Single(highs));
        Assert.Equal((30d, 70d), Assert.Single(changes));

        await cut.Instance.DisposeAsync();
        await cut.Instance.DisposeAsync();
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(35, 55));
        Assert.Single(changes);
        Assert.Single(JSInterop.Invocations["dispose"]);
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public async Task A_new_edit_uses_the_restored_opposite_thumb(bool lower)
    {
        var changes = new List<(double, double)>();
        var cut = Render(p => p.Add(x => x.Minimum, 20).Add(x => x.Maximum, 80)
            .Add(x => x.OnChange, pair => changes.Add(pair)));
        cut.SetParametersAndRender(p => p.Add(x => x.Minimum, 35).Add(x => x.Maximum, 55));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(20, 80));
        await cut.FindAll("input")[lower ? 0 : 1].InputAsync(new ChangeEventArgs { Value = lower ? "95" : "5" });
        Assert.Equal([(20d, 80d), lower ? (80d, 80d) : (20d, 20d)], changes);
    }

    [Fact]
    public async Task Reset_only_publishes_the_changed_binding_and_keeps_the_pair_ordered()
    {
        var changes = new List<(double, double)>();
        var cut = Render(p => p.Add(x => x.Minimum, 90).Add(x => x.Maximum, 40)
            .Add(x => x.MaximumChanged, _ => Assert.Fail("The maximum did not change."))
            .Add(x => x.OnChange, pair => changes.Add(pair)));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(90, 40));
        Assert.Equal((40d, 40d), Assert.Single(changes));
        Assert.Equal(40, cut.Instance.Minimum);
    }

    [Fact]
    public async Task A_second_reset_supersedes_an_earlier_suspended_callback()
    {
        var suspended = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var resume = new TaskCompletionSource(TaskCreationOptions.RunContinuationsAsynchronously);
        var highs = new List<double?>();
        var changes = new List<(double, double)>();
        var cut = Render(p => p.Add(x => x.Minimum, 30).Add(x => x.Maximum, 60)
            .Add(x => x.MinimumChanged, EventCallback.Factory.Create<double?>(this, async (double? value) =>
            {
                if (value != 20) return;
                suspended.SetResult();
                await resume.Task;
            }))
            .Add(x => x.MaximumChanged, value => highs.Add(value))
            .Add(x => x.OnChange, pair => changes.Add(pair)));
        var first = cut.InvokeAsync(() => cut.Instance.OnFormReset(20, 80));
        await suspended.Task.WaitAsync(TimeSpan.FromSeconds(5));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(25, 75));
        resume.SetResult();
        await first;
        Assert.Equal(75, Assert.Single(highs));
        Assert.Equal((25d, 75d), Assert.Single(changes));
    }

    [Theory]
    [InlineData(true, false)]
    [InlineData(false, false)]
    [InlineData(true, true)]
    public async Task Reset_or_disposal_during_a_crossing_edit_prevents_the_stale_move(bool lower, bool dispose)
    {
        var changes = new List<(double, double)>();
        var cut = Render(p => p.Add(x => x.Minimum, 20).Add(x => x.Maximum, 80)
            .Add(x => x.OnChange, pair => changes.Add(pair)));
        await cut.InvokeAsync(async () =>
        {
            // MoveAsync yields once after showing the raw value and before clamping.
            var pending = cut.FindAll("input")[lower ? 0 : 1].InputAsync(new ChangeEventArgs { Value = lower ? "95" : "5" });
            if (dispose) await cut.Instance.DisposeAsync();
            else await cut.Instance.OnFormReset(20, 80);
            await pending;
        });
        Assert.Empty(changes);
        if (!dispose) Assert.Equal(["20", "80"], cut.FindAll("input").Select(input => input.GetAttribute("value")));
    }

    [Fact]
    public async Task A_reset_to_implicit_endpoints_keeps_both_bindings_unset()
    {
        var cut = Render(p => p.Add(x => x.Min, -5).Add(x => x.Max, 40)
            .Add(x => x.MinimumChanged, _ => Assert.Fail("The implicit lower bound did not change."))
            .Add(x => x.MaximumChanged, _ => Assert.Fail("The implicit upper bound did not change."))
            .Add(x => x.OnChange, _ => Assert.Fail("The pair did not change.")));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(-5, 40));
        Assert.Null(cut.Instance.Minimum);
        Assert.Null(cut.Instance.Maximum);
        Assert.Equal(["-5", "40"], cut.FindAll("input").Select(input => input.GetAttribute("value")));
    }

    [Fact]
    public async Task Reset_that_only_changes_the_upper_thumb_publishes_one_pair()
    {
        var changes = new List<(double, double)>();
        var cut = Render(p => p.Add(x => x.Minimum, 20).Add(x => x.Maximum, 60)
            .Add(x => x.MinimumChanged, _ => Assert.Fail("The minimum did not change."))
            .Add(x => x.OnChange, pair => changes.Add(pair)));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset(20, 80));
        Assert.Equal((20d, 80d), Assert.Single(changes));
        Assert.Equal(80, cut.Instance.Maximum);
    }

    [Theory]
    [InlineData("minimum")]
    [InlineData("maximum")]
    [InlineData("pair")]
    public async Task Disposing_from_a_reset_callback_stops_later_notifications(string stop)
    {
        var seen = new List<string>();
        RangeFieldset? field = null;
        async Task Notify(string name)
        {
            seen.Add(name);
            if (stop == name) await field!.DisposeAsync();
        }
        var cut = Render(p => p.Add(x => x.Minimum, 30).Add(x => x.Maximum, 60)
            .Add(x => x.MinimumChanged, EventCallback.Factory.Create<double?>(this, (double? _) => Notify("minimum")))
            .Add(x => x.MaximumChanged, EventCallback.Factory.Create<double?>(this, (double? _) => Notify("maximum")))
            .Add(x => x.OnChange, EventCallback.Factory.Create<(double, double)>(this, ((double, double) _) => Notify("pair"))));
        field = cut.Instance;
        await cut.InvokeAsync(() => field.OnFormReset(20, 80));
        await cut.Find("input").InputAsync(new ChangeEventArgs { Value = "40" });
        Assert.Equal(new[] { "minimum", "maximum", "pair" }.Take(seen.Count), seen);
        Assert.Equal(stop, seen.Last());
        Assert.Equal(20, field.Minimum);
    }

    [Theory]
    [InlineData("maximum")]
    [InlineData("pair")]
    [InlineData("move")]
    public async Task A_reset_from_a_callback_wins_over_the_earlier_operation(string step)
    {
        var changes = new List<(double, double)>();
        RangeFieldset? field = null;
        var cut = Render(p => p.Add(x => x.Minimum, 30).Add(x => x.Maximum, 60)
            .Add(x => x.MaximumChanged, EventCallback.Factory.Create<double?>(this, (double? value) =>
                value == 80 && step != "pair" ? field!.OnFormReset(25, 75) : Task.CompletedTask))
            .Add(x => x.OnChange, EventCallback.Factory.Create<(double, double)>(this, pair =>
            {
                changes.Add(pair);
                return step == "pair" && pair.Item2 == 80 ? field!.OnFormReset(25, 75) : Task.CompletedTask;
            })));
        field = cut.Instance;
        if (step == "move") await cut.FindAll("input")[1].InputAsync(new ChangeEventArgs { Value = "80" });
        else await cut.InvokeAsync(() => field.OnFormReset(20, 80));
        Assert.Equal(step == "pair" ? new[] { (20d, 80d), (25d, 75d) } : new[] { (25d, 75d) }, changes);
        Assert.Equal(["25", "75"], cut.FindAll("input").Select(input => input.GetAttribute("value")));
    }

    [Fact]
    public async Task Disposing_from_a_move_callback_suppresses_the_pair_notification()
    {
        RangeFieldset? field = null;
        var cut = Render(p => p.Add(x => x.Minimum, 30).Add(x => x.Maximum, 60)
            .Add(x => x.MinimumChanged, EventCallback.Factory.Create<double?>(this, (double? _) => field!.DisposeAsync().AsTask()))
            .Add(x => x.OnChange, _ => Assert.Fail("A disposed field sent a change.")));
        field = cut.Instance;
        await cut.Find("input").InputAsync(new ChangeEventArgs { Value = "35" });
        Assert.Equal(35, field.Minimum);
        Assert.Single(JSInterop.Invocations["dispose"]);
    }

    private IRenderedComponent<RangeFieldset> Render(Action<ComponentParameterCollectionBuilder<RangeFieldset>>? more = null) =>
        RenderComponent<RangeFieldset>(p =>
        {
            p.Add(x => x.Legend, "Price")
             .Add(x => x.MinimumLabel, "Lowest price")
             .Add(x => x.MaximumLabel, "Highest price");
            more?.Invoke(p);
        });

    [Fact]
    public void Is_a_fieldset_with_a_legend_and_two_range_inputs_on_one_scale()
    {
        var cut = Render(p => p.Add(x => x.Min, 10).Add(x => x.Max, 90).Add(x => x.Step, 5).Add(x => x.CssClass, "extra"));
        var root = cut.Find("fieldset.range-fieldset");
        Assert.Contains("extra", root.GetAttribute("class"));
        Assert.Equal("Price", cut.Find("legend.range-fieldset-legend").TextContent);
        var lower = cut.Find("input.range-fieldset-minimum");
        var upper = cut.Find("input.range-fieldset-maximum");
        Assert.Equal("Lowest price", lower.GetAttribute("aria-label"));
        Assert.Equal("Highest price", upper.GetAttribute("aria-label"));
        foreach (var input in new[] { lower, upper })
        {
            Assert.Equal("range", input.GetAttribute("type"));
            Assert.Equal("10", input.GetAttribute("min"));
            Assert.Equal("90", input.GetAttribute("max"));
            Assert.Equal("5", input.GetAttribute("step"));
        }
        Assert.Equal("10", lower.GetAttribute("value"));
        Assert.Equal("90", upper.GetAttribute("value"));
    }

    [Fact]
    public async Task The_lower_thumb_stops_at_the_upper_one()
    {
        double? bound = null;
        (double, double)? changed = null;
        var cut = Render(p => p.Add(x => x.Minimum, 20).Add(x => x.Maximum, 60)
            .Add(x => x.MinimumChanged, v => bound = v)
            .Add(x => x.OnChange, v => changed = v));
        await cut.Find("input.range-fieldset-minimum").InputAsync(new ChangeEventArgs { Value = "80" });
        Assert.Equal("60", cut.Find("input.range-fieldset-minimum").GetAttribute("value"));
        Assert.Equal(60, bound);
        Assert.Equal((60d, 60d), changed);
    }

    [Fact]
    public async Task The_upper_thumb_stops_at_the_lower_one()
    {
        var cut = Render(p => p.Add(x => x.Minimum, 20).Add(x => x.Maximum, 60));
        await cut.Find("input.range-fieldset-maximum").InputAsync(new ChangeEventArgs { Value = "5" });
        Assert.Equal("20", cut.Find("input.range-fieldset-maximum").GetAttribute("value"));
    }

    [Fact]
    public async Task A_move_within_bounds_is_kept()
    {
        var cut = Render(p => p.Add(x => x.Minimum, 20).Add(x => x.Maximum, 60));
        await cut.Find("input.range-fieldset-minimum").InputAsync(new ChangeEventArgs { Value = "30" });
        await cut.Find("input.range-fieldset-maximum").InputAsync(new ChangeEventArgs { Value = "70" });
        Assert.Equal("30", cut.Find("input.range-fieldset-minimum").GetAttribute("value"));
        Assert.Equal("70", cut.Find("input.range-fieldset-maximum").GetAttribute("value"));
    }

    [Fact]
    public void Each_value_is_its_own_form_field()
    {
        var cut = Render(p => p.Add(x => x.MinimumName, "price-min").Add(x => x.MaximumName, "price-max"));
        Assert.Equal("price-min", cut.Find("input.range-fieldset-minimum").GetAttribute("name"));
        Assert.Equal("price-max", cut.Find("input.range-fieldset-maximum").GetAttribute("name"));
    }

    [Fact]
    public void Disabled_disables_the_fieldset()
    {
        Assert.True(Render(p => p.Add(x => x.Disabled, true)).Find("fieldset").HasAttribute("disabled"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        Assert.Equal("value", Render(p => p.AddUnmatched("data-test", "value")).Find(".range-fieldset").GetAttribute("data-test"));
    }

    [Fact]
    public void Both_thumbs_use_the_external_form_and_ordered_defaults()
    {
        var cut = Render(p => p.AddUnmatched("form", "outside").Add(x => x.Minimum, 85).Add(x => x.Maximum, 45));
        foreach (var input in cut.FindAll("input"))
        {
            Assert.Equal("outside", input.GetAttribute("form"));
            Assert.Equal("45", input.GetAttribute("value"));
        }
    }

    [Fact]
    public void Reversed_limits_collapse_and_nonfinite_values_never_reach_the_track()
    {
        var cut = Render(p => p.Add(x => x.Min, 60).Add(x => x.Max, 5).Add(x => x.Maximum, double.NaN));
        foreach (var input in cut.FindAll("input"))
        {
            Assert.Equal("60", input.GetAttribute("max"));
            Assert.Equal("60", input.GetAttribute("value"));
        }
    }

    [Fact]
    public async Task Disabled_and_invalid_inputs_do_not_publish_and_other_edits_respect_the_scale()
    {
        var changes = new List<(double, double)>();
        var cut = Render(p => p.Add(x => x.Min, -10).Add(x => x.Max, 60)
            .Add(x => x.Disabled, true).Add(x => x.OnChange, pair => changes.Add(pair)));
        var low = cut.Find(".range-fieldset-minimum");
        await low.InputAsync(new ChangeEventArgs { Value = "30" });
        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, false));
        foreach (var invalid in new[] { "bad", "NaN", "Infinity" })
            await low.InputAsync(new ChangeEventArgs { Value = invalid });
        Assert.Empty(changes);
        await low.InputAsync(new ChangeEventArgs { Value = "-999" });
        Assert.Equal((-10d, 60d), Assert.Single(changes));
    }

    // A native range input reads a limit that is no number as 0 or 100, so the thumbs do too.
    [Fact]
    public void A_limit_that_is_no_number_falls_back_to_the_native_scale()
    {
        var cut = RenderComponent<RangeFieldset>(p => p
            .Add(x => x.Legend, "Price")
            .Add(x => x.Min, double.NaN).Add(x => x.Max, double.PositiveInfinity)
            .Add(x => x.Minimum, -5).Add(x => x.Maximum, 500));
        Assert.Equal(["0", "100"], cut.FindAll("input").Select(input => input.GetAttribute("value")));
    }
}
