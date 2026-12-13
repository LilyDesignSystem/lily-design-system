# ToolCallStatus

The status of a tool call as a word, such as pending, running, done or error.

- HTML tag: `<span>`
- CSS class: `tool-call-status`

## Markup

The markup to copy, as the package ships it.

```html
<span
  class="tool-call-status"
  data-status="running"
  >Running</span
>
```

## Keyboard

none; not interactive, and any interactive children handle their own keys

## Contract

`status` (optional) sets `data-status`; the visible status word is the children (consumer text, never colour alone)
