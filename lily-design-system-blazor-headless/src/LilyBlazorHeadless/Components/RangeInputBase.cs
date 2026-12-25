using System.Globalization;
using Microsoft.AspNetCore.Components;
using Microsoft.JSInterop;

namespace LilyBlazorHeadless.Components;

/// <summary>
/// Native range binding shared by Slider, RangeInput and AngleSliderRangeInput.
/// A form reset changes the native position without raising an input event.
/// </summary>
public abstract class RangeInputBase : ComponentBase, IAsyncDisposable
{
    [Inject] private IJSRuntime JS { get; set; } = default!;

    [Parameter] public double Value { get; set; }
    [Parameter] public EventCallback<double> ValueChanged { get; set; }
    [Parameter] public double Min { get; set; }
    [Parameter] public double Max { get; set; }
    [Parameter] public double Step { get; set; } = 1;
    [Parameter(CaptureUnmatchedValues = true)] public Dictionary<string, object>? AdditionalAttributes { get; set; }

    private readonly double _defaultMax;
    protected RangeInputBase(double value = 50, double max = 100)
    {
        Value = value;
        Max = _defaultMax = max;
    }

    protected static string Number(double value) => value.ToString(CultureInfo.InvariantCulture);
    protected double Lower => double.IsFinite(Min) ? Min : 0;
    protected double Upper => Math.Max(Lower, double.IsFinite(Max) ? Max : _defaultMax);
    protected double Increment => double.IsFinite(Step) && Step > 0 ? Step : 1;
    protected double Position => Normalize(Value);
    protected virtual double Normalize(double value) =>
        double.IsFinite(value) ? Math.Clamp(value, Lower, Upper) : Lower / 2 + Upper / 2;

    protected virtual bool IsDisabled =>
        AdditionalAttributes?.TryGetValue("disabled", out var disabled) == true && disabled is not (null or false);

    protected async Task SetValueAsync(double value)
    {
        if (_disposed || IsDisabled) return;
        Value = Normalize(value);
        await ValueChanged.InvokeAsync(Value);
    }

    protected ElementReference Field;
    private double _initial;
    private IJSObjectReference? _module;
    private IJSObjectReference? _handle;
    private DotNetObjectReference<RangeInputBase>? _self;
    private bool _disposed;

    protected override void OnInitialized() => _initial = Position;

    protected override async Task OnAfterRenderAsync(bool firstRender)
    {
        if (!firstRender) return;
        var module = await JS.ImportAsync(SwitchButton.FormResetModulePath);
        if (_disposed || module is null)
        {
            await module.ReleaseAsync();
            return;
        }

        var self = DotNetObjectReference.Create(this);
        IJSObjectReference? handle = null;
        try
        {
            handle = await module.CallAsync<IJSObjectReference>("attachRangeReset", Field, _initial, self, nameof(OnFormReset));
            if (_disposed || handle is null) return;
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

    /// <summary>The native control restores a position on its current scale even when disabled.</summary>
    [JSInvokable]
    public async Task OnFormReset(double position)
    {
        if (_disposed) return;
        var restored = Normalize(position);
        if (Value == restored) return;
        Value = restored;
        await ValueChanged.InvokeAsync(Value);
        if (!_disposed) StateHasChanged();
    }

    public async ValueTask DisposeAsync()
    {
        if (_disposed) return;
        _disposed = true;
        await _handle.DetachAsync("dispose");
        await _module.ReleaseAsync();
        _self?.Dispose();
        GC.SuppressFinalize(this);
    }
}
