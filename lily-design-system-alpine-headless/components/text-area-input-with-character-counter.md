# TextAreaInputWithCharacterCounter

A multi-line text area input with a caption below that is a character counter "[number] of [maximum] characters".

- HTML tag: `<div>`
- CSS class: `text-area-input-with-character-counter`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="text-area-input-with-character-counter"
  x-data="lilyCountedTextarea(20)"
>
  <textarea
    class="text-area-input-with-character-counter-textarea"
    aria-label=""
    aria-describedby="text-area-input-with-character-counter-count-1"
    x-bind="textarea"
  ></textarea>
  <span
    class="text-area-input-with-character-counter-count"
    id="text-area-input-with-character-counter-count-1"
    x-bind="counter"
    ><span x-bind="counterShown"></span
    ><span
      class="screen-reader-span"
      x-bind="counterStatus"
    ></span
  ></span>
</div>
```

## Keyboard

native textarea keys; the counter updates as you type

## Accessibility

aria-label names the textarea; aria-describedby links it to the counter, whose visible count is aria-hidden and whose hidden role=status takes it once typing pauses

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
