# Masonry

A masonry layout container for variable-height items.

See `components/masonry/index.md` for canonical documentation.

## Parameters

- `CssClass`: string — extra CSS classes appended to `masonry`
- `ChildContent`: RenderFragment — component content
- `Gap`: string (default `1rem`) — the column gap, with `Columns` written as `column-count`
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<Masonry>
    Content
</Masonry>
```
