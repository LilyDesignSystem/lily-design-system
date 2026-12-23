# Badge

A static badge uses plain text. A nonblank label gives a static count `role="img"` and an accessible name, such as “3 unread messages”. Set `Live` to announce changes through `role="status"`. A blank label leaves the visible text available.

See `components/badge/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `CssClass`: string — extra CSS classes appended to `badge`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<Badge>
    Content
</Badge>
```
