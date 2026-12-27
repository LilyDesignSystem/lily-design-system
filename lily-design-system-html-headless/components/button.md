# Button

A generic clickable button element.

- HTML tag: `<button>`
- CSS class: `button`

## Usage

```html
<button
  class="button"
  aria-label="Example"
>
  ...
</button>
```

A button that cannot be used yet, but that a keyboard user can still reach and hear why: `data-disabled-focusable` and
`aria-disabled="true"`, not the native `disabled`. The snippet's script makes a click, Enter, Space and a form's implicit
submission do nothing; remove `aria-disabled` to enable it. A button you add later needs the script run again.

```html
<button
  class="button"
  type="submit"
  aria-disabled="true"
  data-disabled-focusable
  aria-describedby="publish-why"
>
  Publish
</button>
<p id="publish-why">Add a title before you publish.</p>
```

## Markup

The markup to copy, as the package ships it.

```html
<button
  class="button"
  aria-label=""
>
  <!-- Consumer provides button content -->
</button>

<script>
  // Button behavior
  (function () {
    "use strict";
    document.querySelectorAll("button[data-disabled-focusable]").forEach(function (button) {
      // Capture: before the page's own handlers on the button, an onclick attribute included.
      button.addEventListener(
        "click",
        function (event) {
          if (button.getAttribute("aria-disabled") !== "true") return;
          event.preventDefault();
          event.stopImmediatePropagation();
        },
        true,
      );
    });
  })();
</script>
```

## Keyboard

Tab to focus, Enter or Space to activate

## Accessibility

Implicit button role, aria-label for accessible name
