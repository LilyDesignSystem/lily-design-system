using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace LilyBlazorHeadless.Components;

/// <summary>
/// The horizontal arrows swapped where an element's computed direction is right-to-left. The module is imported on the
/// first left or right arrow, so rendering needs no JavaScript.
/// </summary>
internal sealed class DirectionModule : IAsyncDisposable
{
    private const string ModulePath = "./_content/LilyDesignSystem.Blazor.Headless/direction.js";
    private IJSObjectReference? _module;

    public async Task<string> KeyAsync(IJSRuntime js, ElementReference element, string key)
    {
        if (key is not ("ArrowLeft" or "ArrowRight")) return key;
        _module ??= await js.InvokeAsync<IJSObjectReference>("import", ModulePath);
        if (!await _module.InvokeAsync<bool>("isRtl", element)) return key;
        return key == "ArrowLeft" ? "ArrowRight" : "ArrowLeft";
    }

    public async ValueTask DisposeAsync()
    {
        if (_module is null) return;
        try
        {
            await _module.DisposeAsync();
        }
        catch (JSDisconnectedException) { }
    }
}
