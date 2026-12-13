# Toast

A brief auto-dismissing notification message.

- HTML tag: `<div>`
- CSS class: `toast`

## Usage

```html
<div
  class="toast"
  role="status"
  aria-label="Example"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<div
  class="toast"
  aria-live="polite"
  role="status"
  aria-label=""
>
  <!-- Consumer provides content -->
</div>

<script>
  // Toast behavior
  (function () {
    "use strict";
    document.querySelectorAll(".toast").forEach(function (el) {
      el.setAttribute("aria-live", "polite");
    });
  })();
</script>
```

## Keyboard

None (passive element)

## Accessibility

role="status", aria-label for accessible name
