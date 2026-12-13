# LightboxDialog

A modal dialog that shows one picture at full size, with a close button and optional previous and next buttons for a gallery.

- HTML tag: `<dialog>`
- CSS class: `lightbox-dialog`

## Markup

The markup to copy, as the package ships it.

```html
<dialog
  class="lightbox-dialog"
  aria-label="Harbour at dawn, photo 1 of 3"
  aria-modal="true"
  tabindex="-1"
  x-data="lilyLightboxDialog()"
  open
>
  <button
    type="button"
    class="lightbox-dialog-close"
  >
    Close
  </button>
  <figure class="lightbox-dialog-figure"><p>The picture goes here.</p></figure>
  <button
    type="button"
    class="lightbox-dialog-previous"
  >
    Previous photo
  </button>
  <button
    type="button"
    class="lightbox-dialog-next"
  >
    Next photo
  </button>
</dialog>
```

## Keyboard

open it with show() or command="show-modal"; Tab stays inside; Escape or the close button closes it; ArrowLeft and ArrowRight are previous and next, swapped in right-to-left

## Accessibility

a native `<dialog>` opened with showModal(), aria-modal="true", named by aria-label; the close button first

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
