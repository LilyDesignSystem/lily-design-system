# StreamingText

Text that arrives in chunks, as an AI answer streams in, announced once to screen readers when complete.

- HTML tag: `<div role="status">`
- CSS class: `streaming-text`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="streaming-text"
  role="status"
  aria-live="polite"
  aria-atomic="true"
  aria-label="Assistant answer"
  aria-busy="true"
  data-streaming="true"
>
  The answer is arriv
</div>
<div
  class="streaming-text"
  id="streaming-text-done"
  role="status"
  aria-live="polite"
  aria-atomic="true"
  aria-label="Assistant answer"
>
  The answer has arrived in full.
</div>
```

## Keyboard

None

## Accessibility

a polite, atomic status region. While streaming the region is

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
