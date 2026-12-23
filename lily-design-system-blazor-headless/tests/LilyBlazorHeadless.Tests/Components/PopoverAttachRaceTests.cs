using Bunit;
using LilyBlazorHeadless.Components;
using Microsoft.AspNetCore.Components;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.JSInterop;
using Xunit;

namespace LilyBlazorHeadless.Tests.Components;

// A popup opened while its script is still loading (tasks.md P99-T3): attach was sent "closed", the page set Open before
// the call came back, and the component then took the new value as already sent. It said open, and showed nothing. The
// change is now sent when attach returns. The runtime here holds attach until the test lets it go, as a circuit does.
public class PopoverAttachRaceTests : TestContext
{
    private sealed class HeldRuntime : IJSRuntime, IJSObjectReference
    {
        public readonly TaskCompletionSource Attached = new();
        public readonly List<(string Name, object? Value)> Calls = [];

        public async ValueTask<TValue> InvokeAsync<TValue>(string identifier, object?[]? args)
        {
            if (identifier is "set" or "sync") Calls.Add((identifier, args![0]));
            // The Popover module's attach takes the component's reference second; the toolbar keys' does not.
            if (identifier == "attach" && args is [_, not ElementReference, bool, ..]) await Attached.Task;
            return typeof(TValue) == typeof(IJSObjectReference) ? (TValue)(object)this : default!;
        }

        public ValueTask<TValue> InvokeAsync<TValue>(string identifier, CancellationToken cancellationToken, object?[]? args) =>
            InvokeAsync<TValue>(identifier, args);

        public ValueTask DisposeAsync() => ValueTask.CompletedTask;
    }

    private async Task<List<object?>> Sent<T>(string parameter, params bool[] whileAttaching) where T : IComponent
    {
        var runtime = new HeldRuntime();
        Services.AddSingleton<IJSRuntime>(runtime);
        var parameters = new List<ComponentParameter> { ComponentParameter.CreateParameter(parameter, false) };
        if (typeof(T) == typeof(ActionGroup))
            parameters.Add(ComponentParameter.CreateParameter(nameof(ActionGroup.Overflow), (RenderFragment)(b => b.AddContent(0, "More"))));
        var cut = RenderComponent<T>([.. parameters]);
        foreach (var open in whileAttaching)
            cut.SetParametersAndRender(ComponentParameter.CreateParameter(parameter, open));
        Assert.Empty(runtime.Calls);
        await cut.InvokeAsync(() => runtime.Attached.SetResult());
        if (typeof(T) == typeof(Combobox))
            Assert.Equal(runtime.Calls.Where(c => c.Name == "set").Select(c => c.Value), runtime.Calls.Where(c => c.Name == "sync").Select(c => c.Value));
        return [.. runtime.Calls.Where(c => c.Name == "set").Select(c => c.Value)];
    }

    private Task<List<object?>> Sent(string name, params bool[] whileAttaching) => name switch
    {
        nameof(ActionGroup) => Sent<ActionGroup>(nameof(ActionGroup.OverflowOpen), whileAttaching),
        nameof(Combobox) => Sent<Combobox>(nameof(Combobox.Open), whileAttaching),
        nameof(ContextMenu) => Sent<ContextMenu>(nameof(ContextMenu.Open), whileAttaching),
        nameof(ContextualHelp) => Sent<ContextualHelp>(nameof(ContextualHelp.Expanded), whileAttaching),
        nameof(DropdownMenu) => Sent<DropdownMenu>(nameof(DropdownMenu.Open), whileAttaching),
        nameof(Popover) => Sent<Popover>(nameof(Popover.Open), whileAttaching),
        nameof(Popup) => Sent<Popup>(nameof(Popup.Open), whileAttaching),
        nameof(SplitButton) => Sent<SplitButton>(nameof(SplitButton.MenuOpen), whileAttaching),
        _ => throw new ArgumentOutOfRangeException(nameof(name)),
    };

    public static TheoryData<string> Popups =>
        [nameof(ActionGroup), nameof(Combobox), nameof(ContextMenu), nameof(ContextualHelp), nameof(DropdownMenu), nameof(Popover), nameof(Popup), nameof(SplitButton)];

    [Theory, MemberData(nameof(Popups))]
    public async Task Opened_while_attaching_is_shown_once_attached(string name) =>
        Assert.Equal([true], await Sent(name, true));

    [Theory, MemberData(nameof(Popups))]
    public async Task Opened_and_closed_while_attaching_sends_nothing(string name) =>
        Assert.Empty(await Sent(name, true, false));
}
