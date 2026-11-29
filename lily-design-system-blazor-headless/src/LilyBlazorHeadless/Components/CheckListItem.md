# CheckListItem

One check list item component with a checkbox.

See `components/check-list-item/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Checked` (bool?), `Disabled`: when `Checked` is set, the item is a label holding a checkbox and the children
- `CssClass`: string — extra CSS classes appended to `check-list-item`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<CheckListItem>
    Content
</CheckListItem>
```
