using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class TextAreaInputTests : TestContext
{
    [Fact]
    public void Renders_with_kebab_base_class()
    {
        var cut = RenderComponent<TextAreaInput>();
        var root = cut.Find(".text-area-input");
        Assert.NotNull(root);
    }

    [Fact]
    public void CssClass_is_appended_to_kebab_base_class()
    {
        var cut = RenderComponent<TextAreaInput>(p => p
            .Add(x => x.CssClass, "extra"));
        var root = cut.Find(".text-area-input");
        Assert.Contains("extra", root.GetAttribute("class"));
    }

    [Fact]
    public void AdditionalAttributes_pass_through_to_root()
    {
        var cut = RenderComponent<TextAreaInput>(p => p
            .AddUnmatched("data-test", "value"));
        var root = cut.Find(".text-area-input");
        Assert.Equal("value", root.GetAttribute("data-test"));
    }

    [Fact]
    public void Names_itself_with_aria_label()
    {
        var cut = RenderComponent<TextAreaInput>(p => p.Add(x => x.Label, "Name"));
        Assert.Equal("Name", cut.Find("textarea.text-area-input").GetAttribute("aria-label"));
    }

    // AutoResize (tasks.md P87-T16); the measuring is tested in shared/auto-resize.test.ts.
    [Fact]
    public void Without_AutoResize_renders_no_attribute_and_loads_no_script()
    {
        var cut = RenderComponent<TextAreaInput>(p => p.Add(x => x.Value, "a"));
        Assert.False(cut.Find("textarea").HasAttribute("data-auto-resize"));
        Assert.Empty(JSInterop.Invocations);
    }

    [Fact]
    public void AutoResize_attaches_refits_on_a_new_value_and_stops_when_turned_off()
    {
        var module = JSInterop.SetupModule(TextAreaInput.ModulePath);
        var resizer = module.SetupModule("attachFieldAutoResize", _ => true);
        resizer.Mode = JSRuntimeMode.Loose;
        var cut = RenderComponent<TextAreaInput>(p => p.Add(x => x.Value, "a").Add(x => x.AutoResize, true));
        Assert.True(cut.Find("textarea").HasAttribute("data-auto-resize"));
        module.VerifyInvoke("attachFieldAutoResize");
        resizer.VerifyNotInvoke("refit");
        cut.SetParametersAndRender(p => p.Add(x => x.Value, "b"));
        resizer.VerifyInvoke("refit");
        cut.SetParametersAndRender(p => p.Add(x => x.AutoResize, false));
        resizer.VerifyInvoke("stop");
        Assert.False(cut.Find("textarea").HasAttribute("data-auto-resize"));
    }

    [Fact]
    public async Task Disposing_stops_it()
    {
        var module = JSInterop.SetupModule(TextAreaInput.ModulePath);
        var resizer = module.SetupModule("attachFieldAutoResize", _ => true);
        resizer.Mode = JSRuntimeMode.Loose;
        var cut = RenderComponent<TextAreaInput>(p => p.Add(x => x.AutoResize, true));
        await cut.Instance.DisposeAsync();
        resizer.VerifyInvoke("stop");
    }

    [Fact]
    public async Task A_disconnected_circuit_during_disposal_is_not_an_error()
    {
        var module = JSInterop.SetupModule(TextAreaInput.ModulePath);
        var resizer = module.SetupModule("attachFieldAutoResize", _ => true);
        resizer.SetupVoid("stop").SetException(new Microsoft.JSInterop.JSDisconnectedException("The circuit has gone."));
        var cut = RenderComponent<TextAreaInput>(p => p.Add(x => x.AutoResize, true));
        await cut.Instance.DisposeAsync();
        resizer.VerifyInvoke("stop");
    }

    [Fact]
    public void AutoResize_can_be_turned_on_again_with_the_module_already_loaded()
    {
        var module = JSInterop.SetupModule(TextAreaInput.ModulePath);
        module.SetupModule("attachFieldAutoResize", _ => true).Mode = JSRuntimeMode.Loose;
        var cut = RenderComponent<TextAreaInput>(p => p.Add(x => x.AutoResize, true));
        cut.SetParametersAndRender(p => p.Add(x => x.AutoResize, false));
        cut.SetParametersAndRender(p => p.Add(x => x.AutoResize, true));
        module.VerifyInvoke("attachFieldAutoResize", 2);
        JSInterop.VerifyInvoke("import", 1);
    }
}
