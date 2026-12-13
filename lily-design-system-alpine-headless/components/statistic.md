# Statistic

A numeric value display with title, prefix, and suffix.

- HTML tag: `<div with role="group">`
- CSS class: `statistic`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="statistic"
  role="group"
  aria-label=""
>
  <!-- Title: REQUIRED. The text label/heading for the statistic. -->
  <div class="statistic-title">
    <!-- Consumer provides the title text -->
  </div>

  <!-- Value: REQUIRED. The pre-formatted numeric value text. -->
  <div class="statistic-value">
    <!-- Optional prefix (e.g. currency symbol) -->
    <span class="statistic-prefix">
      <!-- Consumer provides the prefix content (or remove this span if unused) -->
    </span>

    <!-- Consumer inserts the value text directly here -->

    <!-- Optional suffix (e.g. unit or percentage sign) -->
    <span class="statistic-suffix">
      <!-- Consumer provides the suffix content (or remove this span if unused) -->
    </span>
  </div>

  <!-- Optional change: words that name the comparison; data-trend="up", "down" or "flat" for the theme. -->
  <div
    class="statistic-change"
    data-trend="up"
  >
    <!-- Consumer provides the change text (or remove this div if unused) -->
  </div>

  <!-- Optional as-of time: when the value was measured, in words. -->
  <time
    class="statistic-as-of"
    datetime=""
  >
    <!-- Consumer provides the date in words (or remove this element if unused) -->
  </time>
</div>
```

## Keyboard

None (passive display)

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
