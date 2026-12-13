# FileUpload

A button-triggered file picker for uploading files. Combines a hidden `<input type="file">` with a visible button and a live status region that announces how many files have been selected. Useful for document uploads, image uploads, and any form that accepts file attachments.

## Props

- `class` — string, optional. CSS class name.
- `label` — string, required. Accessible name for the upload button; also displayed as button text.
- `accept` — string, default undefined. Accepted file types (e.g., ".pdf", "image/*").
- `multiple` — boolean, default false. Whether to allow selecting multiple files.
- `disabled` — boolean, default false. Whether the button is disabled.
- `onInputChange` — (files: FileList | null) => void, default undefined. Callback when files are selected.
- `selectedLabel` — (count: number) => string, optional. The status for a count of files, in the consumer's words; plural forms are the consumer's. Without it the status stays empty: no English default.
- `...restProps` — additional HTML attributes spread onto the outer `<div>`.

## Usage

```tsx
<FileUpload
  label="Upload files"
  accept=".pdf"
  onInputChange={handleFiles}
/>
```

```tsx
<FileUpload
  label="Upload images"
  accept="image/*"
  multiple
  onInputChange={handleImages}
/>
```

## Keyboard

- Tab: focus the upload button
- Enter/Space: activate the file picker dialog (native button behavior)

## Accessibility

- aria-label on the button provides the accessible name
- aria-live="polite" on the status span announces file count changes
- data-file-count attribute for consumer CSS or testing
- Hidden file input is triggered via button click

## Internationalization

- The label prop accepts any string; consumers provide localized text
- Status text "file"/"files" is hardcoded; override via consumer if needed

## References

- MDN input type="file": https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file
