# ScrollArea

A focusable `<div role="region">` providing keyboard accessibility for overflowing content. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). No internal scroll logic — relies entirely on native browser scroll behaviour once the consumer applies CSS `overflow` and dimension properties.

- Element: `<lily-scroll-area>`

## Usage

From the Storybook story, `components/scroll-area.stories.ts`.

```html
<lily-scroll-area label="Scrollable content"
  ><p>Long content...</p>
  <p>Long content...</p>
  <p>Long content...</p>
  <p>Long content...</p>
  <p>Long content...</p>
  <p>Long content...</p>
  <p>Long content...</p>
  <p>Long content...</p>
  <p>Long content...</p>
  <p>Long content...</p></lily-scroll-area
>
```

## Attributes

- `label` — REQUIRED. Accessible name describing the scrollable content, via aria-label.

## Keyboard

Tab focuses the container; Arrow Up/Down/Left/Right, Page Up/Down, and Home/End all scroll via native browser behaviour once focused — no JS required.

## References

- `components/scroll-area/index.md` (canonical contract)
- WAI-ARIA Region Role: https://www.w3.org/TR/wai-aria-1.2/#region
