# DataFilterForm

A form for filtering data by criteria.

- HTML tag: `<form>`
- CSS class: `data-filter-form`

## Usage

```html
<form
  class="data-filter-form"
  role="search"
  aria-label="Example"
>
  ...
</form>
```

## Markup

The markup to copy, as the package ships it, with the script that adds its behaviour.

```html
<form
  class="data-filter-form"
  role="search"
  aria-label=""
>
  <!-- Consumer provides form fields -->
</form>

<script>
  // DataFilterForm behavior
  (function () {
    "use strict";
    // DataFilterForm: consumer implements interactive behavior
    document.querySelectorAll(".data-filter-form").forEach(function (el) {
      // Interactive behavior initialization
    });
  })();
</script>
```

## Keyboard

None (passive element)

## Accessibility

aria-label for accessible name
