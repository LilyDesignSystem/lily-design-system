using System;
using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Web;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class ComboboxTests : TestContext
{
    public ComboboxTests()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
    }

    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<Combobox>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".combobox");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<Combobox>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".combobox");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<Combobox>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".combobox");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Renders_a_real_text_input_with_combobox_role()
    {
        var cut = RenderComponent<Combobox>(p => p
            .Add(x => x.Label, "Search")
            .AddChildContent("body"));
        var input = cut.Find("input");
        Assert.Equal("combobox", input.GetAttribute("role"));
        Assert.Equal("Search", input.GetAttribute("aria-label"));
        Assert.Equal("list", input.GetAttribute("aria-autocomplete"));
    }

    [Fact]
    public void Input_value_reflects_the_Value_parameter()
    {
        var cut = RenderComponent<Combobox>(p => p
            .Add(x => x.Value, "car")
            .AddChildContent("body"));
        Assert.Equal("car", cut.Find("input").GetAttribute("value"));
    }

    [Fact]
    public void Typing_invokes_ValueChanged()
    {
        string? changed = null;
        var cut = RenderComponent<Combobox>(p => p
            .Add(x => x.Value, "")
            .Add(x => x.ValueChanged, v => changed = v)
            .AddChildContent("body"));
        cut.Find("input").Input("cardio");
        Assert.Equal("cardio", changed);
    }

    [Fact]
    public void Listbox_is_a_manual_popover_that_follows_the_Open_state()
    {
        var closed = RenderComponent<Combobox>(p => p
            .Add(x => x.Open, false)
            .AddChildContent("<div role=\"option\">A</div>"));
        Assert.Equal("manual", closed.Find("[role=listbox]").GetAttribute("popover"));
        Assert.Equal("false", closed.Find("input").GetAttribute("aria-expanded"));

        var open = RenderComponent<Combobox>(p => p
            .Add(x => x.Open, true)
            .AddChildContent("<div role=\"option\">A</div>"));
        Assert.Equal("manual", open.Find("[role=listbox]").GetAttribute("popover"));
        Assert.Equal("true", open.Find("input").GetAttribute("aria-expanded"));
    }

    [Fact]
    public void Input_aria_controls_references_the_listbox_id()
    {
        var cut = RenderComponent<Combobox>(p => p
            .Add(x => x.Open, true)
            .AddChildContent("body"));
        var input = cut.Find("input");
        var listbox = cut.Find("[role=listbox]");
        Assert.Equal(listbox.GetAttribute("id"), input.GetAttribute("aria-controls"));
    }

    [Fact]
    public void Escape_closes_the_dropdown_via_OpenChanged()
    {
        bool? changed = null;
        var cut = RenderComponent<Combobox>(p => p
            .Add(x => x.Open, true)
            .Add(x => x.OpenChanged, v => changed = v)
            .AddChildContent("body"));
        cut.Find("input").KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.False(changed);
    }

    [Fact]
    public async Task Module_opening_and_choosing_reach_the_parameters()
    {
        bool? opened = null;
        string? value = null;
        string? selected = null;
        var cut = RenderComponent<Combobox>(p => p
            .Add(x => x.Label, "Fruit")
            .Add(x => x.OpenChanged, v => opened = v)
            .Add(x => x.ValueChanged, v => value = v)
            .Add(x => x.OnSelect, v => selected = v)
            .AddChildContent("body"));
        await cut.InvokeAsync(() => cut.Instance.OnComboboxOpen(true));
        Assert.True(opened);
        // The keys module set aria-expanded in the browser already; the render does not (tasks.md P76-T4).
        Assert.Equal("false", cut.Find("input").GetAttribute("aria-expanded"));
        await cut.InvokeAsync(() => cut.Instance.OnComboboxChoose("Apple"));
        Assert.Equal("Apple", value);
        Assert.Equal("Apple", selected);
        Assert.Equal("Apple", cut.Find("input").GetAttribute("value"));
    }

    [Fact]
    public void Says_the_consumers_count_and_when_nothing_matches()
    {
        // StatusDelay 0 announces at once; the delay itself is the next test.
        var cut = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Medicine").Add(x => x.Open, true).Add(x => x.ResultCount, 4).Add(x => x.StatusDelay, 0)
            .Add(x => x.ResultsLabel, n => $"{n} matches").Add(x => x.NoResultsLabel, "No matches"));
        Assert.Equal("4 matches", cut.Find("[role=status]").TextContent);
        cut.SetParametersAndRender(p => p.Add(x => x.ResultCount, 0));
        Assert.Equal("No matches", cut.Find("[role=status]").TextContent);
        // No count (the consumer has not counted yet) says nothing, rather than "No matches".
        cut.SetParametersAndRender(p => p.Add(x => x.ResultCount, (int?)null));
        Assert.Equal("", cut.Find("[role=status]").TextContent);
    }

    // P49-T15: Svelte's statusDelay: the count waits before it is announced, and a newer count replaces a waiting one.
    [Fact]
    public void The_count_waits_for_StatusDelay_and_the_latest_wins()
    {
        var cut = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Medicine").Add(x => x.Open, true).Add(x => x.ResultCount, 4).Add(x => x.StatusDelay, 150)
            .Add(x => x.ResultsLabel, n => $"{n} matches"));
        Assert.Equal("", cut.Find("[role=status]").TextContent);
        cut.SetParametersAndRender(p => p.Add(x => x.ResultCount, 2));
        cut.WaitForAssertion(() => Assert.Equal("2 matches", cut.Find("[role=status]").TextContent));
        // Closing clears it at once.
        cut.SetParametersAndRender(p => p.Add(x => x.Open, false));
        Assert.Equal("", cut.Find("[role=status]").TextContent);
        // The same words again need no new wait.
        cut.SetParametersAndRender(p => p.Add(x => x.Open, false));
        Assert.Equal("", cut.Find("[role=status]").TextContent);
    }

    [Fact]
    public void A_count_with_no_words_for_it_says_nothing_rather_than_built_english()
    {
        // No words at all: no status region.
        var none = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Medicine").Add(x => x.Open, true).Add(x => x.ResultCount, 4));
        Assert.Empty(none.FindAll("[role=status]"));
        // Words for one case only: the other case says nothing.
        var some = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Medicine").Add(x => x.Open, true).Add(x => x.ResultCount, 0)
            .Add(x => x.ResultsLabel, n => $"{n} matches"));
        Assert.Equal("", some.Find("[role=status]").TextContent);
        var other = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Medicine").Add(x => x.Open, true).Add(x => x.ResultCount, 4)
            .Add(x => x.NoResultsLabel, "No matches"));
        Assert.Equal("", other.Find("[role=status]").TextContent);
    }

    [Fact]
    public void Escape_on_a_closed_dropdown_changes_nothing()
    {
        var changes = new List<bool>();
        var cut = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Medicine").Add(x => x.Open, false)
            .Add(x => x.OpenChanged, v => changes.Add(v)));
        cut.Find("input").KeyDown(new KeyboardEventArgs { Key = "Escape" });
        Assert.Empty(changes);
    }

    [Fact]
    public async Task Lifecycle_callbacks_null_input_and_disposal_branches_are_handled()
    {
        // OnPopoverToggle is a no-op; OnComboboxOpen with same Open is a no-op; non-Escape keydown when open does nothing.
        var openChanges = new List<bool>();
        string? valueChanged = "init";
        var cut = RenderComponent<Combobox>(p => p
            .Add(x => x.Label, "Fruit")
            .Add(x => x.Open, true)
            .Add(x => x.Value, "a")
            .Add(x => x.OpenChanged, v => openChanges.Add(v))
            .Add(x => x.ValueChanged, v => valueChanged = v));

        await cut.InvokeAsync(() => cut.Instance.OnPopoverToggle(true));
        await cut.InvokeAsync(() => cut.Instance.OnComboboxOpen(true));
        Assert.Empty(openChanges);

        cut.Find("input").KeyDown(new KeyboardEventArgs { Key = "Enter" });
        Assert.Empty(openChanges);

        cut.Find("input").TriggerEvent("oninput", new Microsoft.AspNetCore.Components.ChangeEventArgs { Value = null });
        Assert.Equal("", valueChanged);

        // Dispose before render covers _self?.Dispose() null branch
        await new Combobox().DisposeAsync();
    }

    [Fact]
    public async Task DisposeAsync_ignores_JSDisconnectedException()
    {
        var popoverModule = JSInterop.SetupModule(Popover.ModulePath);
        var popoverHandle = popoverModule.SetupModule("attach", _ => true);
        popoverHandle.SetupVoid("dispose").SetException(new Microsoft.JSInterop.JSDisconnectedException("gone"));
        var keysModule = JSInterop.SetupModule(Combobox.ModulePath);
        var keysHandle = keysModule.SetupModule("attachDotNet", _ => true);
        keysHandle.SetupVoid("dispose").SetException(new Microsoft.JSInterop.JSDisconnectedException("gone"));

        var cut = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Fruit"));
        await cut.Instance.DisposeAsync();
    }

    // tasks.md P76-T4: under Blazor Server a report from the keys module arrives a round trip late. Re-rendering
    // aria-expanded from it, or pushing it back through the bridge, undid keys pressed since and could choose the wrong
    // option. The module owns a change it made; the bridge is called only for a change the page makes.
    [Fact]
    public async Task A_change_the_module_reported_is_not_pushed_back_or_rendered()
    {
        var popoverModule = JSInterop.SetupModule(Popover.ModulePath);
        var popoverHandle = popoverModule.SetupModule("attach", _ => true);
        popoverHandle.SetupVoid("set", _ => true).SetVoidResult();
        var keysModule = JSInterop.SetupModule(Combobox.ModulePath);
        var keysHandle = keysModule.SetupModule("attachDotNet", _ => true);
        keysHandle.SetupVoid("sync", _ => true).SetVoidResult();
        var open = false;
        var cut = RenderComponent<Combobox>(p => p
            .Add(x => x.Label, "Clinic")
            .Add(x => x.Open, open)
            .Add(x => x.OpenChanged, v => open = v));

        // Escape, then two arrows, reported in order but each handled a round trip later.
        await cut.InvokeAsync(() => cut.Instance.OnComboboxOpen(true));
        cut.SetParametersAndRender(p => p.Add(x => x.Open, open));
        await cut.InvokeAsync(() => cut.Instance.OnComboboxOpen(false));
        cut.SetParametersAndRender(p => p.Add(x => x.Open, open));
        await cut.InvokeAsync(() => cut.Instance.OnComboboxOpen(true));
        cut.SetParametersAndRender(p => p.Add(x => x.Open, open));

        Assert.True(open);
        Assert.DoesNotContain(popoverHandle.Invocations, i => i.Identifier == "set");
        Assert.DoesNotContain(keysHandle.Invocations, i => i.Identifier == "sync");
        Assert.Equal("false", cut.Find("input").GetAttribute("aria-expanded"));
    }

    [Fact]
    public void A_change_the_page_makes_reaches_the_list_and_the_input()
    {
        var popoverModule = JSInterop.SetupModule(Popover.ModulePath);
        var popoverHandle = popoverModule.SetupModule("attach", _ => true);
        popoverHandle.SetupVoid("set", _ => true).SetVoidResult();
        var keysModule = JSInterop.SetupModule(Combobox.ModulePath);
        var keysHandle = keysModule.SetupModule("attachDotNet", _ => true);
        keysHandle.SetupVoid("sync", _ => true).SetVoidResult();
        var cut = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Clinic").Add(x => x.Open, false));

        cut.SetParametersAndRender(p => p.Add(x => x.Open, true));

        Assert.Equal("true", cut.Find("input").GetAttribute("aria-expanded"));
        Assert.Single(popoverHandle.Invocations, i => i.Identifier == "set");
        var sync = Assert.Single(keysHandle.Invocations, i => i.Identifier == "sync");
        Assert.Equal(true, sync.Arguments[0]);
    }

    // tasks.md P96-T17: a field's description and error describe the input, not the wrapper.
    [Fact]
    public void DescribedBy_and_Invalid_reach_the_input_not_the_wrapper()
    {
        var cut = RenderComponent<Combobox>(p => p
            .Add(x => x.Label, "Person")
            .Add(x => x.DescribedBy, "person-desc person-error")
            .Add(x => x.Invalid, true)
            .AddChildContent("body"));
        var input = cut.Find("input[role=combobox]");
        Assert.Equal("person-desc person-error", input.GetAttribute("aria-describedby"));
        Assert.Equal("true", input.GetAttribute("aria-invalid"));
        var wrapper = cut.Find(".combobox");
        Assert.False(wrapper.HasAttribute("aria-describedby"));
        Assert.False(wrapper.HasAttribute("aria-invalid"));
    }

    [Fact]
    public void No_DescribedBy_or_Invalid_renders_neither_attribute()
    {
        var cut = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Fruit").AddChildContent("body"));
        var input = cut.Find("input[role=combobox]");
        Assert.False(input.HasAttribute("aria-describedby"));
        Assert.False(input.HasAttribute("aria-invalid"));
    }

    // P96-T45: with a Name, the chosen option's value goes with the form, not the words in the field.
    [Fact]
    public async Task With_a_Name_a_hidden_input_sends_Selected_which_typing_clears()
    {
        string? selected = null;
        var cut = RenderComponent<Combobox>(p => p
            .Add(x => x.Label, "Medicine")
            .Add(x => x.Name, "medicine")
            .Add(x => x.Form, "prescription")
            .Add(x => x.InputId, "medicine-input")
            .Add(x => x.SelectedChanged, v => selected = v)
            .AddChildContent("<div role=\"option\" data-value=\"amoxicillin\">Amoxicillin</div>"));
        Assert.Equal("prescription", cut.Find("input[role=combobox]").GetAttribute("form"));
        Assert.Equal("medicine-input", cut.Find("input[role=combobox]").Id);
        var hidden = cut.Find("input[type=hidden]");
        Assert.Equal("medicine", hidden.GetAttribute("name"));
        Assert.Equal("prescription", hidden.GetAttribute("form"));
        Assert.Equal("", hidden.GetAttribute("value"));

        await cut.InvokeAsync(() => cut.Instance.OnComboboxChoose("amoxicillin"));
        Assert.Equal("amoxicillin", cut.Find("input[type=hidden]").GetAttribute("value"));
        Assert.Equal("amoxicillin", selected);

        cut.Find("input[role=combobox]").Input("amox");
        Assert.Equal("", cut.Find("input[type=hidden]").GetAttribute("value"));
        Assert.Equal("", selected);
    }

    [Fact]
    public async Task A_form_reset_puts_the_text_and_the_selection_back()
    {
        var cut = RenderComponent<Combobox>(p => p
            .Add(x => x.Label, "Medicine")
            .Add(x => x.Name, "medicine")
            .Add(x => x.Value, "Amoxicillin")
            .Add(x => x.Selected, "amoxicillin")
            .AddChildContent("<div role=\"option\" data-value=\"amoxicillin\">Amoxicillin</div>"));
        Assert.Equal("amoxicillin", cut.Find("input[type=hidden]").GetAttribute("value"));
        cut.Find("input[role=combobox]").Input("x");
        Assert.Equal("", cut.Find("input[type=hidden]").GetAttribute("value"));

        await cut.InvokeAsync(() => cut.Instance.OnFormReset());
        Assert.Equal("amoxicillin", cut.Find("input[type=hidden]").GetAttribute("value"));
        Assert.Equal("Amoxicillin", cut.Find("input[role=combobox]").GetAttribute("value"));
    }

    [Fact]
    public async Task Reset_closes_an_unnamed_combobox_and_reports_the_close_once()
    {
        var changes = new List<bool>();
        var cut = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Fruit")
            .Add(x => x.Open, true).Add(x => x.OpenChanged, open => changes.Add(open)));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset());
        await cut.InvokeAsync(() => cut.Instance.OnFormReset());
        Assert.False(cut.Instance.Open);
        Assert.Equal([false], changes);
    }

    [Fact]
    public async Task A_slow_reset_cannot_replace_a_more_recent_choice()
    {
        var started = new TaskCompletionSource();
        var resume = new TaskCompletionSource();
        async Task Change(string text)
        {
            if (text != "Apple") return;
            started.TrySetResult();
            await resume.Task;
        }
        var cut = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Fruit")
            .Add(x => x.Value, "Apple").Add(x => x.Selected, "a")
            .Add(x => x.ValueChanged, Microsoft.AspNetCore.Components.EventCallback.Factory.Create<string>(this, Change)));
        cut.Find("input").Input("edited");
        var pending = cut.InvokeAsync(() => cut.Instance.OnFormReset());
        await started.Task.WaitAsync(TimeSpan.FromSeconds(5));
        await cut.InvokeAsync(() => cut.Instance.OnComboboxChoose("pear"));
        resume.SetResult();
        await pending;
        Assert.Equal("pear", cut.Instance.Value);
        Assert.Equal("pear", cut.Instance.Selected);
    }

    /// <summary>A binding callback that waits, the first time it is called with <paramref name="on"/>, until told to go on.</summary>
    private static (Func<T, Task> Callback, Task Started, Action Resume) Slow<T>(T on)
    {
        var started = new TaskCompletionSource();
        var resume = new TaskCompletionSource();
        async Task Callback(T value)
        {
            if (!Equals(value, on) || started.Task.IsCompleted) return;
            started.SetResult();
            await resume.Task;
        }
        return (Callback, started.Task, () => resume.SetResult());
    }

    [Theory]
    [InlineData(false)] // the page is still handling ValueChanged for the older choice
    [InlineData(true)] // or SelectedChanged
    public async Task A_slow_choice_cannot_replace_a_more_recent_one(bool selected)
    {
        var chosen = new List<string>();
        var slow = Slow("apple");
        var callback = EventCallback.Factory.Create<string>(this, slow.Callback);
        var cut = RenderComponent<Combobox>(p =>
        {
            p.Add(x => x.Label, "Fruit").Add(x => x.OnSelect, v => chosen.Add(v));
            if (selected) p.Add(x => x.SelectedChanged, callback);
            else p.Add(x => x.ValueChanged, callback);
        });
        var pending = cut.InvokeAsync(() => cut.Instance.OnComboboxChoose("apple"));
        await slow.Started.WaitAsync(TimeSpan.FromSeconds(5));
        await cut.InvokeAsync(() => cut.Instance.OnComboboxChoose("pear"));
        slow.Resume();
        await pending;
        Assert.Equal("pear", cut.Instance.Value);
        Assert.Equal("pear", cut.Instance.Selected);
        Assert.Equal(["pear"], chosen);
    }

    [Fact]
    public async Task A_choice_made_while_the_page_handles_the_close_of_a_reset_is_kept()
    {
        var slow = Slow(false);
        var cut = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Fruit").Add(x => x.Open, true)
            .Add(x => x.OpenChanged, EventCallback.Factory.Create<bool>(this, slow.Callback)));
        var pending = cut.InvokeAsync(() => cut.Instance.OnFormReset());
        await slow.Started.WaitAsync(TimeSpan.FromSeconds(5));
        await cut.InvokeAsync(() => cut.Instance.OnComboboxChoose("pear"));
        slow.Resume();
        await pending;
        Assert.Equal("pear", cut.Instance.Value);
        Assert.Equal("pear", cut.Instance.Selected);
    }

    [Fact]
    public async Task A_choice_made_while_the_page_handles_typing_is_kept()
    {
        var slow = Slow("");
        var cut = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Fruit").Add(x => x.Value, "Apple").Add(x => x.Selected, "a")
            .Add(x => x.SelectedChanged, EventCallback.Factory.Create<string>(this, slow.Callback)));
        var pending = cut.Find("input").InputAsync(new ChangeEventArgs { Value = "pe" });
        await slow.Started.WaitAsync(TimeSpan.FromSeconds(5));
        await cut.InvokeAsync(() => cut.Instance.OnComboboxChoose("pear"));
        slow.Resume();
        await pending;
        Assert.Equal("pear", cut.Instance.Value);
        Assert.Equal("pear", cut.Instance.Selected);
    }

    [Fact]
    public void Without_a_Name_there_is_no_hidden_input()
    {
        var cut = RenderComponent<Combobox>(p => p.Add(x => x.Label, "Medicine").AddChildContent("<div role=\"option\">A</div>"));
        Assert.Empty(cut.FindAll("input[type=hidden]"));
    }
}
