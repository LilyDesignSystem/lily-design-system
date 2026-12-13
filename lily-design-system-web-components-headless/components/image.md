# Image

A plain `<img>`. For a caption, wrap it in `<lily-figure>` with a `<lily-caption>`.

- Element: `<lily-image>`

## Usage

From the Storybook story, `components/image.stories.ts`.

```html
<lily-image
  src="https://placehold.co/400x250"
  alt="A sunset over the ocean"
></lily-image>
```

## Attributes

- `src` — REQUIRED. The image source URL.
- `alt` — REQUIRED. Alternative text describing the image.
- `loading` — "lazy" | "eager", optional.

## References

- `components/image/index.md` (canonical contract)
