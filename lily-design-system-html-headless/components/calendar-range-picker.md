# CalendarRangePicker

A picker for selecting a date range on a calendar.

- HTML tag: `<div>`
- CSS class: `calendar-range-picker`

## Usage

```html
<div
  class="calendar-range-picker"
  role="group"
  aria-label="Example"
>
  ...
</div>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<div
  class="calendar-range-picker"
  role="group"
  aria-label=""
>
  <!-- Consumer provides content -->
</div>

<script>
  // CalendarRangePicker behavior
  (function () {
    "use strict";
    // CalendarRangePicker: consumer implements interactive behavior
    document.querySelectorAll(".calendar-range-picker").forEach(function (el) {
      // Interactive behavior initialization
    });
  })();
</script>
```

## Keyboard

None (passive element)

## Accessibility

role="group", aria-label for accessible name
