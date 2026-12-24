using Microsoft.JSInterop;

namespace LilyBlazorHeadless.Components;

/// <summary>
/// JavaScript calls that a dropped circuit does not turn into errors. Under Blazor Server the browser can go at any time (a
/// closed tab, a lost connection), and every call after that throws <see cref="JSDisconnectedException"/>: there is no page left
/// to update, so it is ignored. Any other failure, such as an error in the script, still reaches the app. A script that was
/// never loaded, because the circuit went first, is null here, and calling it does nothing (tasks.md P99-T12).
/// </summary>
internal static class ScriptCalls
{
    /// <summary>Loads an ES module; null when the circuit has gone.</summary>
    public static async Task<IJSObjectReference?> ImportAsync(this IJSRuntime js, string path)
    {
        try
        {
            return await js.InvokeAsync<IJSObjectReference>("import", path);
        }
        catch (JSDisconnectedException) { return null; }
    }

    /// <summary>Calls a function that returns a value; the type's default when the circuit has gone.</summary>
    public static async Task<T?> CallAsync<T>(this IJSObjectReference? script, string name, params object?[] args)
    {
        if (script is null) return default;
        try
        {
            return await script.InvokeAsync<T>(name, args);
        }
        catch (JSDisconnectedException) { return default; }
    }

    /// <summary>Calls a function for its effect.</summary>
    public static async Task CallVoidAsync(this IJSObjectReference? script, string name, params object?[] args)
    {
        if (script is null) return;
        try
        {
            await script.InvokeVoidAsync(name, args);
        }
        catch (JSDisconnectedException) { }
    }

    /// <summary>Lets a module or a handle go.</summary>
    public static async Task ReleaseAsync(this IJSObjectReference? script)
    {
        if (script is null) return;
        try
        {
            await script.DisposeAsync();
        }
        catch (JSDisconnectedException) { }
    }

    /// <summary>Calls a handle's last function (<c>dispose</c>, <c>close</c>, <c>stop</c>) and lets the handle go.</summary>
    public static async Task DetachAsync(this IJSObjectReference? handle, string name, params object?[] args)
    {
        if (handle is null) return;
        try
        {
            await handle.InvokeVoidAsync(name, args);
            await handle.DisposeAsync();
        }
        catch (JSDisconnectedException) { }
    }
}
