# FeatureCard

A large content card with a prominent image positioned alongside or above the text. An `<article>` with the heading in a `<header>``<h3>`, an optional image, an optional description paragraph, and consumer children (e.g. CTAs) rendered last.

- Element: `<lily-feature-card>`

## Usage

From the Storybook story, `components/feature-card.stories.ts`.

```html
<lily-feature-card
  heading="Privacy first"
  description="Your data stays yours."
  image-url="https://placehold.co/320x180"
  image-alt
  ><a href="/learn-more">Learn more</a></lily-feature-card
>
```

## Attributes

- `heading` — REQUIRED. Card heading, rendered in `<h3 class="feature-card-heading">`.
- `image-position` — "start" | "end" | "top", default "start". Exposed as data-image-position.
- `image-url` — optional. When present, renders `<img class="feature-card-image">`.
- `image-alt` — optional, default "". The image's alt text.
- `description` — optional. Rendered in `<p class="feature-card-description">`.
- `label` — optional. Accessible name override; defaults to heading.
- `...rest` — spread onto the `<article>`.

## References

- `components/feature-card/index.md` (canonical contract)
- MDN `<article>`: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/article
- Mozilla Protocol Design System: https://protocol.mozilla.org/
