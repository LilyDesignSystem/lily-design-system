# FileUpload

A button-triggered file picker: a visible `<button>`, a hidden `<input type="file">`, and a live status region announcing the selected file count. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName), and builds all three as its own children.

- Element: `<lily-file-upload>`

## Usage

From the Storybook story, `components/file-upload.stories.ts`.

```html
<lily-file-upload
  label="Upload files"
  accept=".pdf,.docx"
></lily-file-upload>
```

## Attributes

- `label` — REQUIRED. Accessible name for the button; also its visible text.
- `accept` — optional accepted file types (e.g. ".pdf", "image/*").
- `multiple` — presence-based boolean.
- `disabled` — disables the button and input, ignores drops and clears the drag indicator.
- `drop-zone` — sets data-drop-zone and accepts file drops when enabled.

Fires a bubbling, composed "lily-change" CustomEvent<{ files: FileList | null }> when files are selected — the imperative equivalent of the canonical contract's `onchange` callback prop.

## References

- `components/file-upload/index.md` (canonical contract)
- MDN input type="file": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file
