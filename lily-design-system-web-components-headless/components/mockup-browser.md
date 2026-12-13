# MockupBrowser

A decorative `<div>` that looks like a web browser chrome, framing consumer-supplied content. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). All visual chrome (address bar, tabs, traffic lights) is the consumer's CSS — this component contributes only the class hook and an optional accessible name.

- Element: `<lily-mockup-browser>`

## Usage

From the Storybook story, `components/mockup-browser.stories.ts`.

```html
<lily-mockup-browser label="Preview of the homepage"
  ><p>Preview of the homepage</p></lily-mockup-browser
>
```

## Attributes

- `label` — optional. Accessible name describing the mockup content, via aria-label.

## References

- `components/mockup-browser/index.md` (canonical contract)
