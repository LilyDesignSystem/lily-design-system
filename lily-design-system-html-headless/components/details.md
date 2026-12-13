# Details

A disclosure widget that shows and hides content.

- HTML tag: `<details>`
- CSS class: `details`

## Usage

```html
<details
  class="details"
  aria-label="Example"
>
  ...
</details>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<details
  class="details"
  aria-label=""
>
  <!-- Consumer provides content -->
</details>

<script>
  // Details behavior
  (function () {
    "use strict";
    // Details: consumer implements interactive behavior
    document.querySelectorAll(".details").forEach(function (el) {
      // Interactive behavior initialization
    });
  })();
</script>
```

## Keyboard

None (passive element)

## Accessibility

aria-label for accessible name
