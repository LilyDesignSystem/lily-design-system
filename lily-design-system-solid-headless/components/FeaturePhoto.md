# FeaturePhoto

A responsive feature photo with required alt text and optional caption / credit. Renders a `<figure>` containing an `<img>` plus a `<figcaption>` when caption or credit is supplied. Defaults to lazy loading; consumers can override to "eager" for above-the-fold hero images. Width/height are passed through to the `<img>` so browsers can reserve the slot and avoid CLS.

## Props

- `class` — string, optional. CSS class name.
- `src` — string, required. Image source URL.
- `alt` — string, required. Alt text describing the image.
- `caption` — JSX.Element, optional. Caption rendered inside `<figcaption>`.
- `credit` — JSX.Element, optional. Photographer / source credit.
- `loading` — "lazy" | "eager", default "lazy".
- `width` — number, optional. Intrinsic image width for aspect ratio.
- `height` — number, optional. Intrinsic image height for aspect ratio.
- `...restProps` — additional HTML attributes spread onto the `<figure>`.

## Accessibility

- alt is required; if the photo is purely decorative, pass alt=""
- caption + credit live inside a single `<figcaption>`
