using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.JSInterop;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// Components that load a script after they render: the page can lose them, or the circuit can drop, at any point on the
// way. Nothing they attached may outlive them, and a circuit that has gone is not an error.
public class ModuleLifetimeTests : TestContext
{
    /// <summary>A runtime that can hold one call, or fail one as a dropped circuit does, and records them all.</summary>
    private sealed class Runtime : IJSRuntime, IJSObjectReference
    {
        public readonly TaskCompletionSource Resume = new(TaskCreationOptions.RunContinuationsAsynchronously);
        public readonly List<string> Calls = [];
        public string? Hold;
        public string? Drop;
        public string? Fail;
        public bool NoModule;

        public async ValueTask<T> InvokeAsync<T>(string identifier, object?[]? args)
        {
            Calls.Add(identifier);
            if (identifier == Drop) throw new JSDisconnectedException("The circuit has gone.");
            if (identifier == Fail) throw new JSException("The script failed.");
            if (identifier == Hold) await Resume.Task;
            return typeof(T) == typeof(IJSObjectReference) && !NoModule ? (T)(object)this : default!;
        }

        public ValueTask<T> InvokeAsync<T>(string identifier, CancellationToken token, object?[]? args) =>
            InvokeAsync<T>(identifier, args);

        public ValueTask DisposeAsync()
        {
            Calls.Add("release");
            return ValueTask.CompletedTask;
        }
    }

    private static readonly DecisionSupportOverrideReason[] Reasons = [new("known", "Already known")];

    private Runtime Use(string? hold = null, string? drop = null, bool noModule = false, string? fail = null)
    {
        var runtime = new Runtime { Hold = hold, Drop = drop, NoModule = noModule, Fail = fail };
        Services.AddSingleton<IJSRuntime>(runtime);
        return runtime;
    }

    private IRenderedFragment Show(string name) => name switch
    {
        nameof(RangeFieldset) => RenderComponent<RangeFieldset>(p => p
            .Add(x => x.Legend, "Price").Add(x => x.MinimumLabel, "From").Add(x => x.MaximumLabel, "To")),
        nameof(Slider) => RenderComponent<Slider>(p => p.Add(x => x.Label, "Volume")),
        nameof(RangeInput) => RenderComponent<RangeInput>(p => p.Add(x => x.Label, "Volume")),
        nameof(AngleSliderRangeInput) => RenderComponent<AngleSliderRangeInput>(p => p.Add(x => x.Label, "Angle")),
        nameof(BodyMap) => RenderComponent<BodyMap>(p => p
            .Add(x => x.Label, "Where does it hurt?").Add(x => x.Regions, [new BodyMapRegion("head", "Head")])),
        nameof(DecisionSupportCard) => RenderComponent<DecisionSupportCard>(p => p
            .Add(x => x.Summary, "Interaction").Add(x => x.DismissLabel, "Dismiss").Add(x => x.OverrideReasons, Reasons)),
        nameof(NumericRatingScalePicker) => RenderComponent<NumericRatingScalePicker>(p => p.Add(x => x.Label, "Pain")),
        nameof(SortableList) => RenderComponent<SortableList>(p => p.Add(x => x.Label, "Order")),
        _ => throw new ArgumentOutOfRangeException(nameof(name)),
    };

    private static IAsyncDisposable Instance(IRenderedFragment cut) => cut switch
    {
        IRenderedComponent<RangeFieldset> c => c.Instance,
        IRenderedComponent<Slider> c => c.Instance,
        IRenderedComponent<RangeInput> c => c.Instance,
        IRenderedComponent<AngleSliderRangeInput> c => c.Instance,
        IRenderedComponent<BodyMap> c => c.Instance,
        IRenderedComponent<DecisionSupportCard> c => c.Instance,
        IRenderedComponent<NumericRatingScalePicker> c => c.Instance,
        IRenderedComponent<SortableList> c => c.Instance,
        _ => throw new ArgumentOutOfRangeException(nameof(cut)),
    };

    public static TheoryData<string, string> Resetting => new()
    {
        { nameof(RangeFieldset), "attachRangePairReset" },
        { nameof(Slider), "attachRangeReset" },
        { nameof(RangeInput), "attachRangeReset" },
        { nameof(AngleSliderRangeInput), "attachRangeReset" },
        { nameof(BodyMap), "attachRegionReset" },
        { nameof(DecisionSupportCard), "attachDecisionReset" },
        { nameof(NumericRatingScalePicker), "attachRatingReset" },
    };

