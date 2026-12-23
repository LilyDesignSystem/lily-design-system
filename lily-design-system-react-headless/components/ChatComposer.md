# ChatComposer

A headless wrapper for a chat input form with a text area that grows with its content, sends on Enter, and turns its send button into a stop button while a reply is in progress.

## Canonical documentation

See [components/chat-composer/index.md](../../components/chat-composer/index.md) for the full component documentation: keyboard, ARIA, props and guidance.

## Usage

```tsx
<ChatComposer
  label="Message"
  sendLabel="Send"
  stopLabel="Stop"
  value={draft}
  onChange={setDraft}
  busy={replying}
  onSend={send}
  onStop={cancel}
/>
```

## Managing the draft

Omit `value` to keep the draft in the component. `onChange` reports edits. Resetting the form clears a local draft. When supplying `value`, update it from `onChange` and clear it yourself after a successful send if desired.

Enter submits through the Send button and checks required fields. Holding Enter does not repeat the send. Call `preventDefault()` in `onSubmit` to cancel it. Shift with Enter inserts a newline. Enter during text composition stays with the input method. Sending preserves the text. While `busy` is true, the button calls `onStop` and Enter cannot send again.

The textarea uses `name` for form data and grows between `minRows` and `maxRows`. The `disabled` prop disables both controls.
