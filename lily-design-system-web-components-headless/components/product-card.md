# ProductCard

A specialized `<article>` card for displaying a product: an optional image, a header with the product name (`<h3>`) and pre-formatted price (`<p>`), followed by consumer-provided content (description, badges, actions).

- Element: `<lily-product-card>`

## Usage

From the Storybook story, `components/product-card.stories.ts`.

```html
<lily-product-card
  name="Wonder Widget"
  price="$19.99"
  image-url="https://placehold.co/200x200"
  image-alt="A photo of the Wonder Widget"
  ><p>A delightful widget for all occasions.</p>
  <button>Add to cart</button></lily-product-card
>
```

## Attributes

- `name` — REQUIRED. Product name, rendered in `<h3 class="product-card-name">` and used as the aria-label fallback.
- `price` — REQUIRED. Pre-formatted price text (no currency localization).
- `image-url`, `image-alt` — optional; renders an `<img class="product-card-image">`.
- `label` — optional; aria-label override, defaults to name.

## References

- `components/product-card/index.md` (canonical contract)
