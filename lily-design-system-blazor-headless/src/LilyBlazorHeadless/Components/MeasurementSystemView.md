# MeasurementSystemView

A read-only display of a measurement system.

See `components/measurement-system-view/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Value`: string — the value shown, in text only; `ChildContent` wins over it
- `CssClass`: string — extra CSS classes appended to `measurement-system-view`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<MeasurementSystemView>
    Content
</MeasurementSystemView>
```
