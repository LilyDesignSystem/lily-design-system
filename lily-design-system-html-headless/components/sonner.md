# Sonner

A toast notification manager.

- HTML tag: `<div>`
- CSS class: `sonner`

## Usage

```html
<div
  class="sonner"
  role="region"
  aria-live="polite"
  aria-label="Example"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<div
  class="sonner"
  aria-live="polite"
  role="region"
  aria-label=""
>
  <!-- Consumer provides content -->
</div>

<script>
  // Sonner behavior
  (function () {
    "use strict";
    document.querySelectorAll(".sonner").forEach(function (el) {
      el.setAttribute("aria-live", "polite");
    });
  })();
</script>
```

## Keyboard

None (passive element)

## Accessibility

role="region" with aria-label, and aria-live="polite" for its toasts
