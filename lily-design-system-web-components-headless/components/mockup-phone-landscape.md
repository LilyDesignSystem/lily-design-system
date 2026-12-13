# MockupPhoneLandscape

A decorative `<div role="img">` that looks like a mobile phone in landscape orientation, framing consumer-supplied content. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Unlike its sibling mockups, this one carries role="img" so assistive technology treats the whole frame plus its content as a single described image — matching the canonical contract's REQUIRED label.

- Element: `<lily-mockup-phone-landscape>`

## Usage

From the Storybook story, `components/mockup-phone-landscape.stories.ts`.

```html
<lily-mockup-phone-landscape label="Preview of the video player"
  ><p>Video player</p></lily-mockup-phone-landscape
>
```

## Attributes

- `label` — REQUIRED. Accessible name describing the mockup content, via aria-label.

## References

- `components/mockup-phone-landscape/index.md` (canonical contract)
- WAI-ARIA img Role: https://www.w3.org/TR/wai-aria-1.2/#img
