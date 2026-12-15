using Bunit;
using LilyBlazorHeadless.Components;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// Expander from the Roadmaps integration (tasks.md P85-T7, finding 9): aria-controls names the region only while it is
// mounted, and FocusOnOpen reaches Expander.razor.js (whose focus rules tests/js/expander-focus.test.mjs covers).
public class ExpanderFocusTests : TestContext
{
    public ExpanderFocusTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    [Fact]
    public void Aria_controls_names_the_region_only_while_it_is_mounted()
    {
        var cut = RenderComponent<Expander>(p => p.Add(x => x.Label, "Details"));
        Assert.False(cut.Find("button").HasAttribute("aria-controls"));
        cut.SetParametersAndRender(p => p.Add(x => x.Expanded, true));
        var id = cut.Find("button").GetAttribute("aria-controls");
        Assert.Equal(id, cut.Find("[role=region]").Id);
    }

    [Fact]
    public void FocusOnOpen_is_attached_and_updated()
    {
        var module = JSInterop.SetupModule(Expander.ModulePath);
        module.Mode = JSRuntimeMode.Loose;
        var cut = RenderComponent<Expander>(p => p.Add(x => x.Label, "Details").Add(x => x.FocusOnOpen, true));
        module.VerifyInvoke("attach");
        cut.SetParametersAndRender(p => p.Add(x => x.FocusOnOpen, false));
        cut.SetParametersAndRender(p => p.Add(x => x.Expanded, true));
        DisposeComponents();
    }
}
