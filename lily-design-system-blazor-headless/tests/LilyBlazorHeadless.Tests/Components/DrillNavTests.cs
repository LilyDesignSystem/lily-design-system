using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.JSInterop;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class DrillNavTests : TestContext
{
    // A script that has not loaded yet: nothing it is asked ever answers.
    private sealed class StillLoading : IJSRuntime
    {
        public ValueTask<T> InvokeAsync<T>(string identifier, object?[]? args) => new(new TaskCompletionSource<T>().Task);
        public ValueTask<T> InvokeAsync<T>(string identifier, CancellationToken cancellationToken, object?[]? args) => InvokeAsync<T>(identifier, args);
    }

    [Fact]
    public async Task Disposing_without_ever_rendering_interactively_is_safe()
    {
        // Server prerendering disposes a component that never ran OnAfterRender.
        await new DrillNav().DisposeAsync();
    }

    [Fact]
    public async Task Before_the_script_has_loaded_a_new_path_waits_and_disposing_is_safe()
    {
        Services.AddSingleton<IJSRuntime>(new StillLoading());
        var cut = RenderComponent<DrillNav>(p => p.Add(x => x.Label, "Services"));
        cut.SetParametersAndRender(p => p.Add(x => x.Path, new[] { "two" }));
        Assert.Equal("Services", cut.Find("nav").GetAttribute("aria-label"));
        await cut.Instance.DisposeAsync();
    }

    private readonly BunitJSModuleInterop _handle;

    public DrillNavTests()
    {
        var module = JSInterop.SetupModule(DrillNav.ModulePath);
        _handle = module.SetupModule("attach", _ => true);
        _handle.Mode = JSRuntimeMode.Loose;
    }

    [Fact]
    public void Renders_the_element_with_base_class_class_hook_and_attributes()
    {
        var cut = RenderComponent<DrillNav>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find("nav.drill-nav");
        Assert.Contains("extra", root.GetAttribute("class"));
        Assert.Equal("value", root.GetAttribute("data-test"));
        Assert.Equal("body", root.TextContent);
    }

    [Fact]
    public async Task Attaches_the_script_sends_a_new_path_once_and_reports_presses()
    {
        IReadOnlyList<string>? reported = null;
        var cut = RenderComponent<DrillNav>(p => p
            .Add(x => x.Label, "Services")
            .Add(x => x.PathChanged, (IReadOnlyList<string> path) => reported = path));
        Assert.Equal("Services", cut.Find("nav").GetAttribute("aria-label"));
        Assert.Contains(JSInterop.Invocations, i => i.Identifier == "attach");
        Assert.DoesNotContain(_handle.Invocations, i => i.Identifier == "update");

        cut.SetParametersAndRender(p => p.Add(x => x.Path, new[] { "two" }));
        cut.SetParametersAndRender(p => p.Add(x => x.Path, new[] { "two" }));
        var update = Assert.Single(_handle.Invocations, i => i.Identifier == "update");
        Assert.Equal(new[] { "two" }, Assert.IsType<string[]>(update.Arguments[0]));

        await cut.InvokeAsync(() => cut.Instance.OnPathChange(new[] { "two", "three" }));
        Assert.Equal(new[] { "two", "three" }, reported);

        await cut.Instance.DisposeAsync();
        Assert.Contains(_handle.Invocations, i => i.Identifier == "dispose");
    }
}