    [Theory, MemberData(nameof(Resetting))]
    public async Task Removed_while_its_script_loads_attaches_nothing(string name, string attach)
    {
        var runtime = Use(hold: "import");
        var cut = Show(name);
        await cut.InvokeAsync(async () => await Instance(cut).DisposeAsync());
        runtime.Resume.SetResult();
        cut.WaitForAssertion(() => Assert.Equal(["import", "release"], runtime.Calls));
        Assert.DoesNotContain(attach, runtime.Calls);
    }

    [Theory, MemberData(nameof(Resetting))]
    public async Task Removed_while_attaching_detaches_when_the_handle_arrives(string name, string attach)
    {
        var runtime = Use(hold: attach);
        var cut = Show(name);
        await cut.InvokeAsync(async () => await Instance(cut).DisposeAsync());
        runtime.Resume.SetResult();
        // The module may be released before or after the handle.
        cut.WaitForAssertion(() => Assert.Equal(
            new[] { attach, "dispose", "import", "release", "release" }.Order(), runtime.Calls.Order()));
    }

    [Theory, MemberData(nameof(Resetting))]
    public async Task A_circuit_that_drops_during_disposal_is_not_an_error(string name, string attach)
    {
        var runtime = Use(drop: "dispose");
        var cut = Show(name);
        await cut.InvokeAsync(async () => await Instance(cut).DisposeAsync());
        Assert.Equal(["import", attach, "dispose", "release"], runtime.Calls);
    }

    [Theory, MemberData(nameof(Resetting))]
    public async Task Without_a_module_it_renders_and_goes_quietly(string name, string attach)
    {
        var runtime = Use(noModule: true);
        var cut = Show(name);
        await cut.InvokeAsync(async () => await Instance(cut).DisposeAsync());
        Assert.DoesNotContain(attach, runtime.Calls);
    }

    [Theory]
    [InlineData("import")]
    [InlineData("attach")]
    public async Task A_tag_field_removed_while_its_script_loads_is_detached(string hold)
    {
        var runtime = Use(hold: hold);
        var cut = RenderComponent<TagInputDiv>(p => p.Add(x => x.Label, "Tags"));
        await cut.InvokeAsync(async () => await cut.Instance.DisposeAsync());
        runtime.Resume.SetResult();
        cut.WaitForAssertion(() => Assert.Equal(["import", "attach", "dispose", "release", "release"], runtime.Calls));
    }

    [Theory]
    [InlineData("import")]
    [InlineData("attach")]
    public async Task A_search_field_removed_while_its_script_loads_is_detached(string hold)
    {
        var runtime = Use(hold: hold);
        var cut = RenderComponent<TextInputWithSearch>(p =>
            p.Add(x => x.InputLabel, "Terms").Add(x => x.SearchLabel, "Search"));
        await cut.InvokeAsync(async () => await cut.Instance.DisposeAsync());
        runtime.Resume.SetResult();
        cut.WaitForAssertion(() => Assert.Equal(["import", "attach", "dispose", "release", "release"], runtime.Calls));
    }

    [Theory]
    [InlineData("import")]
    [InlineData("attach")]
    public async Task An_autosuggest_removed_while_its_script_loads_is_detached(string hold)
    {
        var runtime = Use(hold: hold);
        var cut = RenderComponent<Autosuggest>(p => p.Add(x => x.Label, "Fruit").Add(x => x.Value, "a"));
        await cut.InvokeAsync(async () =>
        {
            await cut.Instance.DisposeAsync();
            await cut.Instance.DisposeAsync();
            await cut.Instance.OnFormReset("b");
        });
        runtime.Resume.SetResult();
        cut.WaitForAssertion(() => Assert.Equal(["import", "attach", "dispose", "release", "release"], runtime.Calls));
        Assert.Equal("a", cut.Instance.Value);
    }

    [Fact]
    public void A_circuit_that_drops_while_loading_search_is_not_an_error()
    {
        var runtime = Use(drop: "import");
        RenderComponent<TextInputWithSearch>(p =>
            p.Add(x => x.InputLabel, "Terms").Add(x => x.SearchLabel, "Search"));
        Assert.Equal(["import"], runtime.Calls);
    }

