# DateTimeView

A read-only display of a formatted date and time.

- HTML tag: `<time>`
- CSS class: `date-time-view`

## Markup

The markup to copy, as the package ships it.

```html
<time
  class="date-time-view"
  datetime=""
  aria-label=""
>
  <!-- Consumer provides display text (already formatted/localized) -->
</time>
```

## Keyboard

None (passive element)

## Accessibility

implicit `<time>` semantics; the datetime attribute provides a machine-readable ISO 8601 value; aria-label optional for an override

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
