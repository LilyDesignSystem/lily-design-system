using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class DialTests : BunitContext
{
    // The first left or right arrow imports the direction module.
    public DialTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = Render<Dial>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".dial");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = Render<Dial>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".dial");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = Render<Dial>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".dial");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    private double? _reported;

    private IRenderedComponent<Dial> Make(double value, double min = 0, double max = 100, double step = 1, bool disabled = false) =>
        Render<Dial>(p => p
            .Add(x => x.Label, "Volume")
            .Add(x => x.Value, value)
            .Add(x => x.Min, min)
            .Add(x => x.Max, max)
            .Add(x => x.Step, step)
            .Add(x => x.Disabled, disabled)
            .Add(x => x.ValueChanged, (double v) => _reported = v));

    private static void Press(IRenderedComponent<Dial> cut, string key, bool shift = false) =>
        cut.Find(".dial").KeyDown(new KeyboardEventArgs { Key = key, ShiftKey = shift });

    private static string? Now(IRenderedComponent<Dial> cut) => cut.Find(".dial").GetAttribute("aria-valuenow");

    [Fact]
    public void Is_a_focusable_labelled_slider_reporting_value_and_bounds()
    {
        var cut = Make(50, -10, 90);
        var root = cut.Find(".dial");
        Assert.Equal("slider", root.GetAttribute("role"));
        Assert.Equal("0", root.GetAttribute("tabindex"));
        Assert.Equal("Volume", root.GetAttribute("aria-label"));
        Assert.Equal(new[] { "50", "-10", "90" }, new[] { "aria-valuenow", "aria-valuemin", "aria-valuemax" }.Select(a => root.GetAttribute(a)));
        Assert.False(root.HasAttribute("aria-disabled"));
    }

    [Fact]
    public void Right_and_Up_raise_and_Left_and_Down_lower_by_one_step()
    {
        var cut = Make(50, step: 2);
        Press(cut, "ArrowRight");
        Assert.Equal("52", Now(cut));
        Press(cut, "ArrowUp");
        Assert.Equal("54", Now(cut));
        Press(cut, "ArrowLeft");
        Press(cut, "ArrowDown");
        Press(cut, "ArrowDown");
        Assert.Equal("48", Now(cut));
        Assert.Equal(48, _reported);
    }

    [Fact]
    public void Shift_moves_ten_steps_and_the_value_stays_in_bounds()
    {
        var cut = Make(50);
        Press(cut, "ArrowRight", shift: true);
        Assert.Equal("60", Now(cut));
        for (var i = 0; i < 5; i++) Press(cut, "ArrowUp", shift: true);
        Assert.Equal("100", Now(cut));
        Press(cut, "ArrowDown", shift: true);
        Assert.Equal("90", Now(cut));
        for (var i = 0; i < 12; i++) Press(cut, "ArrowLeft", shift: true);
        Assert.Equal("0", Now(cut));
    }

    [Fact]
    public void Home_and_End_jump_to_the_bounds()
    {
        var cut = Make(50, -20, 150);
        Press(cut, "End");
        Assert.Equal("150", Now(cut));
        Press(cut, "Home");
        Assert.Equal("-20", Now(cut));
        Assert.Equal(-20, _reported);
    }

    [Fact]
    public void Other_keys_change_nothing()
    {
        var cut = Make(50);
        Press(cut, "Enter");
        Press(cut, "PageUp");
        Assert.Equal("50", Now(cut));
        Assert.Null(_reported);
    }

    [Fact]
    public void Disabled_leaves_the_tab_order_and_ignores_keys()
    {
        var cut = Make(50, disabled: true);
        var root = cut.Find(".dial");
        Assert.Equal("-1", root.GetAttribute("tabindex"));
        Assert.Equal("true", root.GetAttribute("aria-disabled"));
        Press(cut, "ArrowRight");
        Press(cut, "End");
        Assert.Equal("50", Now(cut));
        Assert.Null(_reported);
    }

    [Fact]
    public void Right_to_left_swaps_the_left_and_right_arrows_not_up_and_down()
    {
        // Right-to-left swaps the horizontal arrows, as in the other components (tasks.md P68-T2).
        JSInterop.SetupModule("./_content/LilyDesignSystem.Blazor.Headless/direction.js").Setup<bool>("isRtl", _ => true).SetResult(true);
        var cut = Make(50);
        Press(cut, "ArrowLeft");
        Assert.Equal("51", Now(cut));
        Press(cut, "ArrowRight");
        Assert.Equal("50", Now(cut));
        Press(cut, "ArrowUp");
        Assert.Equal("51", Now(cut));
    }

    [Fact]
    public void Invalid_bounds_never_publish_an_inverted_or_nonfinite_slider()
    {
        var cut = Make(5, 60, 10);
        Assert.Equal("60", Now(cut));
        Assert.Equal("60", cut.Find(".dial").GetAttribute("aria-valuemax"));
        Press(cut, "ArrowUp");
        Assert.Null(_reported);
        cut.Render(p => p.Add(x => x.Min, double.NaN)
            .Add(x => x.Max, double.PositiveInfinity).Add(x => x.Value, double.NaN));
        Assert.Equal("0", Now(cut));
        Assert.Equal("100", cut.Find(".dial").GetAttribute("aria-valuemax"));
    }

    [Fact]
    public void Step_and_keyboard_movement_start_at_the_displayed_position()
    {
        var cut = Make(190, step: -1);
        Press(cut, "ArrowDown");
        Assert.Equal(99, _reported);
        cut.Render(p => p.Add(x => x.Value, 0.2).Add(x => x.Step, 0.1));
        Press(cut, "ArrowUp");
        Assert.Equal("0.3", Now(cut));
        Assert.Equal(0.3, _reported);
    }

    [Theory]
    [InlineData("3", "3")]
    [InlineData(null, null)]
    public void A_passed_tabindex_replaces_the_dials_own(string? given, string? rendered)
    {
        var cut = Make(20);
        cut.Render(p => p.Add(x => x.AdditionalAttributes,
            new Dictionary<string, object> { ["tabindex"] = given!, ["aria-disabled"] = null! }));
        Assert.Equal(rendered, cut.Find(".dial").GetAttribute("tabindex"));
        Press(cut, "End");
        Assert.Equal(100, _reported);
    }

    [Fact]
    public void Aria_disabled_prevents_keyboard_changes_and_removes_the_tab_stop()
    {
        var cut = Make(20);
        cut.Render(p => p.AddUnmatched("aria-disabled", "true"));
        Press(cut, "End");
        Assert.Equal("-1", cut.Find(".dial").GetAttribute("tabindex"));
        Assert.Equal("20", Now(cut));
        Assert.Null(_reported);
    }

    [Fact]
    public void Composition_and_tiny_steps_preserve_the_current_precision()
    {
        var cut = Make(2e-110, step: 1e-110);
        cut.Find(".dial").KeyDown(new KeyboardEventArgs { Key = "End", IsComposing = true });
        Assert.Null(_reported);
        Press(cut, "ArrowDown");
        Assert.Equal(1e-110, _reported);
    }

    [Fact]
    public void Dial_value_is_the_position_within_the_range_and_the_callers_style_is_kept()
    {
        var cut = Render<Dial>(p => p
            .Add(x => x.Label, "Volume")
            .Add(x => x.Value, 30)
            .Add(x => x.Min, 20)
            .Add(x => x.Max, 60)
            .AddUnmatched("style", "color: red"));
        Assert.Equal("--dial-value: 25; color: red", cut.Find(".dial").GetAttribute("style"));
        cut.Find(".dial").KeyDown(new KeyboardEventArgs { Key = "ArrowUp" });
        Assert.Equal("--dial-value: 27.5; color: red", cut.Find(".dial").GetAttribute("style"));
    }

    [Fact]
    public void Dial_value_is_0_when_the_range_is_one_point()
    {
        var cut = Render<Dial>(p => p.Add(x => x.Label, "Volume").Add(x => x.Value, 5).Add(x => x.Min, 5).Add(x => x.Max, 5));
        Assert.Equal("--dial-value: 0", cut.Find(".dial").GetAttribute("style"));
    }
}