    [Fact]
    public void A_tag_field_given_Parse_while_its_script_loads_tells_the_script_once_it_has()
    {
        var runtime = Use(hold: "attach");
        var cut = RenderComponent<TagInputDiv>(p => p.Add(x => x.Label, "Tags"));
        cut.SetParametersAndRender(p => p.Add(x => x.Parse, text => text.Split(',')));
        Assert.Equal(["import", "attach"], runtime.Calls);
        runtime.Resume.SetResult();
        cut.WaitForAssertion(() => Assert.Equal(["import", "attach", "set"], runtime.Calls));
    }

    [Theory]
    [InlineData(nameof(DecisionSupportCard))]
    [InlineData(nameof(SortableList))]
    public void A_circuit_that_drops_while_loading_is_not_an_error(string name)
    {
        var runtime = Use(drop: "import");
        Show(name);
        Assert.Equal(["import"], runtime.Calls);
    }

    // tasks.md P99-T12: one rule for every script call, in ScriptCalls.
    [Theory]
    [InlineData("import", "import")]
    [InlineData("attach", "import,attach,release")]
    [InlineData("set", "import,attach,set,dispose,release,release")]
    public async Task A_circuit_that_drops_at_any_call_of_a_popup_is_not_an_error(string drop, string calls)
    {
        var runtime = Use(drop: drop);
        var cut = RenderComponent<Popover>(p => p.Add(x => x.Label, "Help"));
        cut.SetParametersAndRender(p => p.Add(x => x.Open, true));
        await cut.InvokeAsync(async () => await cut.Instance.DisposeAsync());
        Assert.Equal(calls.Split(','), runtime.Calls);
    }

    [Theory]
    [InlineData("import", "import")]
    [InlineData("attach", "import,attach,release")]
    [InlineData("set", "import,attach,set,dispose,release,release")]
    public async Task A_circuit_that_drops_at_any_call_of_an_attached_module_is_not_an_error(string drop, string calls)
    {
        var runtime = Use(drop: drop);
        var cut = RenderComponent<TagInputDiv>(p => p.Add(x => x.Label, "Tags"));
        cut.SetParametersAndRender(p => p.Add(x => x.Parse, text => text.Split(',')));
        await cut.InvokeAsync(async () => await cut.Instance.DisposeAsync());
        Assert.Equal(calls.Split(','), runtime.Calls);
    }

    [Theory]
    [InlineData("import", "import")]
    [InlineData("open", "import,open")]
    [InlineData("close", "import,open,close")]
    public void A_circuit_that_drops_as_a_dialog_opens_or_closes_is_not_an_error(string drop, string calls)
    {
        var runtime = Use(drop: drop);
        var cut = RenderComponent<Dialog>(p => p.Add(x => x.Label, "Edit").Add(x => x.Open, true));
        cut.SetParametersAndRender(p => p.Add(x => x.Open, false));
        Assert.Equal(calls.Split(','), runtime.Calls);
    }

    [Fact]
    public void An_error_in_the_script_itself_still_reaches_the_app()
    {
        Use(fail: "attach");
        Assert.Throws<JSException>(() => RenderComponent<Popover>(p => p.Add(x => x.Label, "Help")));
    }

    [Fact]
    public void A_circuit_that_drops_after_a_sorted_item_moves_is_not_an_error()
    {
        var runtime = Use(drop: "import");
        var moved = 0;
        var cut = RenderComponent<SortableListItem>(p => p
            .Add(x => x.MoveUpLabel, "Up").Add(x => x.MoveDownLabel, "Down").Add(x => x.OnMoveDown, () => moved++));
        cut.Find(".sortable-list-item-down").Click();
        Assert.Equal(1, moved);
        Assert.Equal(["import"], runtime.Calls);
    }

