using Microsoft.AspNetCore.Components;
using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.JSInterop;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

public class SortableListTests : TestContext
{
    public SortableListTests() => JSInterop.SetupModule(SortableList.ModulePath).SetupModule("attach", _ => true);

    [Fact]
    public void Is_a_named_ordered_list_with_its_items()
    {
        var cut = RenderComponent<SortableList>(p => p
            .Add(x => x.Label, "Priorities")
            .Add(x => x.CssClass, "extra")
            .AddUnmatched("data-test", "value")
            .AddChildContent("<li>Milk</li><li>Eggs</li>"));
        var ol = cut.Find("ol.sortable-list.extra");
        Assert.Equal("Priorities", ol.GetAttribute("aria-label"));
        Assert.Equal("value", ol.GetAttribute("data-test"));
        Assert.Equal(2, ol.QuerySelectorAll("li").Length);
    }

    [Fact]
    public void Attaches_the_focus_keeper_to_its_own_list()
    {
        var cut = RenderComponent<SortableList>(p => p.Add(x => x.Label, "Priorities"));
        var attach = JSInterop.Invocations.Single(i => i.Identifier == "attach");
        Assert.Single(attach.Arguments);
        Assert.IsType<ElementReference>(attach.Arguments[0]);
    }

    [Fact]
    public async Task Disposing_without_ever_rendering_interactively_is_safe()
    {
        // Server prerendering disposes a component that never ran OnAfterRender.
        await new SortableList().DisposeAsync();
    }

    [Fact]
    public void A_later_render_attaches_nothing_more()
    {
        var cut = RenderComponent<SortableList>(p => p.Add(x => x.Label, "Priorities"));
        cut.SetParametersAndRender(p => p.Add(x => x.Label, "Your priorities"));
        Assert.Single(JSInterop.Invocations, i => i.Identifier == "attach");
        Assert.Equal("Your priorities", cut.Find("ol").GetAttribute("aria-label"));
    }
}

// A server-rendered list may leave the page between the two browser calls.
public class SortableListLifetimeTests : TestContext
{
    private sealed class HeldRuntime(string hold) : IJSRuntime, IJSObjectReference
    {
        public readonly TaskCompletionSource Resume = new(TaskCreationOptions.RunContinuationsAsynchronously);
        public readonly TaskCompletionSource Released = new(TaskCreationOptions.RunContinuationsAsynchronously);
        public readonly List<string> Calls = [];

        public async ValueTask<T> InvokeAsync<T>(string identifier, object?[]? args)
        {
            Calls.Add(identifier);
            if (hold == identifier) await Resume.Task;
            return typeof(T) == typeof(IJSObjectReference) ? (T)(object)this : default!;
        }

        public ValueTask<T> InvokeAsync<T>(string identifier, CancellationToken token, object?[]? args) =>
            InvokeAsync<T>(identifier, args);

        public ValueTask DisposeAsync()
        {
            Calls.Add("release");
            Released.TrySetResult();
            return ValueTask.CompletedTask;
        }
    }

    [Theory]
    [InlineData("import")]
    [InlineData("attach")]
    public async Task Removing_a_list_while_loading_leaves_no_live_listener(string hold)
    {
        var runtime = new HeldRuntime(hold);
        Services.AddSingleton<IJSRuntime>(runtime);
        var cut = RenderComponent<SortableList>(p => p.Add(x => x.Label, "Order"));
        Assert.Contains(hold, runtime.Calls);
        await cut.InvokeAsync(async () => await cut.Instance.DisposeAsync());
        runtime.Resume.SetResult();
        await runtime.Released.Task.WaitAsync(TimeSpan.FromSeconds(3));
        await cut.InvokeAsync(() => { });
        if (hold == "import") Assert.Equal(["import", "release"], runtime.Calls);
        else Assert.Equal(["import", "attach", "dispose", "release", "release"], runtime.Calls);
    }

    [Fact]
    public async Task Removing_an_item_before_its_module_loads_cancels_the_focus_request()
    {
        var runtime = new HeldRuntime("import");
        Services.AddSingleton<IJSRuntime>(runtime);
        var cut = RenderComponent<SortableListItem>(p => p.Add(x => x.MoveUpLabel, "Up").Add(x => x.MoveDownLabel, "Down"));
        cut.Find(".sortable-list-item-down").Click();
        Assert.Contains("import", runtime.Calls);
        DisposeComponents();
        runtime.Resume.SetResult();
        await runtime.Released.Task.WaitAsync(TimeSpan.FromSeconds(3));
        Assert.Equal(["import", "release"], runtime.Calls);
    }
}
