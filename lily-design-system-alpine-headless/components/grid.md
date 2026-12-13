# Grid

A CSS grid layout container with configurable columns and gap.

- HTML tag: `<div>`
- CSS class: `grid`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="grid"
  data-columns="12"
  style="display: grid; grid-template-columns: repeat(12, minmax(0, 1fr)); gap: 1rem"
>
  <!-- Consumer provides grid items -->
</div>
```

## Keyboard

None (passive element)

## Accessibility

None — purely structural layout container

## Fluid mode

for as many columns as fit, each at least W wide, use grid-template-columns: repeat(auto-fit, minmax(min(W, 100%), 1fr)); with data-min-column-width="W" (e.g. 12rem). It replaces the column count.

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
