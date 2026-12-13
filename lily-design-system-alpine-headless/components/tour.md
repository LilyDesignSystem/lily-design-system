# Tour

A tour guide, such as for sightseeing, or pathways, or demonstrations, etc.

- HTML tag: `<div>`
- CSS class: `tour`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="tour"
  aria-label=""
  x-data="lilyTour(0)"
  x-bind="root"
>
  <ol class="tour-list">
    <li
      class="tour-list-item"
      x-bind="item(0)"
    >
      <!-- Consumer provides step content -->
    </li>
    <li
      class="tour-list-item"
      x-bind="item(1)"
    >
      <!-- Consumer provides step content -->
    </li>
    <li
      class="tour-list-item"
      x-bind="item(2)"
    >
      <!-- Consumer provides step content -->
    </li>
  </ol>
  <button
    class="tour-previous"
    aria-label=""
    x-bind="previous"
  >
    <!-- Consumer provides label -->
  </button>
  <button
    class="tour-next"
    aria-label=""
    x-bind="next"
  >
    <!-- Consumer provides label -->
  </button>
  <button
    class="tour-close"
    aria-label=""
    x-bind="close"
  >
    <!-- Consumer provides label -->
  </button>
</div>
```

## Keyboard

Tab to previous, next and close; Escape ends the tour

## Accessibility

a non-modal role="dialog" (no aria-modal) with tabindex -1; aria-label names the tour; each step is a list item, with no role or role description, so the ol keeps its items (tasks.md P25-T7); the current step has aria-current="step", the others are hidden and aria-hidden

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
