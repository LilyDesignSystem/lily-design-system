# Listbox

A list of selectable options with keyboard navigation.

- HTML tag: `<div>`
- CSS class: `listbox`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="listbox"
  aria-label=""
  x-data="lilyListbox(false)"
  x-bind="listbox"
>
  <div
    class="listbox-option"
    x-bind="option('one')"
  >
    <!-- Consumer provides option -->
  </div>
  <div
    class="listbox-option"
    x-bind="option('two')"
  >
    <!-- Consumer provides option -->
  </div>
  <div
    class="listbox-option"
    x-bind="option('three')"
  >
    <!-- Consumer provides option -->
  </div>
</div>
```

## Keyboard

ArrowDown/ArrowUp move focus (wrapping), Home/End jump, Enter or Space selects

## Accessibility

role="listbox" with aria-label; options are role="option" with aria-selected and roving tabindex

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
