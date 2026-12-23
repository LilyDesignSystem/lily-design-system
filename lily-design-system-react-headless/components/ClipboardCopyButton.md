# ClipboardCopyButton

A clipboard copy button that copies specified text to the system clipboard when activated. It uses the Clipboard API (`navigator.clipboard.writeText`) and exposes success and error callbacks for consumer-defined feedback.

The component tracks a `copied` state that automatically resets after `duration` (2 seconds). This state is exposed via a `data-copied` attribute on the button, allowing consumers to show visual feedback (e.g., a "Copied!" indicator) through CSS selectors like `[data-copied="true"]`.

## Props

| Prop         | Type                             | Default   | Description                                                 |
| ------------ | -------------------------------- | --------- | ----------------------------------------------------------- |
| text         | string                           | undefined | The text to copy; required unless copy is given             |
| copy         | () => string \| Promise\<string> | undefined | Returns the text at click time; wins over text              |
| fallback     | HTMLElement                      | undefined | Its text is selected for a manual copy when the copy fails  |
| duration     | number                           | 2000      | Milliseconds data-copied stays "true"                       |
| label        | string                           | required  | Accessible label for the copy button via aria-label         |
| onClick      | MouseEventHandler                | undefined | Runs before copying. Call event.preventDefault() to cancel. |
| onSuccess    | () => void                       | undefined | Callback invoked after a successful copy                    |
| onError      | (error: unknown) => void         | undefined | Callback invoked if the copy fails                          |
| children     | ReactNode                        | undefined | Optional custom button content                              |
| ...restProps | HTML attributes                  | —         | Spread onto the `<button>`                                  |

A button with `aria-disabled="true"` remains focusable and skips the click handler and clipboard request.

## Usage

```tsx
<ClipboardCopyButton
  text="https://example.com"
  label="Copy link"
>
  Copy link
</ClipboardCopyButton>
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

Use `copy` when the text needs to be prepared at click time. A new click supersedes pending work. If an earlier request is still preparing text, the button discards its result. A write already sent to the browser cannot be cancelled. Only the latest request can update feedback, call the callbacks or select the fallback. Unmounting the button cancels feedback and clears its timer.

If copying fails, the button selects the text of `fallback` for manual copying. Use `onError` to tell the person what to do next. A missing text source also calls `onError`. An empty string is a valid source.

## Keyboard

- Enter/Space: Activate the copy button (native button behavior)

## Accessibility

- `aria-label` describes the copy action for screen readers
- `data-copied` reflects `"true"` or `"false"` for CSS-based visual feedback

## References

- [Clipboard API](https://developer.mozilla.org/en-US/docs/Web/API/Clipboard/writeText)
