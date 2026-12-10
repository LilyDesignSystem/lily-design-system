using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.JSInterop;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class QuickExitLinkTests : TestContext
{
#pragma warning disable BL0016 // a test stand-in for the JS runtime, and the test that drives it
    private sealed class SlowImports : IJSRuntime
    {
        private readonly TaskCompletionSource<IJSObjectReference> _answer = new();
        public List<string> Imports { get; } = new();
        public void Answer(IJSObjectReference module) => _answer.SetResult(module);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            InvokeAsync<TValue>(identifier, CancellationToken.None, args);

        public async ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
        {
            Assert.Equal("import", identifier);
            Imports.Add((string)args![0]!);
            return (TValue)await _answer.Task;
        }
    }

    public QuickExitLinkTests() => JSInterop.Mode = JSRuntimeMode.Loose;

    private IRenderedComponent<QuickExitLink> Link(Action<ComponentParameterCollectionBuilder<QuickExitLink>>? more = null) =>
        RenderComponent<QuickExitLink>(p =>
        {
            p.Add(x => x.Href, "/safe").AddChildContent("Exit this page");
            more?.Invoke(p);
        });

    [Fact]
    public void Is_one_link_to_the_safe_page_that_tells_it_nothing()
    {
        var cut = Link(p => p.Add(x => x.CssClass, "extra").AddUnmatched("data-test", "value"));
        var link = cut.Find("a.quick-exit-link.extra");
        Assert.Equal("/safe", link.GetAttribute("href"));
        Assert.Equal("nofollow noreferrer", link.GetAttribute("rel"));
        Assert.Equal("value", link.GetAttribute("data-test"));
        Assert.False(link.HasAttribute("aria-label"));
        Assert.Equal("Exit this page", link.TextContent);
    }

    [Fact]
    public void Label_sets_aria_label()
    {
        var cut = Link(p => p.Add(x => x.Label, "Leave this site now"));
        Assert.Equal("Leave this site now", cut.Find("a").GetAttribute("aria-label"));
    }

    [Fact]
    public async Task Activating_it_runs_OnExit_then_replaces_the_history_entry()
    {
        var module = JSInterop.SetupModule(QuickExitLink.ModulePath);
        module.SetupModule("attach", _ => true);
        var order = new List<string>();
        module.SetupVoid("quickExit", _ => true).SetVoidResult();
        var cut = Link(p => p.Add(x => x.OnExit, EventCallback.Factory.Create(this, () => order.Add("OnExit"))));
        await cut.Find("a").ClickAsync(new Microsoft.AspNetCore.Components.Web.MouseEventArgs());
        order.Add("after");
        var call = Assert.Single(module.Invocations, i => i.Identifier == "quickExit");
        Assert.Equal("/safe", call.Arguments[0]);
        Assert.Equal(new[] { "OnExit", "after" }, order);
    }

    [Fact]
    public async Task Activating_it_before_its_module_has_loaded_loads_it_then_leaves()
    {
        // The first render's import has not answered yet (a slow network, or a prerendered page used at once).
        // bUnit cannot hold an import open, so a runtime that answers every import when told to stands in for it.
        const string stand = "./stand-in-module.js";
        var module = JSInterop.SetupModule(stand);
        module.SetupVoid("quickExit", _ => true).SetVoidResult();
        var slow = new SlowImports();
        Services.AddSingleton<IJSRuntime>(slow);
        var exits = 0;
        var cut = Link(p => p.Add(x => x.Shortcut, false).Add(x => x.OnExit, EventCallback.Factory.Create(this, () => exits++)));
        var click = cut.Find("a").ClickAsync(new Microsoft.AspNetCore.Components.Web.MouseEventArgs());
        Assert.Equal(1, exits);
        Assert.Equal(new[] { QuickExitLink.ModulePath, QuickExitLink.ModulePath }, slow.Imports);
        slow.Answer(await JSInterop.JSRuntime.InvokeAsync<IJSObjectReference>("import", stand));
        await click;
        var call = Assert.Single(module.Invocations, i => i.Identifier == "quickExit");
        Assert.Equal("/safe", call.Arguments[0]);
    }
#pragma warning restore BL0016

    [Fact]
    public async Task Watches_the_shortcut_by_default_and_releases_it()
    {
        var module = JSInterop.SetupModule(QuickExitLink.ModulePath);
        var handle = module.SetupModule("attach", _ => true);
        var cut = Link();
        Assert.Single(module.Invocations, i => i.Identifier == "attach");
        await cut.Instance.DisposeAsync();
        Assert.Contains(handle.Invocations, i => i.Identifier == "dispose");
    }

    [Fact]
    public void Shortcut_off_watches_nothing()
    {
        var module = JSInterop.SetupModule(QuickExitLink.ModulePath);
        Link(p => p.Add(x => x.Shortcut, false));
        Assert.DoesNotContain(module.Invocations, i => i.Identifier == "attach");
    }

    [Fact]
    public async Task RunExit_runs_OnExit_for_the_shortcut()
    {
        var ran = 0;
        var cut = Link(p => p.Add(x => x.OnExit, EventCallback.Factory.Create(this, () => ran++)));
        await cut.InvokeAsync(() => cut.Instance.RunExit());
        Assert.Equal(1, ran);
    }

    [Fact]
    public async Task A_disconnected_circuit_during_disposal_is_not_an_error()
    {
        var module = JSInterop.SetupModule(QuickExitLink.ModulePath);
        var handle = module.SetupModule("attach", _ => true);
        handle.SetupVoid("dispose").SetException(new JSDisconnectedException("The circuit has gone."));
        await Link().Instance.DisposeAsync();
    }
}
