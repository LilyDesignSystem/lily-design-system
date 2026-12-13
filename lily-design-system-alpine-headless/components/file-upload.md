# FileUpload

A drag-and-drop area for uploading files.

- HTML tag: `<div>`
- CSS class: `file-upload`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="file-upload"
  x-data="lilyFileUpload()"
>
  <button
    class="file-upload-button"
    aria-label=""
    x-bind="trigger"
  >
    <!-- Consumer provides button text -->
  </button>
  <input
    class="file-upload-input"
    hidden
    aria-hidden="true"
    tabindex="-1"
    x-bind="input"
  />
  <span
    class="file-upload-status"
    data-file-count="0"
    x-bind="status"
  ></span>
</div>
```

## Keyboard

Enter or Space on the button opens the file chooser

## Accessibility

aria-label on the button; the status is aria-live="polite" and carries data-file-count

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
