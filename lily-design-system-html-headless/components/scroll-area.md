# ScrollArea

A scrollable container with custom scrollbar support.

- HTML tag: `<div>`
- CSS class: `scroll-area`

## Usage

```html
<div
  class="scroll-area"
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
  class="scroll-area"
  role="region"
  aria-label=""
>
  <!-- Consumer provides content -->
</div>

<script>
  // ScrollArea behavior
  (function () {
    "use strict";
    // ScrollArea: consumer implements interactive behavior
    document.querySelectorAll(".scroll-area").forEach(function (el) {
      // Interactive behavior initialization
    });
  })();
</script>
```

## Keyboard

None (passive element)

## Accessibility

role="region", aria-label for accessible name
