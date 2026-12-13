# Carousel

A slideshow for cycling through content items. A plain `<div role="region" aria-roledescription="carousel">` — the custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). No internal active-slide state is managed here; consumers manage slide state externally, matching every framework port.

- Element: `<lily-carousel>`

## Usage

From the Storybook story, `components/carousel.stories.ts`.

```html
<lily-carousel label="Featured products"><div>Slide 1 of 3</div></lily-carousel>
```

## Attributes

- `label` — REQUIRED. Accessible name for the carousel region, via aria-label.

## References

- `components/carousel/index.md` (canonical contract)
- WAI-ARIA Carousel Pattern: https://www.w3.org/WAI/ARIA/apg/patterns/carousel/
