# FileUpload

A drag-and-drop area for uploading files.

- HTML tag: `<div>`
- CSS class: `file-upload`

## Usage

```html
<div
  class="file-upload"
  aria-label="Example"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<div
  class="file-upload"
  data-file-count="0"
>
  <!-- Consumer provides content -->
</div>

<script>
  // FileUpload behavior
  (function () {
    "use strict";
    // FileUpload: consumer implements interactive behavior
    document.querySelectorAll(".file-upload").forEach(function (el) {
      // Interactive behavior initialization
    });
  })();
</script>
```

## Keyboard

None (passive element)

## Accessibility

none of its own: a `<div>` cannot take a name
