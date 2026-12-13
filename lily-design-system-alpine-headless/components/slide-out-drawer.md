# SlideOutDrawer

A drawer that slides out from the side of the page.

- HTML tag: `<dialog>`
- CSS class: `slide-out-drawer`

## Markup

The markup to copy, as the package ships it.

```html
<div x-data="lilyModalSurface(false)">
  <button
    class="slide-out-drawer-trigger"
    x-bind="trigger"
    aria-controls="slide-out-drawer-1"
  >
    <!-- Consumer provides trigger label -->
  </button>
  <dialog
    class="slide-out-drawer"
    id="slide-out-drawer-1"
    aria-label=""
    tabindex="-1"
    data-side="right"
    x-bind="surface"
  >
    <!-- Consumer provides content -->
    <button
      class="slide-out-drawer-close"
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
