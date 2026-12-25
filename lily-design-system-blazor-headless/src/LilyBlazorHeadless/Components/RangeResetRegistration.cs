using Microsoft.JSInterop;

namespace LilyBlazorHeadless.Components;

/// <summary>Owns a range reset listener, including when its component leaves during either interop call.</summary>
internal sealed class RangeResetRegistration<T> : IAsyncDisposable where T : class
{
    private IJSObjectReference? _module;
    private IJSObjectReference? _handle;
    private DotNetObjectReference<T>? _self;
    public bool Disposed { get; private set; }

    public async Task AttachAsync(IJSRuntime js, T component, string attach, string callback, params object[] args)
    {
        var module = await js.ImportAsync(SwitchButton.FormResetModulePath);
        if (Disposed || module is null)
        {
            await module.ReleaseAsync();
            return;
        }

        var self = DotNetObjectReference.Create(component);
        IJSObjectReference? handle = null;
        try
        {
            handle = await module.CallAsync<IJSObjectReference>(attach, [.. args, self, callback]);
            if (Disposed || handle is null) return;
            _module = module;
            _handle = handle;
            _self = self;
        }
        finally
        {
            if (_self is null)
            {
                self.Dispose();
                await handle.DetachAsync("dispose");
                await module.ReleaseAsync();
            }
        }
    }

    public async ValueTask DisposeAsync()
    {
        if (Disposed) return;
        Disposed = true;
        await _handle.DetachAsync("dispose");
        await _module.ReleaseAsync();
        _self?.Dispose();
    }
}
