# Drawer

A panel that slides in from the edge of the screen.

- HTML tag: `<dialog>`
- CSS class: `drawer`

## Markup

The markup to copy, as the package ships it.

```html
<div x-data="lilyModalSurface(false)">
  <button
    class="drawer-trigger"
    x-bind="trigger"
    aria-controls="drawer-1"
  >
    <!-- Consumer provides trigger label -->
  </button>
  <dialog
    class="drawer"
    id="drawer-1"
    aria-label=""
    tabindex="-1"
    data-side="right"
    x-bind="surface"
  >
    <!-- Consumer provides content -->
    <button
      class="drawer-close"
      x-bind="closer"
    >
      <!-- Consumer provides close label -->
    </button>
  </dialog>
</div>
```

## Keyboard

focus moves in on open; Tab stays inside (showModal()); Escape or the native cancel event closes and returns focus to the trigger

## Accessibility

native `<dialog>` opened with showModal() (open-attribute fallback where it is missing); aria-label names it; aria-modal="true" (true: the page behind is inert); tabindex -1 so it can take focus; data-side is for consumer CSS

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
