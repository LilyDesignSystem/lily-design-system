# DropdownMenu

A menu that opens below a trigger button.

- HTML tag: `<div>`
- CSS class: `dropdown-menu`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="dropdown-menu"
  x-data="lilyDropdownMenu(false)"
  x-bind="root"
>
  <button
    class="dropdown-menu-trigger"
    x-bind="trigger"
    aria-controls="dropdown-menu-1"
    command="toggle-popover"
    commandfor="dropdown-menu-1"
    popovertarget="dropdown-menu-1"
  >
    <!-- Consumer provides trigger label -->
  </button>
  <div
    class="dropdown-menu-popup"
    id="dropdown-menu-1"
    aria-label=""
    popover="auto"
    x-bind="menu"
  >
    <button
      class="dropdown-menu-item"
      x-bind="item"
    >
      <!-- Consumer provides label -->
    </button>
    <button
      class="dropdown-menu-item"
      x-bind="item"
    >
      <!-- Consumer provides label -->
    </button>
    <button
      class="dropdown-menu-item"
      x-bind="item"
    >
      <!-- Consumer provides label -->
    </button>
  </div>
</div>
```

## Keyboard

Enter/Space/ArrowDown open, arrows move, Escape closes

## Accessibility

trigger: aria-haspopup="menu" + aria-expanded; popup: role="menu"; items: role="menuitem"

## First focus

`data-initial-focus="first"` on the popup opens it on its first item though a later one is checked, for actions followed by a group of choices (tasks.md P85-T8).

## Popover API

the popup is popover="auto" and the trigger names it with command="toggle-popover" commandfor (and popovertarget), so it opens, and closes on Escape and on a click outside, even before Alpine starts

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
