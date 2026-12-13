# Dialog

A modal or non-modal dialog window.

- HTML tag: `<dialog>`
- CSS class: `dialog`

## Markup

The markup to copy, as the package ships it.

```html
<div x-data="lilyDialog(false)">
  <button
    class="dialog-trigger"
    x-bind="trigger"
  >
    <!-- Consumer provides trigger content -->
  </button>
  <dialog
    class="dialog"
    aria-label=""
    x-bind="dialog"
  >
    <!-- Consumer provides dialog content -->
    <button
      class="dialog-close"
      x-bind="closer"
    >
      <!-- Consumer provides label -->
    </button>
  </dialog>
</div>
```

## Keyboard

Tab cycles focus inside, Escape closes

## Accessibility

native `<dialog>` opened with showModal(); aria-label names it; aria-modal="true"

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
