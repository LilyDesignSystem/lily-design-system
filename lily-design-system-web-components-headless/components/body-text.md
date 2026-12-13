# BodyText

A rendered text block within a content-width container. A plain `<div>` — the custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Intended to be used inside ContentBlock for width constraint. Inspired by Reuters Graphics' BodyText component.

No attributes beyond the shared class hook — the host's own children (paragraphs, lists, etc.) stay exactly where they are.

- Element: `<lily-body-text>`

## Usage

From the Storybook story, `components/body-text.stories.ts`.

```html
<lily-body-text><p>The quick brown fox jumps over the lazy dog.</p></lily-body-text>
```

## References

- `components/body-text/index.md` (canonical contract)
