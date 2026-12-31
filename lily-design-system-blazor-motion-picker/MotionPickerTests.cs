// MotionPicker tests — one [Fact] per spec/index.md §7 acceptance criterion.

using System;
using System.Collections.Generic;
using System.Linq;
using System.Threading.Tasks;
using Bunit;
using Bunit.JSInterop;
using LilyDesignSystem.Blazor.Helpers;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyDesignSystem.Blazor.Helpers.Tests;

public class MotionPickerTests : BunitContext
{
    private static readonly string[] Motions = { "no-preference", "reduce" };

    private readonly BunitJSModuleInterop Module;

    public MotionPickerTests()
    {
        // bUnit JSInterop defaults to Strict; relax so the module calls and the
        // FocusAsync interop do not throw during render. Tests inspect
        // invocations.
        JSInterop.Mode = JSRuntimeMode.Loose;
        Module = JSInterop.SetupModule(MotionPicker.ModulePath);
        Module.Mode = JSRuntimeMode.Loose;
        // Default: OS reports no reduced-motion preference. Individual
        // tests override this to exercise the OS-preference branch.
        Module.Setup<bool>("prefersReducedMotion", _ => true).SetResult(false);
    }

    // The stored choice is read after the first render. A choice made while that read is under way stands: the starting
    // value must not be applied, or kept, over it (tasks.md P108-T1).
    [Fact]
    public async Task A_Choice_Made_While_The_Stored_One_Is_Read_Stands()
    {
        DefaultWaitTimeout = System.TimeSpan.FromSeconds(60); // bUnit fails a pending read after 1s, under a cold first test
        var read = Module.Setup<string?>("readStorage", _ => true);
        var cut = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, Motions)
            .Add(x => x.StorageKey, "kept"));

        cut.Find(".motion-picker-button").Click();
        cut.FindAll(".motion-picker-option")[1].Click();
        var chosen = Assert.Single(Module.Invocations["applyMotion"]);
        var value = cut.Instance.Value;

        await cut.InvokeAsync(() => read.SetResult(null));
        // Start-up resumes on the renderer's queue; nothing it does next is observable when it rightly does nothing.
        await Task.Delay(250);
        await cut.InvokeAsync(() => { });

        Assert.Same(chosen.Arguments, Assert.Single(Module.Invocations["applyMotion"]).Arguments);
        Assert.Equal(value, chosen.Arguments[0]?.ToString());
        Assert.NotNull(chosen.Arguments[1]);
        Assert.Equal(value, cut.Instance.Value);
    }

    private IRenderedComponent<MotionPicker> RenderDefault()
        => Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, Motions));

    private static void Key(IRenderedComponent<MotionPicker> cut, string selector, string key)
        => cut.Find(selector).KeyDown(new KeyboardEventArgs { Key = key });

    /// <summary>Reconfigure the mocked (prefers-reduced-motion: reduce) answer.</summary>
    private void MockReducedMotion(bool matches)
        => Module.Setup<bool>("prefersReducedMotion", _ => true).SetResult(matches);

    // =================================================================
    // Markup contract — §7.1–§7.8
    // =================================================================

    // -----------------------------------------------------------------
    // §7.1 — The root is a <div> carrying the class hook; inside it a
    //        <button> controls a <ul role="listbox">.
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_1_Renders_Button_Controlling_A_Listbox()
    {
        var cut = RenderDefault();

        var root = cut.Find("div.motion-picker");
        Assert.NotNull(root);
        Assert.Empty(cut.FindAll("select"));

        var button = cut.Find("button.motion-picker-button");
        Assert.Equal("button", button.GetAttribute("type"));
        Assert.Equal("listbox", button.GetAttribute("aria-haspopup"));
        Assert.Equal("false", button.GetAttribute("aria-expanded"));

        var listId = button.GetAttribute("aria-controls");
        Assert.False(string.IsNullOrEmpty(listId));

        var list = cut.Find("ul.motion-picker-list");
        Assert.Equal(listId, list.GetAttribute("id"));
        Assert.Equal("listbox", list.GetAttribute("role"));
        Assert.Equal("-1", list.GetAttribute("tabindex"));
    }

    // -----------------------------------------------------------------
    // §7.2 — The button renders the default SVG icon, hidden from
    //        assistive technology.
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_2_Button_Renders_Icon_Hidden_From_Assistive_Tech()
    {
        var cut = RenderDefault();

        var icon = cut.Find("svg.motion-picker-icon");
        Assert.Equal("true", icon.GetAttribute("aria-hidden"));
        Assert.NotNull(icon.QuerySelector("path"));
    }

    // -----------------------------------------------------------------
    // §7.3 — aria-label names both the button and the listbox.
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_3_AriaLabel_Names_Button_And_Listbox()
    {
        var cut = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Choose motion")
            .Add(x => x.Motions, Motions));

        Assert.Equal("Choose motion", cut.Find("button").GetAttribute("aria-label"));
        Assert.Equal("Choose motion", cut.Find("ul").GetAttribute("aria-label"));
    }

    // -----------------------------------------------------------------
    // §7.4 — One option per motion; the hidden input carries the
    //        supplied Name and the resolved Value.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_4_One_Option_Per_Motion_Hidden_Input_Carries_Name_And_Value()
    {
        var cut = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, Motions)
            .Add(x => x.Name, "reduced-motion"));
        await Task.Yield();

        var options = cut.FindAll("li.motion-picker-option");
        Assert.Equal(Motions.Length, options.Count);
        foreach (var option in options)
        {
            Assert.Equal("option", option.GetAttribute("role"));
        }

        var hidden = cut.Find("input[type='hidden']");
        Assert.Equal("reduced-motion", hidden.GetAttribute("name"));
        Assert.Equal("no-preference", hidden.GetAttribute("value"));
    }

    // -----------------------------------------------------------------
    // §7.4b — The default Name is "motion".
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_4_Default_Name_Is_Motion()
    {
        var cut = RenderDefault();

        Assert.Equal("motion", cut.Find("input[type='hidden']").GetAttribute("name"));
    }

    // -----------------------------------------------------------------
    // §7.5 — The listbox is hidden until the button is activated;
    //        aria-expanded tracks the open state.
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_5_Listbox_Hidden_Until_Activated()
    {
        var cut = RenderDefault();

        Assert.True(cut.Find("ul").HasAttribute("hidden"));

        cut.Find("button").Click();

        Assert.False(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("true", cut.Find("button").GetAttribute("aria-expanded"));

        // Clicking again closes.
        cut.Find("button").Click();
        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("false", cut.Find("button").GetAttribute("aria-expanded"));
    }

    // -----------------------------------------------------------------
    // §7.6 — The active motion is the single aria-selected option, and
    //        the open listbox points aria-activedescendant at the
    //        active one.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_6_Active_Motion_Is_The_AriaSelected_Option()
    {
        var cut = RenderDefault();
        await Task.Yield();

        // Closed: no aria-activedescendant.
        Assert.Null(cut.Find("ul").GetAttribute("aria-activedescendant"));

        cut.Find("button").Click();

        var selected = cut.FindAll("li[aria-selected='true']");
        Assert.Single(selected);
        Assert.Equal("No Preference", selected[0].TextContent.Trim());

        // Opening puts the active descendant on the selected option, which
        // also carries the data-active styling hook.
        var list = cut.Find("ul");
        Assert.Equal(cut.FindAll("li")[0].GetAttribute("id"),
            list.GetAttribute("aria-activedescendant"));
        Assert.True(cut.FindAll("li")[0].HasAttribute("data-active"));
    }

    // -----------------------------------------------------------------
    // §7.7 — Default labels title-case the slug; MotionLabels overrides
    //        the default rendering.
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_7_Default_Labels_TitleCase_And_Overrideable()
    {
        var cut = RenderDefault();

        var labels = cut.FindAll("li.motion-picker-option")
            .Select(li => li.TextContent.Trim()).ToList();
        Assert.Equal(new[] { "No Preference", "Reduce" }, labels);

        var cut2 = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, new[] { "no-preference", "reduce" })
            .Add(x => x.MotionLabels,
                (IReadOnlyDictionary<string, string>)new Dictionary<string, string>
                {
                    ["no-preference"] = "Full motion",
                    ["reduce"] = "Reduced motion",
                }));

        var labels2 = cut2.FindAll("li.motion-picker-option")
            .Select(li => li.TextContent.Trim()).ToList();
        Assert.Equal(new[] { "Full motion", "Reduced motion" }, labels2);
    }

    // -----------------------------------------------------------------
    // §7.8 — Option and list ids are stable within an instance and
    //        unique across instances (monotonic counter, not
    //        randomness).
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_8_Option_Ids_Are_Stable_And_Unique_Per_Instance()
    {
        var a = RenderDefault();
        var b = RenderDefault();

        var aList = a.Find("ul").GetAttribute("id")!;
        var bList = b.Find("ul").GetAttribute("id")!;
        Assert.NotEqual(aList, bList);
        Assert.StartsWith("motion-picker-", aList);

        // Stable across re-render.
        a.Find("button").Click();
        Assert.Equal(aList, a.Find("ul").GetAttribute("id"));

        // Unique per option within an instance.
        var ids = new HashSet<string>();
        foreach (var option in a.FindAll("li"))
        {
            Assert.True(ids.Add(option.GetAttribute("id")!));
            Assert.StartsWith(aList.Replace("-list", "-option-"), option.GetAttribute("id")!);
        }
    }

    // =================================================================
    // Keyboard contract (WAI-ARIA APG listbox) — §7.9–§7.17
    // =================================================================

    // -----------------------------------------------------------------
    // §7.9 — ArrowDown, Enter and Space on the button all open the
    //        listbox with the selected option active.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_9_ArrowDown_Enter_And_Space_Open_The_Listbox()
    {
        foreach (var key in new[] { "ArrowDown", "Enter", " " })
        {
            var cut = RenderDefault();
            await Task.Yield();

            Key(cut, "button", key);

            Assert.False(cut.Find("ul").HasAttribute("hidden"));
            Assert.Equal("true", cut.Find("button").GetAttribute("aria-expanded"));
            // Opens on the currently-selected option ("no-preference", index 0).
            Assert.Equal(cut.FindAll("li")[0].GetAttribute("id"),
                cut.Find("ul").GetAttribute("aria-activedescendant"));
        }
    }

    // -----------------------------------------------------------------
    // §7.10 — ArrowUp on the button opens with the LAST option active.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_10_ArrowUp_Opens_With_Last_Option_Active()
    {
        var cut = RenderDefault();
        await Task.Yield();

        Key(cut, "button", "ArrowUp");

        Assert.False(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal(cut.FindAll("li")[Motions.Length - 1].GetAttribute("id"),
            cut.Find("ul").GetAttribute("aria-activedescendant"));
    }

    // -----------------------------------------------------------------
    // §7.11 — ArrowDown / ArrowUp move the active option and clamp at
    //         both ends (the APG listbox pattern does not wrap).
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_11_Arrows_Move_The_Active_Option_And_Clamp()
    {
        var cut = RenderDefault();
        await Task.Yield();
        Key(cut, "button", "ArrowDown");

        string Active() => cut.Find("ul").GetAttribute("aria-activedescendant")!;
        string OptionId(int i) => cut.FindAll("li")[i].GetAttribute("id")!;

        // Opened on the selected option ("no-preference", index 0).
        Assert.Equal(OptionId(0), Active());

        Key(cut, "ul", "ArrowDown");
        Assert.Equal(OptionId(1), Active());

        // Clamp at the bottom.
        for (var i = 0; i < Motions.Length + 2; i++) Key(cut, "ul", "ArrowDown");
        Assert.Equal(OptionId(Motions.Length - 1), Active());

        // Clamp at the top.
        for (var i = 0; i < Motions.Length + 2; i++) Key(cut, "ul", "ArrowUp");
        Assert.Equal(OptionId(0), Active());
    }

    // -----------------------------------------------------------------
    // §7.12 — Home and End jump to the first and last option.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_12_Home_And_End_Jump_To_First_And_Last()
    {
        var cut = RenderDefault();
        await Task.Yield();
        Key(cut, "button", "ArrowDown");

        Key(cut, "ul", "End");
        Assert.Equal(cut.FindAll("li")[Motions.Length - 1].GetAttribute("id"),
            cut.Find("ul").GetAttribute("aria-activedescendant"));

        Key(cut, "ul", "Home");
        Assert.Equal(cut.FindAll("li")[0].GetAttribute("id"),
            cut.Find("ul").GetAttribute("aria-activedescendant"));
    }

    // -----------------------------------------------------------------
    // §7.13 — Enter selects the active option, applies it, and closes
    //         the listbox.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_13_Enter_Selects_The_Active_Option_Applies_And_Closes()
    {
        var changed = "";
        var cut = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, Motions)
            .Add(x => x.OnChange, EventCallback.Factory.Create<string>(this, v => changed = v)));
        await Task.Yield();

        Key(cut, "button", "ArrowDown");
        Key(cut, "ul", "ArrowDown");
        Key(cut, "ul", "Enter");

        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("false", cut.Find("button").GetAttribute("aria-expanded"));
        Assert.Equal("reduce", changed);
        Assert.True(SawApplied("reduce"), "Expected the chosen motion to be applied");
        Assert.Equal("reduce", cut.Find("input[type='hidden']").GetAttribute("value"));
    }

    // -----------------------------------------------------------------
    // §7.13 — Space behaves the same as Enter inside the listbox.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_13_Space_Selects_The_Active_Option()
    {
        var cut = RenderDefault();
        await Task.Yield();

        Key(cut, "button", "ArrowDown");
        Key(cut, "ul", "End");
        Key(cut, "ul", " ");

        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("reduce", cut.Find("input[type='hidden']").GetAttribute("value"));
    }

    // -----------------------------------------------------------------
    // §7.14 — Escape closes the listbox WITHOUT changing the value.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_14_Escape_Closes_Without_Changing_The_Value()
    {
        var changed = "";
        var cut = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, Motions)
            .Add(x => x.OnChange, EventCallback.Factory.Create<string>(this, v => changed = v)));
        await Task.Yield();
        changed = "";

        Key(cut, "button", "ArrowDown");
        Key(cut, "ul", "ArrowDown");
        Key(cut, "ul", "Escape");

        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("", changed);
        Assert.Equal("no-preference", cut.Find("input[type='hidden']").GetAttribute("value"));
        Assert.False(SawApplied("reduce"), "Escape must not apply the active option");
    }

    // -----------------------------------------------------------------
    // §7.15 — Printable characters run a typeahead over the labels.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_15_Typeahead_Moves_The_Active_Option_By_Label_Prefix()
    {
        var cut = RenderDefault();
        await Task.Yield();
        Key(cut, "button", "ArrowDown");

        Key(cut, "ul", "r");
        Assert.Equal(cut.FindAll("li")[1].GetAttribute("id"),
            cut.Find("ul").GetAttribute("aria-activedescendant"));
    }

    // -----------------------------------------------------------------
    // §7.16 — Clicking an option selects it, applies it, and closes.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_16_Clicking_An_Option_Selects_And_Closes()
    {
        var valueChanged = "";
        var cut = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, Motions)
            .Add(x => x.ValueChanged,
                EventCallback.Factory.Create<string>(this, v => valueChanged = v)));
        await Task.Yield();

        cut.Find("button").Click();
        cut.FindAll("li")[1].Click();

        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        // A pointer selection closes, exactly as Enter does. The
        // asymmetry would be invisible to a consumer reading the DOM: a
        // stale aria-expanded over a hidden list makes every later click
        // miss the options.
        Assert.Equal("false", cut.Find("button").GetAttribute("aria-expanded"));
        Assert.Equal("reduce", valueChanged);
        Assert.True(SawApplied("reduce"), "Expected the clicked motion to be applied");
        Assert.Equal("Reduce", cut.Find("li[aria-selected='true']").TextContent.Trim());
    }

    // -----------------------------------------------------------------
    // §7.17 — Focus leaving the root closes the listbox without
    //         changing the value and without pulling focus back.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_17_Focus_Leaving_The_Root_Closes_The_Listbox()
    {
        var cut = RenderDefault();
        await Task.Yield();

        cut.Find("button").Click();
        Assert.False(cut.Find("ul").HasAttribute("hidden"));

        // A browser emits one focusout for the component's own button →
        // listbox move; that one is swallowed. The next one is a real
        // departure and closes the control.
        cut.Find("div.motion-picker").FocusOut();
        cut.Find("div.motion-picker").FocusOut();

        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("no-preference", cut.Find("input[type='hidden']").GetAttribute("value"));
    }

    // =================================================================
    // Application and lifecycle — §7.18–§7.22
    // =================================================================

    // -----------------------------------------------------------------
    // §7.18 — Resolved initial value defers to the OS's
    //         (prefers-reduced-motion: reduce) preference — "reduce"
    //         when it matches, else "no-preference" — falling back to
    //         Motions[0] when neither slug is offered.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_18_Initial_Value_Defers_To_OS_Preference()
    {
        MockReducedMotion(false);
        var observed = "";
        Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, Motions)
            .Add(x => x.ValueChanged, EventCallback.Factory.Create<string>(this, v => observed = v)));
        await Task.Yield();
        Assert.Equal("no-preference", observed);

        MockReducedMotion(true);
        var observed2 = "";
        Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, Motions)
            .Add(x => x.ValueChanged, EventCallback.Factory.Create<string>(this, v => observed2 = v)));
        await Task.Yield();
        Assert.Equal("reduce", observed2);

        MockReducedMotion(true);
        var observed3 = "";
        Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, new[] { "standard", "minimal" })
            .Add(x => x.ValueChanged, EventCallback.Factory.Create<string>(this, v => observed3 = v)));
        await Task.Yield();
        Assert.Equal("standard", observed3);
    }

    // -----------------------------------------------------------------
    // §7.19 — The module call sets data-motion on the document
    //         root after first render.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_19_Applies_DataMotion_On_First_Render()
    {
        RenderDefault();
        await Task.Yield();

        Assert.True(SawApplied("no-preference"),
            "Expected an module call setting data-motion=no-preference");
    }

    // -----------------------------------------------------------------
    // §7.20 — When StorageKey is set, a choice is stored under it.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_20_StorageKey_Reaches_The_Script_When_A_Choice_Is_Made()
    {
        var cut = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, Motions)
            .Add(x => x.StorageKey, "lily-motion"));
        await Task.Yield();
        await cut.InvokeAsync(() => cut.Instance.SetMotionAsync("reduce"));

        Assert.Equal(new object?[] { "reduce", "lily-motion" }, Module.Invocations.Last(i => i.Identifier == "applyMotion").Arguments);
    }

    // -----------------------------------------------------------------
    // §7.21 — A supplied non-empty Value wins over storage, OS
    //         preference, and defaults.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_21_Explicit_Value_Wins()
    {
        MockReducedMotion(true);
        Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, Motions)
            .Add(x => x.Value, "no-preference")
            .Add(x => x.DefaultValue, "reduce")
            .Add(x => x.StorageKey, "lily-motion"));
        await Task.Yield();

        Assert.True(SawApplied("no-preference"), "Expected Value='no-preference' to be applied");
        Assert.False(SawApplied("reduce"));
    }

    // -----------------------------------------------------------------
    // §7.22 — MotionName is the ONE public title-casing rule; the
    //         instance label resolution delegates to it, and
    //         MotionLabels still overrides it.
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_22_MotionName_Is_The_Shared_Public_Label_Rule()
    {
        Assert.Equal("No Preference", MotionPicker.MotionName("no-preference"));
        Assert.Equal("Reduce", MotionPicker.MotionName("reduce"));
        Assert.Equal("Extra Reduced Motion", MotionPicker.MotionName("extra-reduced-motion"));
        Assert.Equal("", MotionPicker.MotionName(""));

        // The rendered option labels come from the very same function, so
        // consumers can reproduce them without duplicating the rule.
        var cut = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, new[] { "reduce", "no-preference" }));

        var labels = cut.FindAll("li.motion-picker-option")
            .Select(li => li.TextContent.Trim()).ToList();
        Assert.Equal(
            new[] { MotionPicker.MotionName("reduce"), MotionPicker.MotionName("no-preference") },
            labels);
    }

    // =================================================================
    // Spread and custom rendering — §7.23–§7.24
    // =================================================================

    // -----------------------------------------------------------------
    // §7.23 — Extra attributes spread onto the root <div>.
    // -----------------------------------------------------------------
    [Fact]
    public void Section_7_23_AdditionalAttributes_Spread_Onto_The_Root()
    {
        var cut = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, Motions)
            .AddUnmatched("data-testid", "mp"));

        Assert.Equal("mp", cut.Find("div.motion-picker").GetAttribute("data-testid"));
    }

    // -----------------------------------------------------------------
    // §7.24 — ChildContent replaces the glyph inside the button and
    //         receives Value / Open / LabelFor.
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_24_ChildContent_Replaces_The_Glyph_And_Receives_Context()
    {
        RenderFragment<MotionPickerContext> custom = ctx => builder =>
        {
            builder.OpenElement(0, "span");
            builder.AddAttribute(1, "data-testid", "custom");
            builder.AddAttribute(2, "data-open", ctx.Open.ToString());
            builder.AddAttribute(3, "data-label", ctx.LabelFor(ctx.Value));
            builder.AddContent(4, ctx.Value);
            builder.CloseElement();
        };

        var cut = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, Motions)
            .Add(x => x.ChildContent, custom));
        await Task.Yield();

        // The default icon is replaced, not supplemented.
        Assert.Empty(cut.FindAll(".motion-picker-icon"));

        var custom_ = cut.Find("[data-testid='custom']");
        Assert.Contains("motion-picker-button",
            custom_.ParentElement?.GetAttribute("class") ?? "");
        Assert.Equal("False", custom_.GetAttribute("data-open"));
        Assert.Equal("No Preference", custom_.GetAttribute("data-label"));
        Assert.Equal("no-preference", custom_.TextContent.Trim());

        cut.Find("button").Click();
        Assert.Equal("True", cut.Find("[data-testid='custom']").GetAttribute("data-open"));
    }

    // =================================================================
    // Accessibility hardening — §7.25–§7.28, mirroring the canonical
    // Svelte clauses §7.14–§7.17.
    // =================================================================

    /// <summary>The interop identifier ElementReference.FocusAsync() uses.</summary>
    private const string FocusIdentifier = "Blazor._internal.domWrapper.focus";

    /// <summary>The ElementReference ids the component asked the browser to
    /// focus, oldest first.</summary>
    private IReadOnlyList<string> FocusedRefIds()
        => JSInterop.Invocations
            .Where(i => i.Identifier == FocusIdentifier)
            .Select(i => ((ElementReference)i.Arguments[0]!).Id)
            .ToList();

    // -----------------------------------------------------------------
    // §7.25 — Tab from the open list closes it and leaves focus where
    //         the browser's default Tab put it (canonical §7.14).
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_25_Tab_Closes_And_Does_Not_Fight_The_Default_Tab()
    {
        var cut = RenderDefault();
        await Task.Yield();

        cut.Find("button").Click();
        // Opening moved focus to the listbox.
        Assert.Equal(cut.Instance.ListReferenceId, FocusedRefIds()[^1]);
        var beforeTab = FocusedRefIds().Count;

        Key(cut, "ul", "Tab");

        Assert.True(cut.Find("ul").HasAttribute("hidden"));
        Assert.Equal("false", cut.Find("button").GetAttribute("aria-expanded"));
        // No focus interop was issued on Tab: focus stays where the
        // browser's uncancelled default Tab moved it.
        Assert.Equal(beforeTab, FocusedRefIds().Count);
        Assert.DoesNotContain(cut.Instance.ButtonReferenceId, FocusedRefIds());
    }

    // -----------------------------------------------------------------
    // §7.26 — A repeated typeahead character cycles through its matches
    //         (canonical §7.15).
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_26_A_Repeated_Typeahead_Character_Cycles_Through_Its_Matches()
    {
        var cut = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, new[] { "r1", "r2", "r3", "m" })
            .Add(x => x.MotionLabels,
                (IReadOnlyDictionary<string, string>)new Dictionary<string, string>
                {
                    ["r1"] = "Reduce a lot",
                    ["r2"] = "Reduce more",
                    ["r3"] = "Reduce most",
                    ["m"] = "Minimal",
                })
            .Add(x => x.DefaultValue, "m"));
        await Task.Yield();
        cut.Find("button").Click();

        string Active() => cut.Find("[data-active]").TextContent.Trim();

        Key(cut, "ul", "r");
        Assert.Equal("Reduce a lot", Active());
        Key(cut, "ul", "r");
        Assert.Equal("Reduce more", Active());
        Key(cut, "ul", "r");
        Assert.Equal("Reduce most", Active());

        // And a buffer of DIFFERING characters refines from the active
        // option instead of cycling (canonical §7.15's second half).
        var cut2 = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, new[] { "r1", "r2", "r3", "m" })
            .Add(x => x.MotionLabels,
                (IReadOnlyDictionary<string, string>)new Dictionary<string, string>
                {
                    ["r1"] = "Reduce a lot",
                    ["r2"] = "Reduce more",
                    ["r3"] = "Reduce most",
                    ["m"] = "Minimal",
                })
            .Add(x => x.DefaultValue, "m"));
        await Task.Yield();
        cut2.Find("button").Click();
        Key(cut2, "ul", "r");
        Key(cut2, "ul", "e");
        Assert.Equal("Reduce a lot", cut2.Find("[data-active]").TextContent.Trim());
    }

    // -----------------------------------------------------------------
    // §7.27 — PageUp / PageDown move the cursor by ten, clamped
    //         (canonical §7.16).
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_27_PageUp_And_PageDown_Move_The_Cursor_By_Ten_Clamped()
    {
        var many = Enumerable.Range(0, 25).Select(i => $"s{i:D2}").ToArray();
        var cut = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, many));
        await Task.Yield();
        cut.Find("button").Click();

        string Active() => cut.Find("[data-active]").TextContent.Trim();

        Key(cut, "ul", "PageDown");
        Assert.Equal("S10", Active());
        Key(cut, "ul", "PageDown");
        Assert.Equal("S20", Active());
        Key(cut, "ul", "PageDown");
        Assert.Equal("S24", Active());
        Key(cut, "ul", "PageUp");
        Assert.Equal("S14", Active());
    }

    // -----------------------------------------------------------------
    // §7.28 — An empty list opens without aria-activedescendant
    //         (canonical §7.17).
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_28_An_Empty_List_Opens_Without_AriaActivedescendant()
    {
        var cut = Render<MotionPicker>(p => p
            .Add(x => x.Label, "Motion")
            .Add(x => x.Motions, System.Array.Empty<string>()));
        await Task.Yield();

        cut.Find("button").Click();

        Assert.False(cut.Find("ul").HasAttribute("hidden"));
        Assert.Null(cut.Find("ul").GetAttribute("aria-activedescendant"));
    }

    // -----------------------------------------------------------------
    // §7.29 — PrefersReducedMotionAsync reads the OS media query and
    //         is prerender-safe (false on interop failure).
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_29_PrefersReducedMotionAsync_Reads_The_OS_Preference()
    {
        var cut = RenderDefault();
        await Task.Yield();

        MockReducedMotion(true);
        Assert.True(await cut.Instance.PrefersReducedMotionAsync());

        MockReducedMotion(false);
        Assert.False(await cut.Instance.PrefersReducedMotionAsync());
    }

    /// <summary>True when some module call applied the given slug.</summary>
    private bool SawApplied(string slug)
        => Module.Invocations.Any(i => i.Identifier == "applyMotion" && (string?)i.Arguments[0] == slug);

    // -----------------------------------------------------------------
    // §7.30 — Every FocusAsync interop call the component makes on its
    //         own passes preventScroll: true, so a listbox rendered
    //         partly off-screen by unstyled/un-overridden positioning
    //         CSS never forces the browser to scroll the whole page
    //         into view (mirrors the canonical Svelte §7.19).
    // -----------------------------------------------------------------
    [Fact]
    public async Task Section_7_30_Focus_Never_Scrolls_The_Page()
    {
        var cut = RenderDefault();
        await Task.Yield();

        cut.Find("button").Click();
        Key(cut, "ul", "Escape");
        cut.Find("button").Click();
        Key(cut, "ul", "Tab");

        var focusCalls = JSInterop.Invocations.Where(i => i.Identifier == FocusIdentifier);
        Assert.NotEmpty(focusCalls);
        Assert.All(focusCalls, i => Assert.True((bool)i.Arguments[1]!));
    }

    // =================================================================
    // Tooltip — §7.19–§7.24 (spec §4.2 "Tooltip"). Method names carry a
    // Tooltip_ prefix: this file's older Section_7_* numbering has drifted
    // from the spec's, so the prefix keeps the names collision-free.
    // =================================================================

    private IRenderedComponent<MotionPicker> TipRender() => RenderDefault();

    private static AngleSharp.Dom.IElement TipButton(IRenderedComponent<MotionPicker> cut)
        => cut.Find("button.motion-picker-button");

    private static AngleSharp.Dom.IElement TipEl(IRenderedComponent<MotionPicker> cut)
        => cut.Find("div.motion-picker-tooltip");

    private static bool TipHidden(IRenderedComponent<MotionPicker> cut)
        => TipEl(cut).HasAttribute("hidden");

    [Fact]
    public void Tooltip_Section_7_19_Renders_A_Hidden_Role_Tooltip_Holding_The_Label_Not_Described_By()
    {
        var cut = TipRender();
        var button = TipButton(cut);
        var tip = TipEl(cut);
        Assert.Equal("tooltip", tip.GetAttribute("role"));
        Assert.Equal(button.GetAttribute("aria-label"), tip.TextContent);
        Assert.True(tip.HasAttribute("hidden"));
        Assert.False(string.IsNullOrEmpty(tip.Id));
        // A sibling right after the icon button.
        Assert.Equal(button.ClassName, tip.PreviousElementSibling?.ClassName);
        // Purely visual: it duplicates aria-label, so it is not linked.
        Assert.False(button.HasAttribute("aria-describedby"));
    }

    [Fact]
    public void Tooltip_Section_7_20_Pointer_Over_The_Button_Shows_It_Leaving_Hides_It()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        Assert.True(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_21_It_Stays_Visible_While_The_Pointer_Is_Over_The_Tooltip()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        TipEl(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
        TipEl(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        Assert.True(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_22_Keyboard_Focus_Shows_It_Blur_Hides_It_Mouse_Focus_Does_Not()
    {
        var cut = TipRender();
        TipButton(cut).Focus();
        Assert.False(TipHidden(cut));
        TipButton(cut).Blur();
        Assert.True(TipHidden(cut));

        // A mousedown immediately before focus marks the focus as
        // pointer-induced (Blazor stand-in for :focus-visible, spec §9).
        TipButton(cut).MouseDown();
        TipButton(cut).Focus();
        Assert.True(TipHidden(cut));
        TipButton(cut).Blur();

        // ... and the mark is consumed: the next focus is keyboard focus.
        TipButton(cut).Focus();
        Assert.False(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_23_Escape_Dismisses_It_Without_Moving_Focus_Reentering_Shows_It_Again()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        TipButton(cut).KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.True(TipHidden(cut));
        // No focus request: dismissal never moves focus.
        Assert.DoesNotContain(JSInterop.Invocations,
            i => i.Identifier == "Blazor._internal.domWrapper.focus");
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_24_It_Is_Never_Shown_While_The_Popup_Is_Open()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        TipButton(cut).Click();
        Assert.Equal("true", TipButton(cut).GetAttribute("aria-expanded"));
        Assert.True(TipHidden(cut));
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.True(TipHidden(cut));
        TipButton(cut).Focus();
        Assert.True(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_25_Escape_From_Elsewhere_In_The_Root_Dismisses_A_Hover_Shown_Tooltip()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
        // Escape arrives at the root (or tooltip), not at the button.
        cut.Find("div.motion-picker").KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.True(TipHidden(cut));
        Assert.DoesNotContain(JSInterop.Invocations,
            i => i.Identifier == "Blazor._internal.domWrapper.focus");
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        Assert.False(TipHidden(cut));
        TipEl(cut).KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.True(TipHidden(cut));
    }

    [Fact]
    public void Tooltip_Section_7_25_Root_Escape_While_Hidden_Is_A_NoOp_And_Does_Not_Pre_Dismiss()
    {
        var cut = TipRender();
        TipButton(cut).TriggerEvent("onmouseenter", new MouseEventArgs());
        TipButton(cut).TriggerEvent("onmouseleave", new MouseEventArgs());
        Assert.True(TipHidden(cut));
        cut.Find("div.motion-picker").KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.True(TipHidden(cut));
        // Nothing lingers: a later keyboard focus still shows the tooltip.
        TipButton(cut).Focus();
        Assert.False(TipHidden(cut));
        Assert.DoesNotContain(JSInterop.Invocations,
            i => i.Identifier == "Blazor._internal.domWrapper.focus");
    }

    // P48-T14b: with a StorageKey, the starting value is not stored; a first visit writes nothing until a choice.
    [Fact]
    public async Task P48_T14b_Stores_Nothing_On_A_First_Visit_Until_A_Choice()
    {
        var cut = Render<MotionPicker>(p => p.Add(x => x.Label, "Motion").Add(x => x.Motions, Motions).Add(x => x.StorageKey, "lily-motion"));
        await Task.Yield();
        Assert.False(Module.Invocations.Any(i => i.Identifier == "applyMotion" && i.Arguments[1] is not null), "a first visit wrote to localStorage");
        await cut.InvokeAsync(() => cut.Instance.SetMotionAsync("reduce"));
        Assert.True(Module.Invocations.Any(i => i.Identifier == "applyMotion" && i.Arguments[1] is not null), "a choice was not stored");
    }

}

public class MotionPickerOpenStateTests : BunitContext
{
    private readonly BunitJSModuleInterop Module;

    public MotionPickerOpenStateTests()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        Module = JSInterop.SetupModule(MotionPicker.ModulePath);
        Module.Mode = JSRuntimeMode.Loose;
    }

    private IRenderedComponent<MotionPicker> Render(Action<ComponentParameterCollectionBuilder<MotionPicker>>? configure = null)
        => Render<MotionPicker>(p =>
        {
            p.Add(x => x.Label, "Motion").Add(x => x.Motions, new[] { "no-preference", "reduce" });
            configure?.Invoke(p);
        });

    private static string? Expanded(IRenderedComponent<MotionPicker> cut)
        => cut.Find("button[aria-expanded]").GetAttribute("aria-expanded");

    [Fact]
    public void Open_Parameter_Renders_The_Popup_Open_Without_Raising_OpenChanged()
    {
        var changes = new List<bool>();
        var cut = Render(p => p
            .Add(x => x.Open, true)
            .Add(x => x.OpenChanged, EventCallback.Factory.Create<bool>(this, v => changes.Add(v))));
        Assert.Equal("true", Expanded(cut));
        Assert.Empty(changes);
    }

    [Fact]
    public void A_Click_Raises_OpenChanged_For_Each_Open_And_Close()
    {
        var changes = new List<bool>();
        var cut = Render(p => p.Add(x => x.OpenChanged, EventCallback.Factory.Create<bool>(this, v => changes.Add(v))));
        cut.Find("button[aria-expanded]").Click();
        Assert.Equal("true", Expanded(cut));
        cut.Find("button[aria-expanded]").Click();
        Assert.Equal("false", Expanded(cut));
        Assert.Equal(new[] { true, false }, changes.ToArray());
    }

    [Fact]
    public void Parent_Can_Open_And_Close_It_By_Changing_Open()
    {
        var cut = Render();
        cut.Render(p => p.Add(x => x.Open, true));
        Assert.Equal("true", Expanded(cut));
        cut.Render(p => p.Add(x => x.Open, false));
        Assert.Equal("false", Expanded(cut));
    }

    [Fact]
    public void Disabled_Disables_The_Button_And_It_Cannot_Open()
    {
        var changes = new List<bool>();
        var cut = Render(p => p
            .Add(x => x.Disabled, true)
            .Add(x => x.OpenChanged, EventCallback.Factory.Create<bool>(this, v => changes.Add(v))));
        var button = cut.Find("button[aria-expanded]");
        Assert.NotNull(button.GetAttribute("disabled"));
        Assert.Equal("false", Expanded(cut));
        Assert.Empty(changes);
    }

    [Fact]
    public void Disabled_Closes_A_Popup_That_Was_Open()
    {
        var cut = Render(p => p.Add(x => x.Open, true).Add(x => x.Disabled, true));
        Assert.Equal("false", Expanded(cut));
        Assert.NotNull(cut.Find("button[aria-expanded]").GetAttribute("disabled"));
    }
}
