# Expander

A control that expands to reveal more content.

- HTML tag: `<div>`
- CSS class: `expander`, with `expander-trigger` and `expander-content`

## Usage

```html
<div class="expander">
  <button
    class="expander-trigger"
    type="button"
    data-trigger
    aria-expanded="false"
    aria-controls="terms-content"
  >
    Terms and conditions
  </button>
  <div
    class="expander-content"
    id="terms-content"
    data-content
    role="region"
    aria-label="Terms and conditions"
    hidden
  >
    ...
  </div>
</div>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<div
  class="expander"
  data-expanded="false"
>
  <button
    class="expander-trigger"
    type="button"
    data-trigger
    aria-expanded="false"
    aria-controls="expander-content-1"
  >
    <!-- Consumer provides trigger label -->
  </button>
  <div
    class="expander-content"
    id="expander-content-1"
    data-content
    role="region"
    aria-label=""
    hidden
  >
    <!-- Consumer provides content -->
  </div>
</div>

<script>
  // Expander behavior
  (function () {
    "use strict";
    document.querySelectorAll(".expander").forEach(function (el) {
      var trigger = el.querySelector("[data-trigger]");
      var content = el.querySelector("[data-content]");
      if (trigger && content) {
        // `hidden`, not aria-hidden: it also takes the content out of the page and the tab order (tasks.md P50-T25).
        trigger.setAttribute("aria-expanded", "false");
        content.hidden = true;
        trigger.addEventListener("click", function () {
          var expanded = trigger.getAttribute("aria-expanded") === "true";
          trigger.setAttribute("aria-expanded", String(!expanded));
          content.hidden = expanded;
          el.setAttribute("data-expanded", String(!expanded));
        });
      }
    });
  })();
</script>
```

## Keyboard

Tab to focus trigger, Enter or Space to toggle

## Accessibility

button: `aria-expanded`, `aria-controls`; content: a region named by `aria-label`, hidden while closed
