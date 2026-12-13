# Watermark

A decorative repeating overlay text or image marking a page. The headless component exposes the configuration as `data-*` attributes on a sibling overlay element with `aria-hidden="true"`. The consumer is responsible for the actual repeating-pattern CSS (e.g. background-image with SVG-encoded text) — this component only provides the structure and ARIA.

## Props

- `class` — string, optional. CSS class name.
- `text` — string, optional. Watermark text.
- `imageUrl` — string, optional. Watermark image URL (alternative to text).
- `gap` — string, default "100px". Spacing between repeats.
- `rotate` — number (deg), default -22. Rotation angle.
- `children` — JSX.Element, optional. Content beneath the watermark.
- `...restProps` — additional HTML attributes spread onto the root `<div>`.

## Usage

```tsx
<Watermark
  text="Confidential"
  rotate={-22}
  gap="120px"
>
  <article>…</article>
</Watermark>
```

## Accessibility

- The overlay is `aria-hidden="true"` (decorative only)

## Internationalization

- text is consumer-supplied

## References

- Ant Design Watermark: https://ant.design/components/watermark
