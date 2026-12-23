# HorizontalScroller

A horizontally scrollable content container.

- HTML tag: `<div>`
- CSS class: `horizontal-scroller`

## Usage

```html
<div
  class="horizontal-scroller"
  role="region"
  aria-label=""
  tabindex="0"
  data-step="100"
></div>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<div
  class="horizontal-scroller"
  role="region"
  aria-label=""
  tabindex="0"
  data-step="100"
>
  <!-- Consumer provides content -->
</div>

<script>
  // HorizontalScroller behavior
  (function () {
    "use strict";
    document.querySelectorAll(".horizontal-scroller").forEach(function (el) {
      el.addEventListener("keydown", function (e) {
        // Alt, Ctrl and Meta arrows are the browser's, Back and Forward among them (tasks.md P69-T2).
        if (e.altKey || e.ctrlKey || e.metaKey) return;
        var step = parseFloat(el.getAttribute("data-step"));
        if (isNaN(step)) step = 100;
        if (e.key === "ArrowRight") {
          e.preventDefault();
          el.scrollBy({ left: step, behavior: "smooth" });
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          el.scrollBy({ left: -step, behavior: "smooth" });
        } else if (e.key === "Home") {
          e.preventDefault();
          el.scrollTo({ left: 0, behavior: "smooth" });
        } else if (e.key === "End") {
          e.preventDefault();
          var end = getComputedStyle(el).direction === "rtl" ? -el.scrollWidth : el.scrollWidth;
          el.scrollTo({ left: end, behavior: "smooth" });
        }
      });
    });
  })();
</script>
```

## Keyboard

ArrowRight/ArrowLeft scroll by data-step pixels (default 100), Home scrolls to the start, End to the end

## Accessibility

role="region", aria-label for accessible name, tabindex="0" (a scrollable region must be focusable)

## Keyboard use inside the region

The region handles Left, Right, Home and End when the region itself has focus. A text input inside it keeps those keys for editing. The region also leaves canceled events, composition and browser shortcuts alone. Scrolling is immediate when the operating system requests reduced motion or the document root has `data-motion="reduce"`.
