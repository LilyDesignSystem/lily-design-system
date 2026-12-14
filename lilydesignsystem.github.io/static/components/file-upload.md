# File Upload

A file upload component provides a button-triggered file picker for uploading files. It combines a hidden file input with a visible button and a live status region that announces how many files have been selected. This pattern is useful for document uploads, image uploads, or any form that accepts file attachments.

**Status:** stable — exercised in composed page flows under e2e and axe, beyond the per-component checks.

## Implementation Notes

- Renders a `<div>` container with a `<button>`, hidden `<input type="file">`, and a status `<span>`
- The button triggers the hidden file input via `click()` on the input ref
- Uses reactive state for the input element reference (`inputRef`) and the selected file count (`fileCount`)
- The status `<span>` uses `aria-live="polite"` to announce file selection changes to screen readers
- Exposes a `data-file-count` attribute on the status span for consumer CSS or testing
- The `onchange` callback receives the native `FileList` object
- Prevents default submit behavior by using `type="button"` on the trigger

## Props

- `label`: string (required) -- accessible name for the upload button, also used as visible button text
- `accept`: string (default: `undefined`) -- accepted file types (e.g., `".pdf"`, `"image/*"`)
- `multiple`: boolean (default: `false`) -- whether to allow selecting multiple files
- `disabled`: boolean (default: `false`) -- whether the button is disabled
- `onchange`: function (default: `undefined`) -- callback receiving `FileList | null` when files are selected
- `selectedLabel`: `(count: number) => string` (default: `undefined`) -- the live region's status for a count of files, in the consumer's words; plural forms are theirs. Without it the region stays empty: no English default
- `dropZone`: boolean (default false) -- the root also accepts dropped files, into the same callback and count, with `data-drop-zone` and, while a file is held over it, `data-drag-over`; dragging is never the only way, since the button still chooses files and the drop zone adds no tab stop (WCAG 2.5.7). Without `multiple` only the first dropped file is kept. Not in Blazor, which reads files only through `InputFile`
- `live`: `"polite"` | `"assertive"` | `"off"` (default: `"polite"`) -- the live region's `aria-live`: `"assertive"` interrupts the screen reader, for a message the user must hear at once; `"off"` announces nothing
- `atomic`: boolean (optional) -- the live region's `aria-atomic`: `true` reads the whole region when it changes, `false` only the part that changed; left out by default
- `...restProps`: unknown -- additional attributes spread onto the outer `<div>`

## Usage

```html
<Field label="Upload a scan of your referral letter">
  <Hint>The file must be a JPG, PNG, or PDF and be smaller than 5MB</Hint>
  <FileUpload
    label="Upload files"
    accept=".jpg,.png,.pdf"
    onchange="{handleFiles}"
  />
</Field>
```

```html
<Field
  label="Upload your test results"
  error="true"
>
  <ErrorMessage>The selected file must be smaller than 5MB</ErrorMessage>
  <FileUpload
    label="Upload files"
    accept=".jpg,.png,.pdf"
    onchange="{handleFiles}"
  />
</Field>
```

## Keyboard Interactions

None beyond native button behavior -- Tab to focus the button, Enter or Space to activate the file picker dialog.

## ARIA

- `aria-label="..."` -- provides an accessible name for the upload button
- `aria-live="polite"` -- on the status span, announces file selection count without interrupting the user

## When to Use

- Use when file upload is critical to delivering your service, such as uploading medical documents, photos, or identification.
- Use with clear guidance about accepted file types and maximum file size.
- Use with descriptive error messages that tell users exactly what went wrong and how to fix it.
- Use drag-and-drop alongside the file input button for an enhanced experience where supported.
- Use when a more polished upload experience is needed compared to a raw FileInput.

## When Not to Use

- Do not use when the information could be collected through form fields instead -- text input is simpler and more accessible.
- Do not use for image selection with preview -- use ImageFileInput which provides a preview before upload.
- Do not use for browsing and managing existing files -- use FileManager or FileDialog for that purpose.
- Do not use without specifying accepted file types -- users need to know what formats are allowed.

## Headless

This headless component provides a `<button>` trigger, a hidden `<input type="file">`, and a status `<span>` with `aria-live="polite"` that announces file selection changes. It manages the input ref and file count internally. The consumer provides all visual styling for the button, status text, and overall layout.

## Styles

The consumer provides all CSS styling. The component renders with a `.file-upload` class for targeting. No default styles are included — this is a fully headless component.

## Testing

- Verify the component renders a `<div>` element with class `file-upload`
- Verify aria-label="..."` -- provides an accessible name for the upload button
- Verify pass-through attributes are applied

## Advice

- **Designers**: Style the upload button prominently and display the file count or file names near the button after selection. Include accepted file type hints in nearby text.
- **Developers**: Use the `onchange` callback to receive the `FileList` for processing. The `data-file-count` attribute on the status span can be used for conditional CSS styling or testing.

## Related components

- `file-input` — an input for selecting files from the file system <input type="file">
- `file-manager` — a file browser for navigating and managing files
- `download-button` — a download link styled as a button, with optional file size and format metadata

## Known limitations

None known.

## References

- MDN `<input type="file">`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file

---

Lily™ and Lily Design System™ are trademarks.
