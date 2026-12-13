# MockupPhonePortrait

A decorative `<div>` that looks like a mobile phone, framing consumer-supplied content. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). All visual chrome is the consumer's CSS — this component contributes only the class hook and an optional accessible name.

- Element: `<lily-mockup-phone-portrait>`

## Usage

From the Storybook story, `components/mockup-phone-portrait.stories.ts`.

```html
<lily-mockup-phone-portrait label="Preview of the home screen"
  ><p>Home screen preview</p></lily-mockup-phone-portrait
>
```

## Attributes

- `label` — optional. Accessible name describing the mockup content, via aria-label.

## References

- `components/mockup-phone-portrait/index.md` (canonical contract)
