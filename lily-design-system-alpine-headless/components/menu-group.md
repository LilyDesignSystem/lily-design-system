# MenuGroup

A labeled section of menu items within a menu.

- HTML tag: `<div with role="group">`
- CSS class: `menu-group`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="menu-group"
  role="group"
  aria-label=""
>
  <div
    class="menu-group-heading"
    aria-hidden="true"
  ></div>
  <!-- Consumer inserts menu-item children here -->
</div>
```

## Keyboard

None directly; menu-item children handle navigation in the parent menu.

## Accessibility

role="group" with required aria-label; the visible heading is

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
