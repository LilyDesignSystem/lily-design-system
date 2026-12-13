# ClipboardCopyButton

A button that copies text to the clipboard.

- HTML tag: `<button>`
- CSS class: `clipboard-copy-button`

## Usage

```html
<button
  class="clipboard-copy-button"
  aria-label="Example"
>
  ...
</button>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<button
  class="clipboard-copy-button"
  aria-label=""
>
  <!-- Consumer provides button content -->
</button>

<script>
  // ClipboardCopyButton behavior
  (function () {
    "use strict";
    document.querySelectorAll(".clipboard-copy-button").forEach(function (el) {
      el.addEventListener("click", function () {
        var text = el.getAttribute("data-clipboard-text") || el.textContent;
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(function () {
            el.setAttribute("data-copied", "true");
          });
        }
      });
    });
  })();
</script>
```

## Keyboard

Tab to focus, Enter or Space to activate

## Accessibility

Implicit button role, aria-label for accessible name
