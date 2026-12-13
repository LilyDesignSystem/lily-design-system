# SegmentGroup

A group of mutually exclusive segment options.

- HTML tag: `<div>`
- CSS class: `segment-group`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="segment-group"
  role="radiogroup"
  aria-label=""
  x-data="lilySegmentGroup('one')"
  x-bind="group"
>
  <button
    class="segment-group-item"
    x-bind="segment('one')"
  >
    <!-- Consumer provides label -->
  </button>
  <button
    class="segment-group-item"
    x-bind="segment('two')"
  >
    <!-- Consumer provides label -->
  </button>
  <button
    class="segment-group-item"
    x-bind="segment('three')"
  >
    <!-- Consumer provides label -->
  </button>
</div>
```

## Keyboard

ArrowLeft/ArrowRight (and Up/Down) move focus and select, wrapping; Home/End jump; Tab leaves the group

## Accessibility

role="radiogroup" with aria-label; segments are role="radio" buttons with aria-checked and roving tabindex

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
