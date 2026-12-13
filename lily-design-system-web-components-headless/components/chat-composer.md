# ChatComposer

A headless chat input form: a `<textarea>` that grows with its content and ONE button that is "send" normally and "stop" while `busy`. Enter sends; Shift+Enter inserts a line break; Enter during IME composition is ignored. The send button is disabled, never hidden, when the text is empty or the form is disabled. The component never clears the text (the consumer does), never animates and carries no strings.

- Element: `<lily-chat-composer>`

## Usage

From the Storybook story, `components/chat-composer.stories.ts`.

```html
<lily-chat-composer
  label="Message"
  send-label="Send"
  stop-label="Stop"
></lily-chat-composer>
```

## Attributes

label, send-label, stop-label (required words), placeholder, name, min-rows (1), max-rows (8), busy (boolean), disabled (boolean), value (initial text). Other attributes (id, data-_, aria-_) are passed through to the `<form>`.

## Property

`value` (live text, get/set).

## Events (bubbling, composed)

`lily-send` with detail { value }; `lily-stop`. The host's children are rendered inside the form, before the textarea.

## References

- `components/chat-composer/index.md` (canonical contract)
