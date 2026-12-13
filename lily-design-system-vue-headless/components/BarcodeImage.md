# BarcodeImage

A barcode-image image rendered as a plain `<img>` element. The consumer supplies the pre-rendered barcode-image (PNG, SVG data URL, library output, etc.) via the src prop and a descriptive alt text. The component owns only markup and accessibility — no barcode-image generation logic is included.

## Props

- `src` — string, required. The image source URL for the barcode-image.
- `alt` — string, required. Alternative text describing the barcode-image for screen readers.
- `loading` — "lazy" | "eager", default undefined. Controls native browser loading behavior.
- `...attrs` — additional HTML attributes spread onto the `<img>` via v-bind="$attrs".

## Usage

```vue
<BarcodeImage src="/barcode-image.svg" alt="Order number 12345" />
```

## Accessibility

- alt attribute provides the accessible name for the barcode-image (required)
