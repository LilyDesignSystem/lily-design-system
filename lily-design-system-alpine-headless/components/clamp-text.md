# ClampText

A text container that truncates content to a maximum number of lines.

- HTML tag: `<div>`
- CSS class: `clamp-text`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="clamp-text"
  data-lines="2"
  style="--clamp-text-lines: 2"
  role="group"
  aria-label=""
>
  <!-- Consumer provides text content; full text remains in DOM and accessible to screen readers -->
</div>
```

## Keyboard

None (passive element)

## Accessibility

aria-label optional; full text content remains in DOM for assistive technologies

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
