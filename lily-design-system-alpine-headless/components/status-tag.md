# StatusTag

A tag showing the current status of a task.

- HTML tag: `<span>`
- CSS class: `status-tag`

## Markup

The markup to copy, as the package ships it.

```html
<span
  class="status-tag"
  data-type="default"
>
  <!-- Consumer provides content -->
</span>
```

## Keyboard

none; not interactive, and any interactive children handle their own keys

## Accessibility

static, not a live region; hidden text in a screen-reader-span, because a span cannot take a name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
