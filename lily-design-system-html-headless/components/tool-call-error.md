# ToolCallError

The error shown when a tool call fails.

- HTML tag: `<div>`
- CSS class: `tool-call-error`

## Markup

The markup to copy, as the package ships it.

```html
<div
  class="tool-call-error"
  role="alert"
>
  The tool timed out.
</div>
```

## Keyboard

none; not interactive, and any interactive children handle their own keys

## Contract

`role="alert"` announces the error when it appears (open the tool call on error so it is not hidden inside a closed `<details>`)
