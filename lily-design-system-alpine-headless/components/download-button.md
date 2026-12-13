# DownloadButton

A download link styled as a button, with optional file size and format metadata.

- HTML tag: `<a>`
- CSS class: `download-button`

## Markup

The markup to copy, as the package ships it.

```html
<a
  class="download-button"
  href="#"
  aria-label=""
  data-file-size=""
  data-file-format=""
  download
>
  <!-- Consumer provides button content (defaults to label if omitted) -->
</a>
```

## Keyboard

Tab to focus, Enter to activate (native `<a>` behavior)

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
