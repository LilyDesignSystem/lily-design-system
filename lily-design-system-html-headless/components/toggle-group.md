# ToggleGroup

A group of toggle buttons for selecting options.

- HTML tag: `<div>`
- CSS class: `toggle-group`

## Usage

```html
<div
  class="toggle-group"
  role="group"
  aria-label="Example"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<div
  class="toggle-group"
  role="group"
  aria-label=""
>
  <!-- Consumer provides content -->
</div>

<script>
  // ToggleGroup behavior
  (function () {
    "use strict";
    // ToggleGroup: consumer implements interactive behavior
    document.querySelectorAll(".toggle-group").forEach(function (el) {
      // Interactive behavior initialization
    });
  })();
</script>
```

## Keyboard

None (passive element)

## Accessibility

role="group", aria-label for accessible name