    [Fact]
    public async Task A_reset_that_arrives_after_removal_changes_nothing()
    {
        Use();
        var chosen = new List<string>();
        var map = RenderComponent<BodyMap>(p => p
            .Add(x => x.Label, "Where?").Add(x => x.Regions, [new BodyMapRegion("head", "Head")])
            .Add(x => x.SelectedChanged, ids => chosen.Add(string.Join(",", ids))));
        map.Find("input").Change(true);
        await map.InvokeAsync(async () => await map.Instance.DisposeAsync());
        await map.InvokeAsync(map.Instance.OnFormReset);
        Assert.Equal(["head"], chosen);

        var rated = new List<string>();
        var rating = RenderComponent<NumericRatingScalePicker>(p => p.Add(x => x.Label, "Pain").Add(x => x.ValueChanged, rated.Add));
        rating.FindAll("input")[3].Change("3");
        await rating.InvokeAsync(async () => await rating.Instance.DisposeAsync());
        await rating.InvokeAsync(rating.Instance.OnFormReset);
        Assert.Equal(["3"], rated);

        var card = RenderComponent<DecisionSupportCard>(p => p
            .Add(x => x.Summary, "Interaction").Add(x => x.DismissLabel, "Dismiss").Add(x => x.OverrideReasons, Reasons));
        card.Find("select").Change("known");
        await card.InvokeAsync(async () => await card.Instance.DisposeAsync());
        await card.InvokeAsync(card.Instance.OnFormReset);
        Assert.Equal("known", card.Find("select").GetAttribute("value"));
    }

