using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class SwitchButtonTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<SwitchButton>(p => p
            .AddChildContent("body"));
        var root = cut.Find(".switch-button");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<SwitchButton>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".switch-button");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<SwitchButton>(p => p
            .AddChildContent("body")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".switch-button");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Clicking_toggles_Checked_and_invokes_CheckedChanged()
    {
        bool? changed = null;
        var cut = RenderComponent<SwitchButton>(p => p
            .Add(x => x.Checked, false)
            .Add(x => x.CheckedChanged, v => changed = v));
        var root = cut.Find(".switch-button");
        Assert.Equal("false", root.GetAttribute("aria-checked"));

        root.Click();

        Assert.True(changed);
        root = cut.Find(".switch-button");
        Assert.Equal("true", root.GetAttribute("aria-checked"));
    }

    // P96-T45: with a Name, the switch is a form field, as a checkbox is.
    [Fact]
    public void With_a_Name_a_hidden_input_sends_Value_only_while_on_and_enabled()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var cut = RenderComponent<SwitchButton>(p => p
            .Add(x => x.Label, "Reminders")
            .Add(x => x.Name, "reminders")
            .Add(x => x.Value, "yes")
            .Add(x => x.Form, "settings"));
        var hidden = cut.Find("button.switch-button > input[type=hidden]");
        Assert.Equal("reminders", hidden.GetAttribute("name"));
        Assert.Equal("yes", hidden.GetAttribute("value"));
        Assert.Equal("settings", hidden.GetAttribute("form"));
        Assert.True(hidden.HasAttribute("disabled"));

        cut.Find(".switch-button").Click();
        Assert.False(cut.Find("input[type=hidden]").HasAttribute("disabled"));

        cut.SetParametersAndRender(p => p.Add(x => x.Disabled, true));
        Assert.True(cut.Find("input[type=hidden]").HasAttribute("disabled"));
        Assert.True(cut.Find(".switch-button").HasAttribute("disabled"));
    }

    [Fact]
    public void The_Value_defaults_to_on_and_no_Name_renders_no_input()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var named = RenderComponent<SwitchButton>(p => p.Add(x => x.Label, "R").Add(x => x.Name, "r").Add(x => x.Checked, true));
        Assert.Equal("on", named.Find("input[type=hidden]").GetAttribute("value"));
        Assert.False(named.Find("input[type=hidden]").HasAttribute("disabled"));
        var plain = RenderComponent<SwitchButton>(p => p.Add(x => x.Label, "R"));
        Assert.Empty(plain.FindAll("input"));
    }

    [Fact]
    public async Task A_form_reset_puts_Checked_back_to_its_first_state()
    {
        var module = JSInterop.SetupModule(SwitchButton.FormResetModulePath);
        module.SetupModule("attachFormReset", _ => true);
        bool? changed = null;
        var cut = RenderComponent<SwitchButton>(p => p
            .Add(x => x.Label, "Reminders")
            .Add(x => x.Name, "reminders")
            .Add(x => x.CheckedChanged, v => changed = v));
        Assert.Single(module.Invocations, i => i.Identifier == "attachFormReset");
        cut.Find(".switch-button").Click();
        Assert.Equal("true", cut.Find(".switch-button").GetAttribute("aria-checked"));

        await cut.InvokeAsync(() => cut.Instance.OnFormReset());
        Assert.Equal("false", cut.Find(".switch-button").GetAttribute("aria-checked"));
        Assert.False(changed);
        Assert.True(cut.Find("input[type=hidden]").HasAttribute("disabled"));
    }

    [Fact]
    public void A_disabled_switch_does_not_toggle()
    {
        bool? changed = null;
        var cut = RenderComponent<SwitchButton>(p => p
            .Add(x => x.Label, "Reminders")
            .Add(x => x.Disabled, true)
            .Add(x => x.CheckedChanged, v => changed = v));
        cut.Find(".switch-button").Click();
        Assert.Equal("false", cut.Find(".switch-button").GetAttribute("aria-checked"));
        Assert.Null(changed);
    }

    [Fact]
    public async Task A_form_reset_of_an_unchanged_switch_reports_no_change()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        bool? changed = null;
        var cut = RenderComponent<SwitchButton>(p => p
            .Add(x => x.Label, "Reminders")
            .Add(x => x.Name, "reminders")
            .Add(x => x.Checked, true)
            .Add(x => x.CheckedChanged, v => changed = v));
        await cut.InvokeAsync(() => cut.Instance.OnFormReset());
        Assert.Null(changed);
        Assert.Equal("true", cut.Find(".switch-button").GetAttribute("aria-checked"));
    }

    [Fact]
    public async Task Disposing_releases_the_form_reset_handle_and_a_gone_circuit_is_not_an_error()
    {
        var module = JSInterop.SetupModule(SwitchButton.FormResetModulePath);
        var handle = module.SetupModule("attachFormReset", _ => true);
        handle.SetupVoid("dispose").SetException(new Microsoft.JSInterop.JSDisconnectedException("The circuit has gone."));
        var cut = RenderComponent<SwitchButton>(p => p.Add(x => x.Label, "Reminders").Add(x => x.Name, "reminders"));
        await cut.Instance.DisposeAsync();
        Assert.Single(handle.Invocations, i => i.Identifier == "dispose");
    }
}
