using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class WheelPickerTests : TestContext
{
    public WheelPickerTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private static readonly WheelPickerOption[] Months =
    [
        new("1", "January"), new("2", "February"), new("3", "March"), new("4", "April", true), new("5", "May"),
    ];

    private IRenderedComponent<WheelPicker> Render(Action<ComponentParameterCollectionBuilder<WheelPicker>>? extra = null, string value = "2", List<string>? changes = null, WheelPickerOption[]? options = null) =>
        RenderComponent<WheelPicker>(p =>
        {
            p.Add(x => x.Label, "Month").Add(x => x.Options, options ?? Months).Add(x => x.Value, value);
            p.Add(x => x.ValueChanged, EventCallback.Factory.Create<string>(this, v => changes?.Add(v)));
            extra?.Invoke(p);
        });

    private static string? Selected(IRenderedComponent<WheelPicker> c) =>
        c.FindAll("[role=option]").FirstOrDefault(o => o.GetAttribute("aria-selected") == "true")?.TextContent;

    [Fact]
    public void CompositionDoesNotChangeSelectionOrStartAPrefix()
    {
        var cut = Render();
        foreach (var key in new[] { "ArrowUp", "End", "z" })
        {
            cut.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = key, IsComposing = true });
            Assert.Equal("February", Selected(cut));
        }
        cut.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "m" });
        Assert.Equal("March", Selected(cut));
    }

    [Fact]
    public void VeryLargePagesStopAtTheFirstAndLastEnabledOptions()
    {
        var cut = Render(p => p.Add(x => x.PageSize, int.MaxValue).Add(x => x.Loop, true));
        cut.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "PageDown" });
        Assert.Equal("May", Selected(cut));
        cut.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "PageUp" });
        Assert.Equal("January", Selected(cut));
    }

    [Fact]
    public void TypeaheadSkipsMarksWithoutSplittingSupplementaryCharacters()
    {
        WheelPickerOption[] options = [new("a", "A\u20ddB"), new("b", "A\U0001d165B")];
        Assert.Equal(0, WheelPickerKeys.TypeaheadIndex(options, 0, "ab\u093e"));
        Assert.Equal(1, WheelPickerKeys.TypeaheadIndex(options, 1, "ab"));
    }

    [Theory]
    [InlineData("reset")]
    [InlineData("move")]
    [InlineData("click")]
    [InlineData("scroll")]
    public async Task TypeaheadRestartsAfterSelectionOrResetEvenWhenTheValueIsUnchanged(string action)
    {
        var c = Render();
        void Key(string key) => c.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = key });
        Key("z");
        switch (action)
        {
            case "reset": await c.InvokeAsync(() => c.Instance.OnWheelReset()); break;
            case "move": Key("ArrowUp"); break;
            case "click": c.Find("[data-value='2']").Click(); break;
            case "scroll": await c.InvokeAsync(() => c.Instance.OnWheelChoose(1)); break;
        }
        Key("m");
        Assert.Equal("March", Selected(c));
    }

    [Fact]
    public void Renders_div_with_base_class_first_then_consumer_class_and_a_vertical_listbox()
    {
        var c = Render(p => p.Add(x => x.CssClass, "mine"));
        Assert.Equal("wheel-picker mine", c.Find("div.wheel-picker").GetAttribute("class"));
        var list = c.Find(".wheel-picker-list");
        Assert.Equal("listbox", list.GetAttribute("role"));
        Assert.Equal("vertical", list.GetAttribute("aria-orientation"));
        Assert.Equal("Month", list.GetAttribute("aria-label"));
    }

    [Fact]
    public void Renders_one_option_per_entry_and_marks_only_the_selected_one()
    {
        var c = Render();
        Assert.Equal(5, c.FindAll("[role=option]").Count);
        Assert.Equal("February", Selected(c));
        Assert.Single(c.FindAll("[aria-selected=true]"));
    }

    [Fact]
    public void Points_aria_activedescendant_at_the_selected_option_and_is_focusable()
    {
        var c = Render();
        var list = c.Find(".wheel-picker-list");
        Assert.Equal("February", c.Find("#" + list.GetAttribute("aria-activedescendant")).TextContent);
        Assert.Equal("0", list.GetAttribute("tabindex"));
    }

    [Fact]
    public void Selects_nothing_and_has_no_activedescendant_for_an_unknown_value()
    {
        var c = Render(value: "");
        Assert.Null(Selected(c));
        Assert.Null(c.Find(".wheel-picker-list").GetAttribute("aria-activedescendant"));
    }

    [Fact]
    public void ArrowDown_selects_the_next_enabled_option_skipping_a_disabled_one_and_raises_ValueChanged_once()
    {
        var changes = new List<string>();
        var c = Render(value: "3", changes: changes);
        c.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "ArrowDown" });
        Assert.Equal("May", Selected(c));
        Assert.Equal(["5"], changes);
    }

    [Fact]
    public void ArrowUp_Home_and_End_move_the_selection()
    {
        var c = Render();
        var list = c.Find(".wheel-picker-list");
        list.KeyDown(new KeyboardEventArgs { Key = "ArrowUp" });
        Assert.Equal("January", Selected(c));
        list.KeyDown(new KeyboardEventArgs { Key = "End" });
        Assert.Equal("May", Selected(c));
        list.KeyDown(new KeyboardEventArgs { Key = "Home" });
        Assert.Equal("January", Selected(c));
    }

    [Fact]
    public void Stops_at_the_ends_unless_Loop_is_set()
    {
        var plain = Render(value: "1");
        plain.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "ArrowUp" });
        Assert.Equal("January", Selected(plain));
        var looped = Render(p => p.Add(x => x.Loop, true), value: "1");
        looped.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "ArrowUp" });
        Assert.Equal("May", Selected(looped));
    }

    [Fact]
    public void PageDown_moves_by_PageSize()
    {
        var c = Render(p => p.Add(x => x.PageSize, 2), value: "1");
        c.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "PageDown" });
        Assert.Equal("March", Selected(c));
    }

    [Fact]
    public void Type_ahead_selects_the_option_starting_with_the_typed_letter()
    {
        var c = Render(value: "1");
        c.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "m" });
        Assert.Equal("March", Selected(c));
    }

    [Fact]
    public void Clicking_an_enabled_option_selects_it_and_a_disabled_one_does_nothing()
    {
        var changes = new List<string>();
        var c = Render(changes: changes);
        c.Find("[data-value='5']").Click();
        Assert.Equal("May", Selected(c));
        c.Find("[data-value='4']").Click();
        Assert.Equal("May", Selected(c));
        Assert.Equal(["5"], changes);
    }

    [Fact]
    public void Selecting_the_value_already_held_is_a_no_op()
    {
        var changes = new List<string>();
        var c = Render(value: "5", changes: changes);
        c.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "End" });
        c.Find("[data-value='5']").Click();
        Assert.Empty(changes);
    }

    [Fact]
    public void Marks_disabled_options_with_aria_disabled()
    {
        var c = Render();
        Assert.Equal("true", c.Find("[data-value='4']").GetAttribute("aria-disabled"));
        Assert.Null(c.Find("[data-value='3']").GetAttribute("aria-disabled"));
    }

    [Fact]
    public void When_disabled_it_is_not_focusable_and_ignores_keys_and_clicks()
    {
        var changes = new List<string>();
        var c = Render(p => p.Add(x => x.Disabled, true), changes: changes);
        var list = c.Find(".wheel-picker-list");
        Assert.Equal("-1", list.GetAttribute("tabindex"));
        Assert.Equal("true", list.GetAttribute("aria-disabled"));
        list.KeyDown(new KeyboardEventArgs { Key = "ArrowDown" });
        c.Find("[data-value='5']").Click();
        Assert.Equal("February", Selected(c));
        Assert.Empty(changes);
    }

    [Fact]
    public void Renders_a_hidden_input_only_when_a_Name_is_given_carrying_the_value()
    {
        Assert.Empty(Render().FindAll("input"));
        var input = Render(p => p.Add(x => x.Name, "month")).Find("input[type=hidden]");
        Assert.Equal("month", input.GetAttribute("name"));
        Assert.Equal("2", input.GetAttribute("value"));
    }

    [Fact]
    public void Spreads_unmatched_attributes_on_the_root()
    {
        var el = Render(p => p.AddUnmatched("id", "c1").AddUnmatched("data-test", "x")).Find("div.wheel-picker");
        Assert.Equal("c1", el.Id);
        Assert.Equal("x", el.GetAttribute("data-test"));
    }

    [Fact]
    public void Keys_skip_disabled_options_and_match_the_shared_model()
    {
        Assert.Equal(4, WheelPickerKeys.NextIndex(Months, 2, "ArrowDown"));
        Assert.Equal(2, WheelPickerKeys.NextIndex(Months, 4, "ArrowUp"));
        Assert.Equal(-1, WheelPickerKeys.NextIndex([new WheelPickerOption("a", "a", true)], -1, "Home"));
        Assert.Equal(2, WheelPickerKeys.TypeaheadIndex(Months, 0, "Mar"));
        Assert.Equal(0, WheelPickerKeys.TypeaheadIndex([new WheelPickerOption("1", "École")], -1, "e"));
    }

    [Theory]
    [InlineData("𠮷", "𠮷")]
    [InlineData("가", "가")]
    [InlineData("e\u0301", "é")]
    public void Repeating_a_Unicode_initial_cycles_through_enabled_options(string key, string initial)
    {
        WheelPickerOption[] options = [new("a", initial + " A"), new("b", initial + " B", true), new("c", initial + " C")];
        var changes = new List<string>();
        var c = Render(value: "a", changes: changes, options: options);
        c.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = key });
        Assert.Equal(initial + " C", Selected(c));
        c.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = key });
        Assert.Equal(initial + " A", Selected(c));
        Assert.Equal(["c", "a"], changes);
    }

    [Fact]
    public void Horizontal_moves_with_ArrowRight_and_ArrowLeft_not_ArrowDown()
    {
        var c = Render(p => p.Add(x => x.Orientation, "horizontal"));
        var list = c.Find(".wheel-picker-list");
        Assert.Equal("horizontal", list.GetAttribute("aria-orientation"));
        list.KeyDown(new KeyboardEventArgs { Key = "ArrowRight" });
        Assert.Equal("March", Selected(c));
        c.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "ArrowLeft" });
        Assert.Equal("February", Selected(c));
        c.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "ArrowDown" });
        Assert.Equal("February", Selected(c));
    }

    [Fact]
    public void A_disabled_pickers_hidden_input_is_disabled_and_Form_reaches_it()
    {
        var c = Render(p => p.Add(x => x.Name, "month").Add(x => x.Disabled, true).Add(x => x.Form, "elsewhere"));
        var input = c.Find("input[type=hidden]");
        Assert.True(input.HasAttribute("disabled"));
        Assert.Equal("elsewhere", input.GetAttribute("form"));
        var enabled = Render(p => p.Add(x => x.Name, "month"));
        Assert.False(enabled.Find("input[type=hidden]").HasAttribute("disabled"));
    }

    [Fact]
    public void MoveKey_matches_the_shared_model()
    {
        Assert.Equal("ArrowDown", WheelPickerKeys.MoveKey("ArrowDown"));
        Assert.Null(WheelPickerKeys.MoveKey("ArrowRight"));
        Assert.Equal("ArrowDown", WheelPickerKeys.MoveKey("ArrowRight", "horizontal"));
        Assert.Equal("ArrowUp", WheelPickerKeys.MoveKey("ArrowRight", "horizontal", rtl: true));
        Assert.Equal("ArrowDown", WheelPickerKeys.MoveKey("ArrowLeft", "horizontal", rtl: true));
        Assert.Null(WheelPickerKeys.MoveKey("ArrowDown", "horizontal"));
        Assert.Equal("End", WheelPickerKeys.MoveKey("End", "horizontal"));
    }

    [Fact]
    public void Loads_its_module_and_attaches_it_to_the_list()
    {
        var module = JSInterop.SetupModule(WheelPicker.ModulePath);
        Render(p => p.Add(x => x.Orientation, "horizontal"));
        var attach = Assert.Single(module.Invocations, i => i.Identifier == "attach");
        Assert.Equal(3, attach.Arguments.Count);
    }

    [Fact]
    public void Right_to_left_the_module_swaps_a_horizontal_wheels_arrows()
    {
        var c = Render(p => p.Add(x => x.Orientation, "horizontal"));
        c.InvokeAsync(() => c.Instance.OnWheelDirection(true));
        c.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "ArrowLeft" });
        Assert.Equal("March", Selected(c));
        c.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "ArrowRight" });
        Assert.Equal("February", Selected(c));
    }

    [Fact]
    public async Task Scrolling_chooses_through_the_module_and_skips_a_disabled_option()
    {
        var changes = new List<string>();
        var c = Render(changes: changes);
        await c.InvokeAsync(() => c.Instance.OnWheelChoose(2));
        Assert.Equal("March", Selected(c));
        await c.InvokeAsync(() => c.Instance.OnWheelChoose(3));
        Assert.Equal("March", Selected(c));
        Assert.Equal(["3"], changes);
    }

    [Fact]
    public async Task A_form_reset_through_the_module_restores_the_first_value()
    {
        var changes = new List<string>();
        var c = Render(changes: changes);
        c.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "ArrowDown" });
        Assert.Equal("March", Selected(c));
        await c.InvokeAsync(() => c.Instance.OnWheelReset());
        Assert.Equal("February", Selected(c));
        Assert.Equal(["3", "2"], changes);
    }

    [Fact]
    public void PageDown_and_PageUp_move_by_the_page_size_over_enabled_options_and_stop_at_the_ends()
    {
        // Months: January, February, March, April (disabled), May.
        Assert.Equal(2, WheelPickerKeys.NextIndex(Months, 0, "PageDown", pageSize: 2));
        Assert.Equal(4, WheelPickerKeys.NextIndex(Months, 1, "PageDown", pageSize: 2));
        Assert.Equal(4, WheelPickerKeys.NextIndex(Months, 2, "PageDown", pageSize: 10));
        Assert.Equal(0, WheelPickerKeys.NextIndex(Months, 4, "PageUp", pageSize: 10));
        Assert.Equal(1, WheelPickerKeys.NextIndex(Months, 4, "PageUp", pageSize: 2));
    }

    [Fact]
    public void A_key_that_does_not_move_keeps_the_current_option()
    {
        Assert.Equal(2, WheelPickerKeys.NextIndex(Months, 2, "Enter"));
    }

    [Fact]
    public void Typeahead_with_no_match_moves_nowhere()
    {
        Assert.Equal(-1, WheelPickerKeys.TypeaheadIndex(Months, 0, "z"));
        // April starts with "a" but is disabled.
        Assert.Equal(-1, WheelPickerKeys.TypeaheadIndex(Months, 0, "apr"));
    }

    [Fact]
    public void MoveKeys_are_the_six_movement_keys()
    {
        Assert.Equal(["ArrowUp", "ArrowDown", "Home", "End", "PageUp", "PageDown"], WheelPickerKeys.MoveKeys);
    }

    [Fact]
    public void With_no_current_option_down_keys_go_to_the_first_and_up_keys_to_the_last()
    {
        Assert.Equal(0, WheelPickerKeys.NextIndex(Months, -1, "ArrowDown"));
        Assert.Equal(0, WheelPickerKeys.NextIndex(Months, -1, "PageDown"));
        Assert.Equal(4, WheelPickerKeys.NextIndex(Months, -1, "ArrowUp"));
        Assert.Equal(4, WheelPickerKeys.NextIndex(Months, -1, "PageUp"));
    }

    [Fact]
    public void At_the_ends_the_arrows_stop_or_with_loop_go_round()
    {
        Assert.Equal(4, WheelPickerKeys.NextIndex(Months, 4, "ArrowDown"));
        Assert.Equal(0, WheelPickerKeys.NextIndex(Months, 4, "ArrowDown", loop: true));
        Assert.Equal(0, WheelPickerKeys.NextIndex(Months, 0, "ArrowUp"));
        Assert.Equal(4, WheelPickerKeys.NextIndex(Months, 0, "ArrowUp", loop: true));
    }

    [Fact]
    public void A_typeahead_key_is_one_printable_character_with_no_modifier()
    {
        Assert.True(WheelPickerKeys.IsTypeaheadKey("m", false, false, false));
        Assert.False(WheelPickerKeys.IsTypeaheadKey("", false, false, false));
        Assert.False(WheelPickerKeys.IsTypeaheadKey("m", true, false, false));
        Assert.False(WheelPickerKeys.IsTypeaheadKey("m", false, true, false));
        Assert.False(WheelPickerKeys.IsTypeaheadKey("m", false, false, true));
        Assert.False(WheelPickerKeys.IsTypeaheadKey(" ", false, false, false));
        Assert.False(WheelPickerKeys.IsTypeaheadKey("Enter", false, false, false));
    }

    [Fact]
    public async Task OnWheelChoose_reset_disposal_and_no_match_typeahead_cover_guard_branches()
    {
        var changes = new List<string>();
        var c = Render(changes: changes);
        // Out-of-range indices
        await c.InvokeAsync(() => c.Instance.OnWheelChoose(-1));
        await c.InvokeAsync(() => c.Instance.OnWheelChoose(99));
        // Reset when already at initial value -> no-op
        await c.InvokeAsync(() => c.Instance.OnWheelReset());
        // Typeahead with no match -> Select(-1) no-op
        c.Find(".wheel-picker-list").KeyDown(new KeyboardEventArgs { Key = "z" });
        Assert.Empty(changes);

        // Disabled picker ignores OnWheelChoose
        var disabled = Render(p => p.Add(x => x.Disabled, true), changes: changes);
        await disabled.InvokeAsync(() => disabled.Instance.OnWheelChoose(0));
        Assert.Empty(changes);

        // Dispose before render covers _self?.Dispose() null branch
        await new WheelPicker().DisposeAsync();
    }

    [Theory]
    [InlineData(500, 499, "j")]
    [InlineData(500, 1200, "mj")]
    [InlineData(500, 1201, "j")]
    [InlineData(long.MinValue, long.MaxValue, "j")]
    [InlineData(long.MaxValue, long.MinValue, "j")]
    public void TypeaheadContinuesOnlyWithinTheForwardWindow(long start, long end, string expected)
    {
        Assert.Equal((expected, end), WheelPickerKeys.NextPrefix(("m", start), "j", end));
    }

    [Fact]
    public void WheelPickerKeys_NextPrefix_timeout_and_empty_TypeaheadIndex_are_handled()
    {
        var first = WheelPickerKeys.NextPrefix(("", 0), "a", 100);
        Assert.Equal(("a", 100), first);
        var grown = WheelPickerKeys.NextPrefix(first, "b", 500);
        Assert.Equal(("ab", 500), grown);
        var reset = WheelPickerKeys.NextPrefix(grown, "c", 1500);
        Assert.Equal(("c", 1500), reset);

        Assert.Equal(-1, WheelPickerKeys.TypeaheadIndex([], -1, "a"));
        Assert.Equal(-1, WheelPickerKeys.TypeaheadIndex(Months, -1, ""));
        // Control character is rejected by IsTypeaheadKey
        Assert.False(WheelPickerKeys.IsTypeaheadKey("\u0001", false, false, false));
    }
}
