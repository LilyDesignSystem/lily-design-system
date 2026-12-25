# ChatComposer

A chat input form with a textarea and one button for Send or Stop.

## Markup

The first form shows an empty draft. The second shows a reply in progress.

```html
<form
  class="chat-composer"
  x-data="lilyChatComposer"
>
  <textarea
    class="chat-composer-input"
    x-bind="draft"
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
  x-data="lilyChatComposer"
  id="chat-composer-busy"
>
  <textarea
    class="chat-composer-input"
    x-bind="draft"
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

Enter submits through the Send button and runs native form validation. A submit handler can cancel the submission.
Shift+Enter inserts a line break. Holding Enter or confirming an input method composition never sends another message.

## Accessibility

Give the textarea an accessible label. Send stays disabled while the draft is blank.
Use a button of type `button` with `data-state="stop"` while a reply is in progress.

## Requires

Alpine.js with the Lily plugin (`lily-alpine.js`). The `lilyChatComposer(minRows, maxRows)` defaults are 1 and 8.
