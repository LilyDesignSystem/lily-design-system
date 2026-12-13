# InputGroup

A group wrapping an input with prefix and suffix addons.

- HTML tag: `<div>`
- CSS class: `input-group`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="input-group"
  role="group"
  aria-label=""
>
  <!-- Optional prefix addon (e.g., currency symbol, icon) -->
  <span class="input-group-prefix">
    <!-- Consumer provides prefix content -->
  </span>

  <!-- Consumer-supplied input goes here -->

  <!-- Optional suffix addon (e.g., unit, button, icon) -->
  <span class="input-group-suffix">
    <!-- Consumer provides suffix content -->
  </span>
</div>
```

## Keyboard

None at the group level; the inner input handles its own keyboard interaction

## Accessibility

role="group" with aria-label so assistive technology presents the prefix, input, and suffix as one unit

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
