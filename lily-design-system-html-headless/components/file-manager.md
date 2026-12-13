# FileManager

A file browser for navigating and managing files.

- HTML tag: `<div>`
- CSS class: `file-manager`

## Usage

```html
<div
  class="file-manager"
  role="region"
  aria-label="Example"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<div
  class="file-manager"
  role="region"
  aria-label=""
>
  <!-- Consumer provides content -->
</div>

<script>
  // FileManager behavior
  (function () {
    "use strict";
    // FileManager: consumer implements interactive behavior
    document.querySelectorAll(".file-manager").forEach(function (el) {
      // Interactive behavior initialization
    });
  })();
</script>
```

## Keyboard

None (passive element)

## Accessibility

aria-label for accessible name
