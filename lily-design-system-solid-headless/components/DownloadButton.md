# DownloadButton

A download link styled as a button. Because download targets should be right-clickable and shareable, this is implemented as an `<a>` element with the native `download` attribute, not a `<button>`.

## Props

- `class` — string, optional. CSS class name appended to the root.
- `href` — string, REQUIRED. File URL.
- `label` — string, REQUIRED. Accessible label (aria-label) and the default visible text when no children are provided.
- `fileSize` — string, optional. Pre-formatted file size text (e.g., "2.4 MB"). Exposed via data-file-size.
- `fileFormat` — string, optional. File format text (e.g., "PDF"). Exposed via data-file-format.
- `download` — string | boolean, optional. Native download attribute. Boolean true sets the attribute with no filename; string sets the filename.
- `children` — JSX.Element, optional. Visible button content (defaults to label when omitted).
- `...restProps` — additional HTML attributes spread onto the `<a>`.

## Usage

```tsx
<DownloadButton
  href="/files/report.pdf"
  label="Download annual report (PDF, 2.4 MB)"
  fileSize="2.4 MB"
  fileFormat="PDF"
  download="annual-report.pdf"
>
  Download report
</DownloadButton>
```

## Accessibility

- Uses a real `<a>` element so users can right-click and save
- aria-label provides a descriptive name including download intent

## Internationalization

- All user-facing strings are consumer-supplied
