using Bunit;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.JSInterop;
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

    // Blazor can render again while the module is still loading: the change waits, and nothing calls a missing module.
    [Fact]
    public void A_render_before_the_module_attaches_does_not_reach_it()
    {
        var js = new PendingJs();
        Services.AddSingleton<IJSRuntime>(js);
        var cut = RenderComponent<Expander>(p => p.Add(x => x.Label, "Details"));
        cut.SetParametersAndRender(p => p.Add(x => x.FocusOnOpen, true));
        Assert.Equal(["import"], js.Calls);
    }

    // A runtime whose calls never complete, as when the module is still loading.
    private sealed class PendingJs : IJSRuntime
    {
        public List<string> Calls { get; } = [];

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args) =>
            InvokeAsync<TValue>(identifier, CancellationToken.None, args);

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args)
        {
            Calls.Add(identifier);
            return new ValueTask<TValue>(new TaskCompletionSource<TValue>().Task);
        }
    }
}
