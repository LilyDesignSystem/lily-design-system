# ChatComposer

A chat input form with a text area that grows with its content, sends on Enter, and turns its send button into a stop button while a reply is in progress.

- HTML tag: `<form containing textarea class="chat-composer-input" and one button class="chat-composer-button">`
- CSS class: `chat-composer`

## Markup

The markup to copy, as the package ships it.

```html
<form class="chat-composer">
  <textarea
    class="chat-composer-input"
    aria-label="Message"
    rows="1"
  ></textarea>
  <button
    class="chat-composer-button"
    type="submit"
    data-state="send"
    disabled
  >
    <span class="chat-composer-button-label">Send</span>
  </button>
</form>
<form
  class="chat-composer"
  id="chat-composer-busy"
>
  <textarea
    class="chat-composer-input"
    aria-label="Message"
    rows="2"
  >
Explain headless components</textarea>
  <button
    class="chat-composer-button"
    type="button"
    data-state="stop"
  >
    <span class="chat-composer-button-label">Stop</span>
  </button>
</form>
```

## Keyboard

Enter sends; Shift+Enter inserts a line break; Enter during IME composition is ignored

## Accessibility

the textarea is named by aria-label; the one button is send (type=submit,

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
