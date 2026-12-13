# MockupWatch

A decorative `<div>` that looks like a smart watch, framing consumer-supplied content. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). All visual chrome is the consumer's CSS — this component contributes only the class hook and an optional accessible name.

- Element: `<lily-mockup-watch>`

## Usage

From the Storybook story, `components/mockup-watch.stories.ts`.

```html
<lily-mockup-watch label="Preview of the watch face"><p>12:45</p></lily-mockup-watch>
```

## Attributes

- `label` — optional. Accessible name describing the mockup content, via aria-label.

## References

- `components/mockup-watch/index.md` (canonical contract)
