using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// bUnit runs no JavaScript: this checks the calls the component makes. shared/tooltip-trigger.test.ts checks the behaviour.
public class TooltipTriggerTests : TestContext
{
    [Fact]
    public async Task With_a_trigger_id_it_attaches_the_module_and_releases_it()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var module = JSInterop.SetupModule(Tooltip.ModulePath);
        var handle = module.SetupModule("attach", _ => true);

        var cut = RenderComponent<Tooltip>(p => p.Add(c => c.Label, "Save the draft").Add(c => c.TriggerId, "save").Add(c => c.Visible, true));
        var attach = Assert.Single(module.Invocations, i => i.Identifier == "attach");
        Assert.Equal("save", attach.Arguments[1]);

        await cut.Instance.DisposeAsync();
        Assert.Contains(handle.Invocations, i => i.Identifier == "dispose");
    }

    [Fact]
    public async Task A_disconnected_circuit_during_disposal_is_not_an_error()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var module = JSInterop.SetupModule(Tooltip.ModulePath);
        var handle = module.SetupModule("attach", _ => true);
        handle.SetupVoid("dispose").SetException(new Microsoft.JSInterop.JSDisconnectedException("The circuit has gone."));

        var cut = RenderComponent<Tooltip>(p => p.Add(c => c.Label, "Save the draft").Add(c => c.TriggerId, "save"));

        await cut.Instance.DisposeAsync();
    }

    [Fact]
    public void Without_a_trigger_id_it_loads_no_trigger_module()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var module = JSInterop.SetupModule(Tooltip.ModulePath);

        RenderComponent<Tooltip>(p => p.Add(c => c.Label, "Save the draft"));

        Assert.Empty(module.Invocations);
    }

    [Fact]
    public void A_trigger_element_wins_over_the_id()
    {
        JSInterop.Mode = JSRuntimeMode.Loose;
        var module = JSInterop.SetupModule(Tooltip.ModulePath);
        module.SetupModule("attach", _ => true);
        var button = new Microsoft.AspNetCore.Components.ElementReference("button");

        RenderComponent<Tooltip>(p => p.Add(c => c.Label, "Save").Add(c => c.TriggerId, "save").Add(c => c.Trigger, () => button));

        Assert.Equal(button, Assert.Single(module.Invocations, i => i.Identifier == "attach").Arguments[1]);
    }
}
