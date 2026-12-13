# Draft

An early preliminary version of content such as an article, email, report, etc.

- HTML tag: `<div>`
- CSS class: `draft`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="draft"
  role="group"
  aria-label=""
  data-status=""
>
  <!-- Consumer provides content -->
</div>
```

## Keyboard

None (passive element)

## Accessibility

role="group" with aria-label; drop both when the content needs no name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
