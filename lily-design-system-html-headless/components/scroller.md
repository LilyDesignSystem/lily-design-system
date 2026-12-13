# Scroller

A scrollytelling container.

- HTML tag: `<div>`
- CSS class: `scroller`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="scroller"
  role="group"
  aria-label=""
  data-offset="0.5"
>
  <div
    class="scroller-background"
    aria-live="polite"
  >
    <!-- Consumer provides sticky background -->
  </div>
  <div
    class="scroller-foreground scroller-base"
    data-offset="0.5"
  >
    <!-- Consumer provides step children -->
  </div>
</div>
```

## Keyboard

None (passive element)

## Accessibility

role="group" with aria-label; drop both when the content needs no name
