# HorizontalScroller

A horizontally scrollable content container with keyboard scrolling. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName).

- Element: `<lily-horizontal-scroller>`

## Usage

From the Storybook story, `components/horizontal-scroller.stories.ts`.

```html
<lily-horizontal-scroller label="Photo gallery"
  ><img
    src="https://placehold.co/200x150"
    alt="Photo 1" /><img
    src="https://placehold.co/200x150"
    alt="Photo 2" /><img
    src="https://placehold.co/200x150"
    alt="Photo 3"
/></lily-horizontal-scroller>
```

## Attributes

- `label` — REQUIRED. Accessible name for the scrollable region, via aria-label.

## Keyboard

ArrowLeft / ArrowRight scroll the container horizontally when it (or a descendant) has focus; Home and End go to the start and the end, which is the left edge in right-to-left.

## References

- `components/horizontal-scroller/index.md` (canonical contract)
- WAI-ARIA carousel pattern: https://www.w3.org/WAI/ARIA/apg/patterns/carousel/

## Keyboard use inside the region

The region handles Left, Right, Home and End when the region itself has focus. A text input inside it keeps those keys for editing. The region also leaves canceled events, composition and browser shortcuts alone.
