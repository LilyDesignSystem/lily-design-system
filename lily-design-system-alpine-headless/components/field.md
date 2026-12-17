# Field

A form field wrapper with label, input, and error message.

- HTML tag: `<div>`
- CSS class: `field`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="field"
  data-required="true"
  x-data="lilyField"
>
  <!-- Consumer provides content -->
</div>
```

## Keyboard

None (passive element)

## Accessibility

none of its own: a `<div>` cannot take a name

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)

## Linking the field's words

`x-data="lilyField"` links the field's words to its control (tasks.md P96-T46): the control its `<label for>` names gets the ids of each `.field-description` and `.field-error` that has an id and is not `hidden`, first in its `aria-describedby`, and `aria-invalid="true"` while an error is shown. Toggle the error with `:hidden` and the link follows.
