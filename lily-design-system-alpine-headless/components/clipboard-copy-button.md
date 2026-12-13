# ClipboardCopyButton

A button that copies text to the clipboard.

- HTML tag: `<button>`
- CSS class: `clipboard-copy-button`

## Markup

The markup to copy, as the package ships it.

```html
<button
  class="clipboard-copy-button"
  x-data="lilyClipboardCopy('text to copy')"
  x-bind="button"
  aria-label=""
>
  <!-- Consumer provides button content -->
</button>
```

## Keyboard

Tab to focus, Enter or Space to copy

## Accessibility

aria-label names the button; data-copied is for consumer CSS and announcements

## Requires

Alpine.js with the Lily plugin (lily-alpine.js)
