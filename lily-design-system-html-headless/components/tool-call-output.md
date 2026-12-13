# ToolCallOutput

The output or result returned by a tool in a tool call.

- HTML tag: `<div>`
- CSS class: `tool-call-output`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="tool-call-output"
  role="group"
  aria-label="Arguments"
>
  {"query": "weather"}
</div>
```

## Keyboard

none; not interactive, and any interactive children handle their own keys

## Contract

`label` (optional) sets `role="group"` and `aria-label`; without it neither is rendered
