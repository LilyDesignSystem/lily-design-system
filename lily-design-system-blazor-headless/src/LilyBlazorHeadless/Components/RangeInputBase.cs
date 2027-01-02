using System.Globalization;
using System.Linq.Expressions;
using Microsoft.AspNetCore.Components;
using Microsoft.AspNetCore.Components.Forms;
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
    [CascadingParameter] private EditContext? EditContext { get; set; }
    [Parameter] public EventCallback<double> ValueChanged { get; set; }
    /// <summary>Names the bound field, so an EditForm hears of a change; @bind-Value sets it.</summary>
    [Parameter] public Expression<Func<double>>? ValueExpression { get; set; }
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
        if (_reset.Disposed || IsDisabled) return;
        Value = Normalize(value);
        await ValueChanged.InvokeAsync(Value);
        EditContext.NotifyField(ValueExpression);
    }

    protected ElementReference Field;
    private double _initial;
    private readonly RangeResetRegistration<RangeInputBase> _reset = new();

    protected override void OnInitialized() => _initial = Position;

    protected override Task OnAfterRenderAsync(bool firstRender) => firstRender
        ? _reset.AttachAsync(JS, this, "attachRangeReset", nameof(OnFormReset), Field, _initial)
        : Task.CompletedTask;

    /// <summary>The native control restores a position on its current scale even when disabled.</summary>
    [JSInvokable]
    public async Task OnFormReset(double position)
    {
        if (_reset.Disposed) return;
        var restored = Normalize(position);
        if (Value == restored) return;
        Value = restored;
        await ValueChanged.InvokeAsync(Value);
        EditContext.NotifyField(ValueExpression);
        if (!_reset.Disposed) StateHasChanged();
    }

    public async ValueTask DisposeAsync()
    {
        await _reset.DisposeAsync();
        GC.SuppressFinalize(this);
    }
}
