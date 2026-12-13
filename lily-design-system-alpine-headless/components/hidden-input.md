# HiddenInput

A hidden input for including data in form submission `<input type="hidden">`.

- HTML tag: `<input>`
- CSS class: `hidden-input`

## Markup

The markup to copy, as the package ships it.

```html
<input
  class="hidden-input"
  type="hidden"
  name=""
  value=""
/>
```

## Keyboard

native `<input>` behaviour only; no script is shipped

## Accessibility

none; a hidden input is not perceivable, so it takes no label. The consumer sets name and value.

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
