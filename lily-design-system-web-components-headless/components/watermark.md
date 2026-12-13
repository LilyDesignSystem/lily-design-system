# Watermark

A decorative repeating overlay text or image marking a page. Renders a `<div>`; the custom element stands in for that div directly (see lib/dom-utils.applySelfClassName) since `<div>` has no native behaviour worth preserving as a separate element. The headless implementation exposes the configuration as data-* attributes; the consumer is responsible for the actual repeating-pattern CSS.

- Element: `<lily-watermark>`

## Usage

From the Storybook story, `components/watermark.stories.ts`.

```html
<lily-watermark
  text="DRAFT"
  rotate="-22"
  gap="120px"
  ><article>Document body content goes here.</article></lily-watermark
>
```

## Attributes

- `text` — optional. Watermark text.
- `image-url` — optional. Watermark image URL (alternative to text).
- `gap` — default "100px". Spacing between repeats (CSS length).
- `rotate` — number (deg), default -22. Rotation angle.

The consumer's original children render beneath the (decorative, aria-hidden) overlay, which is inserted as the first child.

## References

- `components/watermark/index.md` (canonical contract)
- WAI-ARIA aria-hidden: https://www.w3.org/TR/wai-aria-1.2/#aria-hidden
- Ant Design Watermark: https://ant.design/components/watermark
