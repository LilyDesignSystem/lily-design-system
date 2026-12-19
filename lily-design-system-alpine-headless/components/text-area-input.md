# TextAreaInput

A multi-line text input area.

- HTML tag: `<textarea>`
- CSS class: `text-area-input`

## Markup

The markup to copy, as the package ships it.

```html
<textarea
  class="text-area-input"
  aria-label="Example"
></textarea>
```

## Keyboard

native `<textarea>` behaviour only

## Accessibility

aria-label for accessible name

## Auto-resize

Add `x-lily-auto-resize` and the field grows and shrinks with its text, `rows` staying its smallest height. With `x-model`, write the name it binds, `x-lily-auto-resize="text"`, so it also refits when a script changes the text (tasks.md P87-T16).

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
