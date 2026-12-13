# DownloadButton

A download link styled as a button, with optional file size and format metadata. Uses `<a>` (not `<button>`) so right-click "Save link as" works and the native `download` attribute applies.

- Element: `<lily-download-button>`

## Usage

From the Storybook story, `components/download-button.stories.ts`.

```html
<lily-download-button
  href="/files/report.pdf"
  label="Download annual report (PDF, 2.4 MB)"
  file-size="2.4 MB"
  file-format="PDF"
  download="annual-report.pdf"
  >Download report</lily-download-button
>
```

## Attributes

- `href` — REQUIRED. File URL.
- `label` — REQUIRED. Sets aria-label so the accessible name reflects download intent, and is the default visible text when no children are provided.
- `file-size` — optional pre-formatted size text (e.g. "2.4 MB"); surfaced as data-file-size for consumer styling.
- `file-format` — optional file format text (e.g. "PDF"); surfaced as data-file-format for consumer styling.
- `download` — optional. Omitted or "true"/"" renders a bare `download` attribute (default). "false" omits the attribute entirely. Any other string sets the suggested filename.
- `...rest` — spread onto the `<a>`.

## Children

- Optional visible content; defaults to the label when omitted.

## References

- `components/download-button/index.md` (canonical contract)
- MDN `<a>` download attribute: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/a#download
