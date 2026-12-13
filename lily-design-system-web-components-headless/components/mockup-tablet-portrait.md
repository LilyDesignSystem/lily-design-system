# MockupTabletPortrait

A decorative `<div>` that looks like a tablet computer in portrait mode, framing consumer-supplied content. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). All visual chrome is the consumer's CSS — this component contributes only the class hook and an optional accessible name.

- Element: `<lily-mockup-tablet-portrait>`

## Usage

From the Storybook story, `components/mockup-tablet-portrait.stories.ts`.

```html
<lily-mockup-tablet-portrait label="Preview of the article"
  ><p>Article preview</p></lily-mockup-tablet-portrait
>
```

## Attributes

- `label` — optional. Accessible name describing the mockup content, via aria-label.

## References

- `components/mockup-tablet-portrait/index.md` (canonical contract)
