# ClipboardCopyButton

A button that copies text to the clipboard.

See `components/clipboard-copy-button/index.md` for canonical documentation.

`data-copied` is `true` for `Duration` after a copy. Copying needs a secure context and a user gesture, so handle `OnError`.

## Parameters

- `Label`: string (required)
- `Text`: string (required unless `Copy` is given)
- `Copy`: `Func<Task<string>>` — returns the text at click time; wins over `Text`
- `Fallback`: `Func<ElementReference?>` — an element whose text is selected for a manual copy when the copy fails
- `Duration`: int (default: 2000) — milliseconds `data-copied` stays `true`
- `OnSuccess`: EventCallback; `OnError`: EventCallback<string>
- `ChildContent`, `CssClass`, `AdditionalAttributes`

## Usage

```razor
<ClipboardCopyButton Text="@link" Label="Copy link" OnSuccess="Copied">Copy</ClipboardCopyButton>
```
