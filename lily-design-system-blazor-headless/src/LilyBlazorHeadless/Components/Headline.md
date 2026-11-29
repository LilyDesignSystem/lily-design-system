# Headline

A page headline with heading, subtitle, and byline area.

See `components/headline/index.md` for canonical documentation.

## Parameters

- `CssClass`: string — extra CSS classes appended to `headline`
- `ChildContent`: RenderFragment — component content
- `Level`: int? (1 to 6) — wraps the children in `h{Level}.headline-heading`; unset, the children are written as they are
- `Subtitle`, `Byline`: RenderFragment — `div.headline-subtitle` and `div.headline-byline`
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<Headline>
    Content
</Headline>
```
