# RangeInput

A slider input for selecting a value within a range using a native `<input type="range">`.

See `components/range-input/index.md` for canonical documentation.

## Parameters

Use `Label` or an associated visible label to name the control.
`Value` and `ValueChanged` support `@bind-Value`. The default value is 50.
The range runs from `Min` (0) to `Max` (100). `Step` defaults to 1 and falls back to 1 for nonpositive or nonfinite increments.
`CssClass` adds classes and `AdditionalAttributes` passes through native attributes such as `name`, `form` and `aria-valuetext`.

In interactive rendering, a form reset restores the first position on the current scale and updates the binding even when disabled.
A cancelled reset leaves the value alone. A newer edit takes precedence.

## Usage

```razor
<RangeInput Label="Volume" @bind-Value="volume" Max="200" Step="0.5" />

@code {
    private double volume = 12.5;
}
```
