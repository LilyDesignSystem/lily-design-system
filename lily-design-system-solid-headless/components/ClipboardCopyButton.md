# ClipboardCopyButton

A headless button that copies specified text to the system clipboard using the Clipboard API. It tracks a `copied` state that automatically resets after 2 seconds and exposes it via a `data-copied` attribute for CSS-based feedback. Commonly used for copy-to-clipboard buttons on code snippets, URLs, or shareable content.

## Props

- `class` — string, optional. CSS class name.
- `text` — string, required unless `copy` is given. The text to copy to the clipboard.
- `copy` — () => string | Promise\<string>, default undefined. Returns the text at click time; wins over `text`.
- `fallback` — HTMLElement, default undefined. Its text is selected for a manual copy when the copy fails.
- `duration` — number, default 2000. Milliseconds `data-copied` stays "true".
- `label` — string, required. Accessible label for the copy button via aria-label.
- `onSuccess` — () => void, default undefined. Callback invoked after a successful copy.
- `onError` — (error: unknown) => void, default undefined. Callback invoked if the copy fails.
- `children` — JSX.Element, default undefined. Optional custom button content.
- `...restProps` — additional HTML attributes spread onto the `<button>`.

## Usage

```tsx
<ClipboardCopyButton
  text="https://example.com"
  label="Copy link"
/>
```

```tsx
<ClipboardCopyButton
  text={code}
  label="Copy code"
  onSuccess={handleCopied}
>
  Copy to clipboard
</ClipboardCopyButton>
```

## Keyboard

- Enter: Activate the copy button (native button behavior)
- Space: Activate the copy button (native button behavior)

## Accessibility

- Implicit button role from the `<button>` element
- aria-label describes the copy action for screen readers
- data-copied attribute reflects "true" or "false" for CSS-based visual feedback

## Internationalization

- The label prop provides the accessible name; no hardcoded strings
- Button content is provided through the children prop

## References

- Clipboard API: https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText
