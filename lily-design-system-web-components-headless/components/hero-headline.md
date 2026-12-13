# HeroHeadline

A full-bleed hero section with headline content overlaid on background media. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Since this catalog uses light DOM (no shadow root), the background media is a light-DOM child marked `slot="media"` — the same technique feature-photo.ts uses for its caption/credit slots. Every other child (the overlaid headline content) moves into a generated content wrapper.

- Element: `<lily-hero-headline>`

## Usage

From the Storybook story, `components/hero-headline.stories.ts`.

```html
<lily-hero-headline label="Feature story"
  ><img
    slot="media"
    src="https://placehold.co/1200x500"
    alt="Aerial view of city"
  />
  <h1>The Changing Skyline</h1>
  <p>How urban development is reshaping cities</p></lily-hero-headline
>
```

## Attributes

- `label` — REQUIRED. Accessible label for the hero section, via aria-label.

## Usage notes

- `<lily-hero-headline label="Feature story">` `<img slot="media" src="hero.jpg" alt="Aerial view of city" />` `<h1>`The Changing Skyline`</h1>`
- `</lily-hero-headline>`

## References

- `components/hero-headline/index.md` (canonical contract)
