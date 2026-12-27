# Expander

A control that expands to reveal more content.

- HTML tag: `<div>`
- CSS class: `expander`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="expander"
  x-data="lilyCollapsible(false)"
  x-bind="root"
  role="group"
  aria-label=""
>
  <button
    class="expander-trigger"
    data-trigger
    x-bind="trigger"
    aria-controls="expander-content-1"
  >
    <!-- Consumer provides trigger label -->
  </button>
  <div
    class="expander-content"
    data-content
    id="expander-content-1"
    x-bind="content"
  >
    <!-- Consumer provides content -->
  </div>
</div>
```

## Keyboard

Tab to the trigger, Enter or Space to expand and collapse

## Accessibility

aria-expanded on the [data-trigger]; the [data-content] is hidden while collapsed

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
