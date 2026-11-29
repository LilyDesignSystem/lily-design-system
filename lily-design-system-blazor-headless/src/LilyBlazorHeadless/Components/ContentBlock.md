# ContentBlock

A content width constraint container with named column widths.

See `components/content-block/index.md` for canonical documentation.

## Parameters

- `CssClass`: string — extra CSS classes appended to `content-block`
- `ChildContent`: RenderFragment — component content
- `Width`: string (default `normal`) — the column width token, as `data-width`
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<ContentBlock>
    Content
</ContentBlock>
```
