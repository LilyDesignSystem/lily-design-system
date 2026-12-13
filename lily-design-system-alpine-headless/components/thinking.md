# Thinking

A collapsible block that shows an AI agent's reasoning or thinking, closed by default.

- HTML tag: `<details>`
- CSS class: `thinking`

## Markup

The markup to copy, as the package ships it.

```html
<details
  class="thinking"
  data-streaming="true"
  aria-busy="true"
>
  <summary class="thinking-summary">Thinking</summary>
  <div class="thinking-content">
    <p>Reasoning content goes here.</p>
  </div>
</details>
```

## Keyboard

native summary (Tab to focus, Enter or Space to toggle)

## Accessibility

the `<summary>` text is the label (consumer-supplied). While content is still

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
