# TimePickerInput

An input with a dropdown for picking a time.

- HTML tag: `<input>`
- CSS class: `time-picker-input`

## Usage

```html
<input
  class="time-picker-input"
  type="time"
  aria-label="Example"
/>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<input
  class="time-picker-input"
  type="time"
  aria-label=""
/>

<script>
  // TimePickerInput behavior
  (function () {
    "use strict";
    // TimePickerInput: consumer implements interactive behavior
    document.querySelectorAll(".time-picker-input").forEach(function (el) {
      // Interactive behavior initialization
    });
  })();
</script>
```

## Keyboard

Tab to focus, standard input keyboard interactions

## Accessibility

the time input's implicit role, aria-label for accessible name
