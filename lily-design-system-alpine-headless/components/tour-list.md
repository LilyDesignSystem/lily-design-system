# TourList

An ordered list of tour guide steps.

- HTML tag: `<ol>`
- CSS class: `tour-list`

## Markup

The markup to copy, as the package ships it.

```html
<ol
  class="tour-list"
  aria-label=""
  x-data="lilyTourList(true)"
  x-bind="list"
>
  <!-- Consumer provides tour-list-item steps; it hears lily:close -->
</ol>
```

## Keyboard

Escape closes the tour (sets active to false)

## Accessibility

an `<ol>` (a list, not a dialog) with aria-label; tabindex -1 so it can take focus; hidden while inactive

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
