# TreeNav

A hierarchical navigation with expandable branches.

- HTML tag: `<nav>`
- CSS class: `tree-nav`

## Usage

```html
<nav
  class="tree-nav"
  aria-label="Example"
>
  ...
</nav>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<nav
  class="tree-nav"
  aria-label=""
>
  <!-- Consumer provides navigation list -->
</nav>

<script>
  // TreeNav behavior
  (function () {
    "use strict";
    // TreeNav: consumer implements interactive behavior
    document.querySelectorAll(".tree-nav").forEach(function (el) {
      // Interactive behavior initialization
    });
  })();
</script>
```

## Keyboard

Arrow Up/Down to navigate, Arrow Right to expand, Arrow Left to collapse, Enter to select

## Accessibility

Implicit navigation role, aria-label for accessible name
