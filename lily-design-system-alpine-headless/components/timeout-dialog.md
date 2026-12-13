# TimeoutDialog

A modal dialog warning users before session timeout.

- HTML tag: `<dialog>`
- CSS class: `timeout-dialog`

## Markup

The markup to copy, as the package ships it.

```html
<dialog
  class="timeout-dialog"
  role="alertdialog"
  aria-modal="true"
  aria-label=""
>
  <!-- Consumer provides content -->
</dialog>
```

## Keyboard

Tab cycles focus within the dialog (showModal()); Escape closes it unless the consumer prevents cancel

## Accessibility

role="alertdialog" (the warning needs a response), aria-label for the accessible name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
