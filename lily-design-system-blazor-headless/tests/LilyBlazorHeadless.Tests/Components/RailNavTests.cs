using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.JSInterop;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// bUnit runs no JavaScript: shared/tooltip-trigger.test.ts checks what the script does.
public class RailNavTests : TestContext
{
    public RailNavTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IRenderedComponent<RailNav> Rail(Action<ComponentParameterCollectionBuilder<RailNav>>? more = null) =>
        RenderComponent<RailNav>(p =>
        {
            p.Add(x => x.Label, "Main").Add(x => x.ExpandLabel, "Expand navigation").Add(x => x.CollapseLabel, "Collapse navigation");
            more?.Invoke(p);
        });

    [Fact]
    public void Is_a_named_nav_with_state_classes_and_children()
    {
        var cut = Rail(p => p.Add(x => x.CssClass, "extra").AddUnmatched("data-test", "value").AddChildContent("<ul></ul>")
            .Add(x => x.Icon, "M"));
        var nav = cut.Find("nav.rail-nav.extra");
        Assert.Equal("Main", nav.GetAttribute("aria-label"));
        Assert.Equal("expanded", nav.GetAttribute("data-state"));
        Assert.Equal("value", nav.GetAttribute("data-test"));
        Assert.Equal("M", cut.Find(".rail-nav-toggle-icon").TextContent);
        Assert.Equal("Collapse navigation", cut.Find(".rail-nav-toggle-label").TextContent);
        Assert.NotNull(cut.Find("ul"));
    }

    [Fact]
    public void The_button_folds_and_expands_and_reports_it()
    {
        var changes = new List<bool>();
        var cut = Rail(p => p.Add(x => x.ExpandedChanged, (bool open) => changes.Add(open)));
        cut.Find("button").Click();
        Assert.Equal("compact", cut.Find("nav").GetAttribute("data-state"));
        Assert.Equal("Expand navigation", cut.Find(".rail-nav-toggle-label").TextContent);
        Assert.Equal("Expand navigation", cut.Find(".rail-nav-tooltip").TextContent);
        // A re-render with the same parameter does not undo the press.
        cut.SetParametersAndRender(p => p.Add(x => x.Expanded, true));
        Assert.Equal("compact", cut.Find("nav").GetAttribute("data-state"));
        cut.Find("button").Click();
        Assert.Equal(new[] { false, true }, changes);
    }

    [Fact]
    public void The_application_can_set_the_state()
    {
        var cut = Rail(p => p.Add(x => x.Expanded, false));
        Assert.Equal("compact", cut.Find("nav").GetAttribute("data-state"));
        cut.SetParametersAndRender(p => p.Add(x => x.Expanded, true));
        Assert.Equal("expanded", cut.Find("nav").GetAttribute("data-state"));
    }

    [Fact]
    public async Task Wires_the_buttons_label_and_releases_it()
    {
        var module = JSInterop.SetupModule(Tooltip.ModulePath);
        var handle = module.SetupModule("revealWhenCompact", _ => true);
        var cut = Rail();
        Assert.Single(module.Invocations, i => i.Identifier == "revealWhenCompact");
        await cut.Instance.DisposeAsync();
        Assert.Contains(handle.Invocations, i => i.Identifier == "dispose");
    }

    [Fact]
    public async Task Not_collapsible_has_no_button_and_loads_no_script()
    {
        var module = JSInterop.SetupModule(Tooltip.ModulePath);
        var cut = Rail(p => p.Add(x => x.Collapsible, false));
        Assert.Empty(cut.FindAll("button"));
        Assert.Empty(module.Invocations);
        await cut.Instance.DisposeAsync();
    }

    [Fact]
    public async Task A_disconnected_circuit_during_disposal_is_not_an_error()
    {
        var module = JSInterop.SetupModule(Tooltip.ModulePath);
        var handle = module.SetupModule("revealWhenCompact", _ => true);
        handle.SetupVoid("dispose").SetException(new JSDisconnectedException("The circuit has gone."));
        await Rail().Instance.DisposeAsync();
    }
}
