using Microsoft.JSInterop;

namespace LilyDesignSystem.Blazor.Helpers;

/// <summary>
/// One Blazor helper's JavaScript module (tasks.md P108-T1). Every helper package compiles this file in. The module is a static
/// web asset of the package, imported on first use, so a page needs no <c>'unsafe-eval'</c> in its Content Security Policy.
/// <para>Two cases have no page to act on, and a call then does nothing and returns the type's default: prerendering, which
/// has no script yet, and a circuit that has gone (a closed tab, a lost connection). Any other failure, such as a module the
/// app does not serve or an error in the script, reaches the app: a picker that silently does nothing is worse.</para>
/// </summary>
internal sealed class ScriptModule(IJSRuntime js, string path) : IAsyncDisposable
{
    private Task<IJSObjectReference?>? _module;

    /// <summary>Calls a function of the module for the value it returns.</summary>
    public async Task<T?> CallAsync<T>(string name, params object?[] args)
    {
        try
        {
            var module = await LoadAsync();
            return module is null ? default : await module.InvokeAsync<T>(name, args);
        }
        catch (Exception error) when (HasNoPage(error)) { return default; }
    }

    /// <summary>Calls a function of the module for its effect. True when there was a page to run it.</summary>
    public async Task<bool> CallVoidAsync(string name, params object?[] args)
    {
        try
        {
            var module = await LoadAsync();
            if (module is null) return false;
            await module.InvokeVoidAsync(name, args);
            return true;
        }
        catch (Exception error) when (HasNoPage(error)) { return false; }
    }

    /// <summary>Lets the module go. A module that was never used was never loaded.</summary>
    public async ValueTask DisposeAsync()
    {
        if (_module is not { IsCompletedSuccessfully: true, Result: { } module }) return;
        _module = null;
        try
        {
            await module.DisposeAsync();
        }
        catch (Exception error) when (HasNoPage(error)) { }
    }

    // One import however many calls wait for it. One that found no page, or failed, is tried again by the next call.
    private async Task<IJSObjectReference?> LoadAsync()
    {
        var loading = _module ??= ImportAsync();
        IJSObjectReference? module = null;
        try
        {
            return module = await loading;
        }
        finally
        {
            if (module is null && _module == loading) _module = null;
        }
    }

    private async Task<IJSObjectReference?> ImportAsync()
    {
        try
        {
            return await js.InvokeAsync<IJSObjectReference>("import", path);
        }
        catch (Exception error) when (HasNoPage(error)) { return null; }
    }

    // InvalidOperationException is what Blazor throws for a script call while prerendering.
    private static bool HasNoPage(Exception error)
        => error is JSDisconnectedException or OperationCanceledException or ObjectDisposedException or InvalidOperationException;
}
