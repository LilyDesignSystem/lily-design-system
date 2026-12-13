# Resizable

A container that the user can resize by dragging.

- HTML tag: `<div>`
- CSS class: `resizable`

## Usage

```html
<div
  class="resizable"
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
  class="resizable"
  role="region"
  tabindex="0"
  aria-label=""
>
  <!-- Consumer provides content -->
</div>

<script>
  // Resizable behavior
  (function () {
    "use strict";
    // Resizable: consumer implements interactive behavior
    document.querySelectorAll(".resizable").forEach(function (el) {
      // Interactive behavior initialization
    });
  })();
</script>
```

## Keyboard

None (passive element)

## Accessibility

aria-label for accessible name
