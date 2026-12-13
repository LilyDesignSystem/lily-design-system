# BarcodeImage

A single `<img class="barcode-image">`. Takes no children, since `<img>` is a void element (matches AvatarImage's shape).

- Element: `<lily-barcode-image>`

## Usage

From the Storybook story, `components/barcode-image.stories.ts`.

```html
<lily-barcode-image
  src="https://placehold.co/200x60"
  alt="Order number 12345"
></lily-barcode-image>
```

## Attributes

- `src` — REQUIRED. The barcode image URL or data-URL.
- `alt` — REQUIRED. Alternative text describing what the barcode encodes.
- `loading` — "lazy" | "eager", optional; passes through to the `<img>` unhandled, since it is already a native `<img>` attribute name.

## References

- `components/barcode-image/index.md` (canonical contract)
