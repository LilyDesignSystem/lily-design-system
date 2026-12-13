# Popover

A floating content box anchored to a trigger element.

- HTML tag: `<div>`
- CSS class: `popover`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="popover"
  x-data="lilyPopover(false)"
  x-bind="root"
  aria-label=""
>
  <button
    class="popover-trigger"
    x-bind="trigger"
    aria-controls="popover-panel-1"
    command="toggle-popover"
    commandfor="popover-panel-1"
    popovertarget="popover-panel-1"
  >
    <!-- Consumer provides trigger content -->
  </button>
  <div
    class="popover-panel"
    id="popover-panel-1"
    role="dialog"
    aria-label=""
    popover="auto"
    x-bind="panel"
  >
    <!-- Consumer provides content -->
  </div>
</div>
```

## Keyboard

Tab to the trigger, Enter or Space to open, Escape to close and return focus

## Accessibility

aria-haspopup="dialog" and aria-expanded on the trigger; the panel is role="dialog"

## Popover API

the panel is popover="auto" and the trigger names it with command="toggle-popover" commandfor (and popovertarget), so it opens, and closes on Escape and on a click outside, even before Alpine starts

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
