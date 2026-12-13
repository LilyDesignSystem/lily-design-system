# QrCodeImage

A `<div role="img">` container for a QR code generated from text or URL data. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). The consumer provides the actual QR code rendering (SVG, canvas, or a library's output) as children.

- Element: `<lily-qr-code-image>`

## Usage

From the Storybook story, `components/qr-code-image.stories.ts`.

```html
<lily-qr-code-image label="Scan to visit example.com"
  ><svg
    viewBox="0 0 29 29"
    aria-hidden="true"
  >
    <rect
      width="29"
      height="29"
      fill="currentColor"
    ></rect></svg
></lily-qr-code-image>
```

## Attributes

- `label` — REQUIRED. Accessible description of the QR code content, via aria-label.

## References

- `components/qr-code-image/index.md` (canonical contract)
- WAI-ARIA img Role: https://www.w3.org/TR/wai-aria-1.2/#img
