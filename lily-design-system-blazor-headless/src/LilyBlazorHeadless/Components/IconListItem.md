# IconListItem

One item in an icon list with a leading icon slot.

See `components/icon-list-item/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Icon`: RenderFragment — a decorative icon, with the children in `span.icon-list-item-text`
- `CssClass`: string — extra CSS classes appended to `icon-list-item`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<IconListItem>
    Content
</IconListItem>
```
