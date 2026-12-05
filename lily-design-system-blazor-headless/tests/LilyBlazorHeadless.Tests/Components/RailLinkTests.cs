using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.JSInterop;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class RailLinkTests : TestContext
{
    public RailLinkTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IRenderedComponent<RailLink> Link(Action<ComponentParameterCollectionBuilder<RailLink>>? more = null) =>
        RenderComponent<RailLink>(p =>
        {
            p.Add(x => x.Href, "/roadmaps").Add(x => x.Label, "Roadmaps").Add(x => x.Initials, "Ro");
            more?.Invoke(p);
        });

    [Fact]
    public void Is_one_native_link_with_a_decorative_icon_and_its_label()
    {
        var cut = Link(p => p.Add(x => x.CssClass, "extra").AddUnmatched("target", "_blank"));
        var link = cut.Find("a.rail-link.extra");
        Assert.Equal("/roadmaps", link.GetAttribute("href"));
        Assert.Equal("_blank", link.GetAttribute("target"));
        Assert.False(link.HasAttribute("aria-current"));
        Assert.Equal("true", cut.Find(".rail-link-icon").GetAttribute("aria-hidden"));
        Assert.Equal("Ro", cut.Find(".rail-link-icon").TextContent);
        Assert.Equal("Roadmaps", cut.Find(".rail-link-label").TextContent);
    }

    [Fact]
    public void Current_marks_the_page_and_an_icon_replaces_the_initials()
    {
        var cut = Link(p => p.Add(x => x.Current, true).Add(x => x.Icon, "R"));
        Assert.Equal("page", cut.Find("a").GetAttribute("aria-current"));
        Assert.Equal("R", cut.Find(".rail-link-icon").TextContent);
    }

    [Fact]
    public async Task Wires_its_label_and_releases_it()
    {
        var module = JSInterop.SetupModule(Tooltip.ModulePath);
        var handle = module.SetupModule("revealWhenCompact", _ => true);
        var cut = Link();
        cut.SetParametersAndRender(p => p.Add(x => x.Current, true)); // wired on the first render only
        Assert.Single(module.Invocations, i => i.Identifier == "revealWhenCompact");
        await cut.Instance.DisposeAsync();
        Assert.Contains(handle.Invocations, i => i.Identifier == "dispose");
    }

    [Fact]
    public async Task A_disconnected_circuit_during_disposal_is_not_an_error()
    {
        var module = JSInterop.SetupModule(Tooltip.ModulePath);
        var handle = module.SetupModule("revealWhenCompact", _ => true);
        handle.SetupVoid("dispose").SetException(new JSDisconnectedException("The circuit has gone."));
        await Link().Instance.DisposeAsync();
    }
}
