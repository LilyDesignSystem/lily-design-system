# ProductCard

A specialized card for displaying a product with image, title, price, and actions.

See `components/product-card/index.md` for canonical documentation.

## Parameters

- `Label`: string (optional) — accessible label set on `aria-label`
- `Name`, `Price` (formatted by the caller), `ImageUrl`, `ImageAlt`: the card's parts, rendered with a `Name`
- `CssClass`: string — extra CSS classes appended to `product-card`
- `ChildContent`: RenderFragment — component content
- `AdditionalAttributes`: catches unmatched HTML attributes

## Usage

```razor
<ProductCard>
    Content
</ProductCard>
```
