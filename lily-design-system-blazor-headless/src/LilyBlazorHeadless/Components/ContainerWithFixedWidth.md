# ContainerWithFixedWidth

A centered content wrapper with a fixed max-width breakpoint.

See `components/container-with-fixed-width/index.md` for canonical documentation.

## Parameters

- `CssClass`: string — extra CSS classes appended to `container-with-fixed-width`
- `ChildContent`: RenderFragment — component content
- `MaxWidth`: string (default `1200px`) — `data-max-width` and `max-width`, centred with `margin-inline: auto`
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<ContainerWithFixedWidth>
    Content
</ContainerWithFixedWidth>
```
