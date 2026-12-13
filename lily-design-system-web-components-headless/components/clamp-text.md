# ClampText

A text container that truncates content to a maximum number of lines. A plain `<div>` — the custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Exposes `--clamp-text-lines` as an inline CSS custom property (headless.md's own carve-out: "CSS custom properties applied as variables" is an explicitly sanctioned inline-style use, unlike a literal visual property) and `data-lines` for consumer CSS hooks; all visual line-clamping stays in the consumer stylesheet. The full content stays in the DOM so screen readers can access it.

- Element: `<lily-clamp-text>`

## Usage

From the Storybook story, `components/clamp-text.stories.ts`.

```html
<lily-clamp-text lines="2"
  >This is a long paragraph of text used to demonstrate line clamping across several lines of
  wrapped content.</lily-clamp-text
>
```

## Attributes

- `lines` — number, default 2. Maximum visible lines.
- `label` — optional. Accessible name via aria-label.

## References

- `components/clamp-text/index.md` (canonical contract)
- MDN line-clamp: https://developer.mozilla.org/en-US/docs/Web/CSS/line-clamp
