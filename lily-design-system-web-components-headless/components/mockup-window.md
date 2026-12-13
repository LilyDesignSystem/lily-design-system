# MockupWindow

A decorative `<div>` that looks like a desktop window, framing consumer-supplied content. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). All visual chrome is the consumer's CSS — this component contributes only the class hook and an optional accessible name.

- Element: `<lily-mockup-window>`

## Usage

From the Storybook story, `components/mockup-window.stories.ts`.

```html
<lily-mockup-window label="Preview of the settings window"><p>Settings</p></lily-mockup-window>
```

## Attributes

- `label` — optional. Accessible name describing the mockup content, via aria-label.

## References

- `components/mockup-window/index.md` (canonical contract)
