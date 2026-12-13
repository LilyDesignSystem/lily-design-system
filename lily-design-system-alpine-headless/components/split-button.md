# SplitButton

A button with a primary action and a dropdown for related actions.

- HTML tag: `<div>`
- CSS class: `split-button`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="split-button"
  role="group"
  aria-label=""
  x-data="lilyDropdownMenu(false)"
  x-bind="root"
>
  <button
    class="split-button-primary"
    type="button"
  >
    <!-- Consumer provides primary label -->
  </button>
  <button
    class="split-button-menu-trigger"
    x-bind="trigger"
    aria-label=""
    aria-controls="split-button-menu-1"
    command="toggle-popover"
    commandfor="split-button-menu-1"
    popovertarget="split-button-menu-1"
  >
    <!-- Consumer optionally provides a chevron icon -->
  </button>
  <div
    class="split-button-menu"
    id="split-button-menu-1"
    aria-label=""
    popover="auto"
    x-bind="menu"
  >
    <button
      class="split-button-menu-item"
      x-bind="item"
    >
      <!-- Consumer provides label -->
    </button>
    <button
      class="split-button-menu-item"
      x-bind="item"
    >
      <!-- Consumer provides label -->
    </button>
  </div>
</div>
```

## Keyboard

Tab: primary then trigger; the trigger behaves as a dropdown-menu trigger

## Accessibility

role="group" with aria-label; menu trigger: aria-haspopup="menu", aria-expanded, its own aria-label

## Popover API

the menu is popover="auto" and the trigger names it with command="toggle-popover" commandfor (and popovertarget), so it opens, and closes on Escape and on a click outside, even before Alpine starts

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
