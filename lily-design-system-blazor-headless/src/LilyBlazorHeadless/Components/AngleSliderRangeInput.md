# AngleSliderRangeInput

A range input for selecting an angle in degrees.

See `components/angle-slider-range-input/index.md` for canonical documentation.

## Parameters

Use `Label` or an associated visible label to name the control.
`Value` and `ValueChanged` support `@bind-Value`. The default range goes from `Min` (0) to `Max` (360) in increments of `Step` (1).
The displayed value and `aria-valuetext` use the nearest available step. `ValueTextSuffix` defaults to the degree symbol.
`CssClass` adds classes and `AdditionalAttributes` passes through native attributes such as `name`, `form` and `disabled`.

In interactive rendering, a form reset restores the first position within the current limits and updates the binding and spoken angle.
A cancelled reset leaves the angle alone. A newer edit takes precedence.

## Usage

```razor
<AngleSliderRangeInput Label="Rotation" @bind-Value="rotation" Step="15" />

@code {
    private double rotation = 90;
}
```
