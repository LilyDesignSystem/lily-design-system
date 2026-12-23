# Badge

A small label for counts, statuses, or categories.

- HTML tag: `<span>`
- CSS class: `badge`

## Markup

The markup to copy, as the package ships it.

```html
<span
  class="badge"
  data-type="default"
>
  <!-- Consumer provides text content -->
</span>
```

## Keyboard

None (passive element)

## Accessibility

Use plain text for a static label. A static count needs context, such as `role="img" aria-label="3 unread messages"`. Add `role="status"` for live updates.

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
