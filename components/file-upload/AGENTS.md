# FileUpload

## Metadata

- Component: file-upload
- PascalCase: FileUpload
- Description: a drag-and-drop area for uploading files
- Purpose: Lets people choose files to send, with a button that opens the file picker.
- Status: stable — exercised in composed page flows under e2e and axe, beyond the per-component checks
- HTML tag: <div>
- CSS class: .file-upload
- Interactive: no

## Key Behaviors

- Renders a `<div>` container with a `<button>`, hidden `<input type="file">`, and a status `<span>`
- The button triggers the hidden file input via `click()` on the input ref
- Uses reactive state for the input element reference (`inputRef`) and the selected file count (`fileCount`)
- The status `<span>` uses `aria-live="polite"` to announce file selection changes to screen readers
- Exposes a `data-file-count` attribute on the status span for consumer CSS or testing
- The `onchange` callback receives the native `FileList` object
- Prevents default submit behavior by using `type="button"` on the trigger

## ARIA

- `aria-label="..."` -- provides an accessible name for the upload button
- `aria-live="polite"` -- on the status span, announces file selection count without interrupting the user

## Keyboard

- No keyboard interactions — this is a passive element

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

## Acceptance Criteria

- [ ] Renders <div> element with class="file-upload"
- [ ] Has aria-label attribute
- [ ] WCAG 2.2 AAA compliant
- [ ] Zero CSS — fully headless

## Known limitations

None known.

## References

- Documentation: index.md
- CSS class: .file-upload in css-style-sheet-template.css
- HTML headless: lily-design-system-html-headless/components/file-upload.html
- MDN `<input type="file">`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file
