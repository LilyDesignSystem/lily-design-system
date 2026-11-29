# AspectRatioContainer

A container that maintains a fixed aspect ratio.

See `components/aspect-ratio-container/index.md` for canonical documentation.

## Parameters

- `CssClass`: string — extra CSS classes appended to `aspect-ratio-container`
- `ChildContent`: RenderFragment — component content
- `Ratio`: double (default `1`) — the inline `aspect-ratio` and `data-aspect-ratio-container`
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<AspectRatioContainer>
    Content
</AspectRatioContainer>
```
