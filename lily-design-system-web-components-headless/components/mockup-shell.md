# MockupShell

A decorative `<div>` that looks like a terminal shell, framing consumer-supplied content. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). All visual chrome is the consumer's CSS — this component contributes only the class hook and an optional accessible name.

- Element: `<lily-mockup-shell>`

## Usage

From the Storybook story, `components/mockup-shell.stories.ts`.

```html
<lily-mockup-shell label="Preview of the terminal session"><p>$ npm install</p></lily-mockup-shell>
```

## Attributes

- `label` — optional. Accessible name describing the mockup content, via aria-label.

## References

- `components/mockup-shell/index.md` (canonical contract)
