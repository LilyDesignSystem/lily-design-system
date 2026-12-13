# MockupLaptop

A decorative `<div>` that looks like a laptop computer, framing consumer-supplied content. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). All visual chrome is the consumer's CSS — this component contributes only the class hook and an optional accessible name.

- Element: `<lily-mockup-laptop>`

## Usage

From the Storybook story, `components/mockup-laptop.stories.ts`.

```html
<lily-mockup-laptop label="Preview of the dashboard"><p>Dashboard preview</p></lily-mockup-laptop>
```

## Attributes

- `label` — optional. Accessible name describing the mockup content, via aria-label.

## References

- `components/mockup-laptop/index.md` (canonical contract)
