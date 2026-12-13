# ClipboardCopyButton

A button that copies text to the clipboard via navigator.clipboard, with data-copied reflecting the outcome for CSS-based feedback and a 2-second auto-reset back to the un-copied state.

- Element: `<lily-clipboard-copy-button>`

## Usage

From the Storybook story, `components/clipboard-copy-button.stories.ts`.

```html
<lily-clipboard-copy-button
  label="Copy link"
  text="https://example.com"
  >Copy link</lily-clipboard-copy-button
>
```

## Attributes

- `text` — REQUIRED. The text to copy.
- `label` — REQUIRED. Accessible name, via aria-label.

Fires (on the host, bubbling + composed):

- "lily-success" — CustomEvent`<void>`, after a successful copy.
- "lily-error" — CustomEvent<{ error: unknown }>, if the copy fails.

## References

- `components/clipboard-copy-button/index.md` (canonical contract)
- Clipboard API: https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText
