# RedOrangeYellowGreenBlueView

A read-only display of a five-level color status.

See `components/red-orange-yellow-green-blue-view/index.md` for canonical documentation.

## Parameters

- `Label`: string (required) — accessible label set on `aria-label`
- `Value`: string — the value shown, in text only; `ChildContent` wins over it
- `CssClass`: string — extra CSS classes appended to `red-orange-yellow-green-blue-view`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<RedOrangeYellowGreenBlueView Label="...">
    Content
</RedOrangeYellowGreenBlueView>
```
