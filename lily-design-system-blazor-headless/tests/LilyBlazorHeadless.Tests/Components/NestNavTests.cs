using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.JSInterop;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class NestNavTests : TestContext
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
        await new NestNav().DisposeAsync();
    }

    [Fact]
    public async Task Before_the_script_has_loaded_a_new_path_waits_and_disposing_is_safe()
    {
        Services.AddSingleton<IJSRuntime>(new StillLoading());
        var cut = RenderComponent<NestNav>(p => p.Add(x => x.Label, "Services"));
        cut.SetParametersAndRender(p => p.Add(x => x.Path, new[] { "two" }));
        Assert.Equal("Services", cut.Find("nav").GetAttribute("aria-label"));
        await cut.Instance.DisposeAsync();
    }

    private readonly BunitJSModuleInterop _handle;

    public NestNavTests()
    {
        var module = JSInterop.SetupModule(NestNav.ModulePath);
        _handle = module.SetupModule("attach", _ => true);
        _handle.Mode = JSRuntimeMode.Loose;
    }

    [Fact]
    public void Renders_the_element_with_base_class_class_hook_and_attributes()
    {
        var cut = RenderComponent<NestNav>(p => p
            .AddChildContent("body")
            .Add(x => x.CssClass, "extra")
            .AddUnmatched("data-test", "value"));
        var root = cut.Find("nav.nest-nav");
        Assert.Contains("extra", root.GetAttribute("class"));
        Assert.Equal("value", root.GetAttribute("data-test"));
        Assert.Equal("body", root.TextContent);
    }

    [Fact]
    public async Task Attaches_the_script_sends_a_new_path_once_and_reports_presses()
    {
        IReadOnlyList<string>? reported = null;
        var cut = RenderComponent<NestNav>(p => p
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

    /// <summary>A page whose PathChanged handler sets Path to what <paramref name="answer"/> makes of the press.</summary>
    private IRenderedComponent<NestNav> Bound(Func<IReadOnlyList<string>, Task<IReadOnlyList<string>>> answer)
    {
        IRenderedComponent<NestNav>? cut = null;
        var changed = EventCallback.Factory.Create<IReadOnlyList<string>>(this, async path =>
        {
            var next = await answer(path);
            cut!.SetParametersAndRender(p => p.Add(x => x.Path, next));
        });
        cut = RenderComponent<NestNav>(p => p.Add(x => x.Label, "Services").Add(x => x.PathChanged, changed));
        return cut;
    }

    private IEnumerable<string[]> Updates() =>
        _handle.Invocations.Where(i => i.Identifier == "update").Select(i => (string[])i.Arguments[0]!);

    [Fact]
    public async Task A_press_the_page_accepts_is_not_sent_back_to_the_script()
    {
        // The script already shows it, and on a server the answer can arrive after a later press and close that level.
        var cut = Bound(Task.FromResult);
        await cut.InvokeAsync(() => cut.Instance.OnPathChange(new[] { "a" }));
        await cut.InvokeAsync(() => cut.Instance.OnPathChange(new[] { "a", "b" }));
        Assert.Empty(Updates());

        // The page's own changes are still sent, also back to a path once pressed.
        cut.SetParametersAndRender(p => p.Add(x => x.Path, new[] { "a" }));
        Assert.Equal(new[] { "a" }, Assert.Single(Updates()));
    }

    [Fact]
    public async Task A_late_answer_to_an_earlier_press_is_not_sent()
    {
        var first = new TaskCompletionSource();
        var cut = Bound(async path =>
        {
            if (path.Count == 1) await first.Task;
            return path;
        });
        var earlier = cut.InvokeAsync(() => cut.Instance.OnPathChange(new[] { "a" }));
        await cut.InvokeAsync(() => cut.Instance.OnPathChange(new[] { "a", "b" }));
        first.SetResult();
        await earlier;
        Assert.Empty(Updates());
    }

    [Fact]
    public async Task A_page_that_answers_with_another_path_has_it_sent()
    {
        var cut = Bound(_ => Task.FromResult<IReadOnlyList<string>>(new[] { "other" }));
        await cut.InvokeAsync(() => cut.Instance.OnPathChange(new[] { "a" }));
        Assert.Equal(new[] { "other" }, Assert.Single(Updates()));
    }

    [Fact]
    public async Task A_press_nobody_listens_for_changes_nothing()
    {
        var cut = RenderComponent<NestNav>(p => p.Add(x => x.Label, "Services"));
        await cut.InvokeAsync(() => cut.Instance.OnPathChange(new[] { "a" }));
        cut.SetParametersAndRender(p => p.Add(x => x.Path, new[] { "a" }));
        Assert.Equal(new[] { "a" }, Assert.Single(Updates()));
    }

    [Fact]
    public async Task A_page_that_only_listens_keeps_its_later_changes()
    {
        var cut = RenderComponent<NestNav>(p => p
            .Add(x => x.Label, "Services")
            .Add(x => x.PathChanged, (IReadOnlyList<string> _) => { }));
        await cut.InvokeAsync(() => cut.Instance.OnPathChange(new[] { "a" }));
        Assert.Empty(Updates());
        cut.SetParametersAndRender(p => p.Add(x => x.Path, new[] { "a" }));
        Assert.Equal(new[] { "a" }, Assert.Single(Updates()));
    }
}
