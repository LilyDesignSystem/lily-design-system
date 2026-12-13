# HoverCard

A card that appears on hover over a trigger element.

- HTML tag: `<div>`
- CSS class: `hover-card`

## Usage

```html
<div
  class="hover-card"
  role="tooltip"
  aria-label="Example"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<div
  class="hover-card"
  role="tooltip"
  popover="manual"
  aria-label=""
  data-open="false"
>
  <!-- Consumer provides content -->
</div>

<script>
  // HoverCard behavior
  (function () {
    "use strict";

    // HoverCard: consumer implements interactive behavior
    document.querySelectorAll(".hover-card").forEach(function (el) {
      // Interactive behavior initialization
    });
  })();
</script>
```

## Keyboard

None (passive element)

## Accessibility

aria-label for accessible name
