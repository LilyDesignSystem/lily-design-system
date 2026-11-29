# Byline

An author attribution with publish and update timestamps.

See `components/byline/index.md` for canonical documentation.

## Parameters

- `CssClass`: string — extra CSS classes appended to `byline`
- `ChildContent`: RenderFragment — component content
- `Published`, `Updated`: RenderFragment — `span.byline-published` and `span.byline-updated` after `span.byline-authors` (the children)
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<Byline>
    Content
</Byline>
```
