# ProductCard

A headless specialized card for displaying a product. Renders a semantic `<article>` with optional image, a header containing the product name and pre-formatted price, then any additional consumer content (description, actions) as children. Pre-formatted price is required so the consumer retains control over locale-specific currency formatting.

## Props

- `class` — string, optional. CSS class name.
- `name` — string, required. Product name.
- `price` — string, required. Pre-formatted price text.
- `imageUrl` — string, optional. Product image src.
- `imageAlt` — string, optional. Product image alt text.
- `label` — string, optional. aria-label override (defaults to name).
- `children` — JSX.Element, optional. Additional content (description, actions).
- `...restProps` — additional HTML attributes spread onto the `<article>`.

## Usage

```tsx
<ProductCard
  name="Lamp"
  price="$49.00"
  imageUrl="/lamp.jpg"
  imageAlt="Lamp"
/>
```

```tsx
<ProductCard
  name="Reading Lamp"
  price="$49.00"
  imageUrl="/lamp.jpg"
  imageAlt="Brass reading lamp on a desk"
>
  <p>Adjustable brass reading lamp.</p>
  <button>Add to cart</button>
</ProductCard>
```

## Keyboard

- None at the card level; child controls handle their own.

## Accessibility

- Semantic `<article>` landmark
- aria-label set from `label` or fallback to `name`
- Hook classes: product-card-image, product-card-header, product-card-name, product-card-price

## Internationalization

- All text consumer-supplied; price already formatted for locale

## References

- HTML `<article>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/article
