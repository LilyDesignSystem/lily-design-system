# Watermark

A decorative repeating overlay text or image marking a page.

- HTML tag: `<div>`
- CSS class: `watermark`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="watermark"
  data-rotate="-22"
  data-gap="100px"
>
  <!-- Decorative repeating overlay layer. aria-hidden so screen readers ignore it. -->
  <div
    class="watermark-overlay"
    aria-hidden="true"
    data-text=""
    data-image-url=""
  ></div>

  <!-- Consumer provides the page content rendered beneath the watermark -->
</div>
```

## Keyboard

None (purely decorative)

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
