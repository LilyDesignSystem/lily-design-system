# ProductCard

A specialized card for displaying a product with image, title, price, and actions.

- HTML tag: `<article>`
- CSS class: `product-card`

## Markup

The markup to copy, as the package ships it.

```html
<article
  class="product-card"
  aria-label=""
>
  <!-- Optional product image (consumer provides src and alt) -->
  <img
    class="product-card-image"
    src=""
    alt=""
  />

  <!-- Required header with name and price -->
  <header class="product-card-header">
    <!-- Product name as a heading for the article landmark -->
    <h3 class="product-card-name">
      <!-- Consumer provides product name text -->
    </h3>
    <!-- Pre-formatted price text (consumer formats currency and locale) -->
    <p class="product-card-price">
      <!-- Consumer provides formatted price text -->
    </p>
  </header>

  <!-- Consumer provides additional content: description, ratings, actions, etc. -->
</article>
```

## Keyboard

None at the card level; nested links and buttons handle their own keyboard interaction

## Accessibility

`<article>` is a sectioning landmark; aria-label sets the accessible name (defaults to the product name)

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