    [Fact]
    public async Task A_reset_clears_a_missing_reason_error()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var card = RenderComponent<DecisionSupportCard>(p => p
            .Add(x => x.Summary, "Interaction").Add(x => x.DismissLabel, "Dismiss").Add(x => x.OverrideReasons, Reasons));
        card.Find("form").Submit();
        Assert.Equal("true", card.Find("select").GetAttribute("aria-invalid"));
        await card.InvokeAsync(card.Instance.OnFormReset);
        Assert.False(card.Find("select").HasAttribute("aria-invalid"));
    }

    [Theory]
    [InlineData(true)]
    [InlineData(false)]
    public void Reasons_that_go_away_are_not_asked_for(bool empty)
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        string? given = "unset";
        var card = RenderComponent<DecisionSupportCard>(p => p
            .Add(x => x.Summary, "Interaction").Add(x => x.DismissLabel, "Dismiss").Add(x => x.OverrideReasons, Reasons)
            .Add(x => x.OnDismiss, reason => given = reason));
        card.Find("select").Change("known");
        card.SetParametersAndRender(p => p.Add(x => x.OverrideReasons, empty ? [] : null));
        Assert.Empty(card.FindAll("select"));
        card.Find("form").Submit();
        Assert.Null(given);
    }

    [Fact]
    public async Task An_accordion_checkbox_never_shown_disposes_safely() =>
        await new AccordionCheckbox().DisposeAsync();

    [Fact]
    public async Task A_slider_button_disabled_while_the_direction_loads_does_not_move()
    {
        var runtime = Use(hold: "import");
        var cut = RenderComponent<SliderButton>(p => p.Add(x => x.Label, "Slide to confirm"));
        var pressed = cut.Find("button").KeyDownAsync(new KeyboardEventArgs { Key = "ArrowRight" });
        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, true));
        runtime.Resume.SetResult();
        await pressed.WaitAsync(TimeSpan.FromSeconds(3));
        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, false));
        Assert.Equal("0", cut.Find("button").GetAttribute("aria-valuenow"));
    }

    [Fact]
    public async Task A_dial_disabled_while_the_direction_loads_does_not_move()
    {
        var runtime = Use(hold: "import");
        var cut = RenderComponent<Dial>(p => p.Add(x => x.Label, "Volume").Add(x => x.Value, 20));
        var pressed = cut.Find(".dial").KeyDownAsync(new KeyboardEventArgs { Key = "ArrowRight" });
        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, true));
        runtime.Resume.SetResult();
        await pressed.WaitAsync(TimeSpan.FromSeconds(3));
        Assert.Equal("20", cut.Find(".dial").GetAttribute("aria-valuenow"));
    }

    [Theory]
    [InlineData("true", false)]
    [InlineData("false", true)]
    [InlineData(null, true)]
    public void An_aria_disabled_button_does_not_act(string? value, bool acts)
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var attributes = new Dictionary<string, object> { ["aria-disabled"] = value! };
        var confirmed = 0;
        var slider = RenderComponent<SliderButton>(p => p
            .Add(x => x.Label, "Slide").Add(x => x.OnConfirm, () => confirmed++).Add(x => x.AdditionalAttributes, attributes));
        slider.Find("button").KeyDown("End");
        Assert.Equal(acts ? 1 : 0, confirmed);

        var copied = 0;
        var copy = RenderComponent<ClipboardCopyButton>(p => p
            .Add(x => x.Label, "Copy").Add(x => x.Text, "A").Add(x => x.OnSuccess, () => copied++).Add(x => x.AdditionalAttributes, attributes));
        copy.Find("button").Click();
        Assert.Equal(acts ? 1 : 0, copied);
    }

    private IRenderedComponent<ClipboardCopyButton> CopyButton(List<string> said, Func<ElementReference?>? fallback = null, int duration = 60_000) =>
        RenderComponent<ClipboardCopyButton>(p => p
            .Add(x => x.Label, "Copy").Add(x => x.Text, "A").Add(x => x.Duration, duration).Add(x => x.Fallback, fallback)
            .Add(x => x.OnSuccess, () => said.Add("copied")).Add(x => x.OnError, (string _) => said.Add("failed")));

    private const string Write = "navigator.clipboard.writeText";

    [Fact]
    public async Task A_copy_a_newer_one_replaced_says_nothing()
    {
        var runtime = Use(hold: Write);
        var said = new List<string>();
        var cut = CopyButton(said);
        var first = cut.Find("button").ClickAsync(new MouseEventArgs());
        var second = cut.Find("button").ClickAsync(new MouseEventArgs());
        runtime.Resume.SetResult();
        await Task.WhenAll(first, second).WaitAsync(TimeSpan.FromSeconds(3));
        Assert.Equal([Write, Write], runtime.Calls);
        Assert.Equal(["copied"], said);
    }

    [Fact]
    public async Task Removed_while_the_fallback_loads_it_selects_nothing_and_says_nothing()
    {
        var runtime = Use(hold: "import", drop: Write);
        var said = new List<string>();
        var asked = false;
        var cut = CopyButton(said, () => { asked = true; return null; });
        var click = cut.Find("button").ClickAsync(new MouseEventArgs());
        await cut.InvokeAsync(cut.Instance.Dispose);
        runtime.Resume.SetResult();
        await click.WaitAsync(TimeSpan.FromSeconds(3));
        Assert.Equal([Write, "import", "release"], runtime.Calls);
        Assert.False(asked);
        Assert.Empty(said);
    }

    [Fact]
    public async Task A_press_after_removal_copies_nothing()
    {
        var runtime = Use();
        var cut = CopyButton([]);
        await cut.InvokeAsync(cut.Instance.Dispose);
        cut.Find("button").Click();
        Assert.Empty(runtime.Calls);
    }

    [Fact]
    public async Task A_new_copy_as_the_old_one_expires_stays_marked()
    {
        Use();
        var cut = CopyButton([], duration: 20);
        await cut.InvokeAsync(async () =>
        {
            await cut.Find("button").ClickAsync(new MouseEventArgs());
            // The first copy's time runs out while the page is busy, and the next press is handled first.
            Thread.Sleep(200);
            cut.SetParametersAndRender(p => p.Add(x => x.Duration, 60_000));
            await cut.Find("button").ClickAsync(new MouseEventArgs());
        });
        await Task.Delay(50);
        await cut.InvokeAsync(() => { });
        Assert.Equal("true", cut.Find("button").GetAttribute("data-copied"));
    }

    [Theory]
    [InlineData("aria-label", null)]
    [InlineData("aria-label", 7)]
    [InlineData("aria-label", " ")]
    [InlineData("aria-labelledby", null)]
    [InlineData("aria-labelledby", 7)]
    [InlineData("aria-labelledby", " ")]
    public void A_badge_ignores_a_name_that_is_no_words(string attribute, object? value)
    {
        var cut = RenderComponent<Badge>(p => p
            .Add(x => x.Label, "New").Add(x => x.AdditionalAttributes, new Dictionary<string, object> { [attribute] = value! }));
        var badge = cut.Find(".badge");
        Assert.Equal("New", badge.GetAttribute("aria-label"));
        Assert.False(badge.HasAttribute("aria-labelledby"));
    }

    [Fact]
    public void A_conflicting_list_with_no_status_words_shows_the_conflict_words()
    {
        var cut = RenderComponent<RecordList>(p => p
            .Add(x => x.Status, "none-known").Add(x => x.StatusLabel, null!).Add(x => x.ConflictLabel, "Check the source.").Add(x => x.EntryCount, 1));
        Assert.Contains("Check the source.", cut.Markup);
    }
}
