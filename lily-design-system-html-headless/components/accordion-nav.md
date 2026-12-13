# AccordionNav

A navigation container for collapsible accordion information.

- HTML tag: `<nav>`
- CSS class: `accordion-nav`

## Usage

```html
<nav
  class="accordion-nav"
  aria-label="Example"
>
  ...
</nav>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<nav
  class="accordion-nav"
  aria-label=""
>
  <!-- Consumer provides navigation list -->
</nav>

<script>
  // AccordionNav behavior
  (function () {
    "use strict";
    // AccordionNav: consumer implements interactive behavior
    document.querySelectorAll(".accordion-nav").forEach(function (el) {
      // Interactive behavior initialization
    });
  })();
</script>
```

## Keyboard

None (passive element)

## Accessibility

Implicit navigation role, aria-label for accessible name
