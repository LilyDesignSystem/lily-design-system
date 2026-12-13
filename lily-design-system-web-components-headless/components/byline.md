# Byline

An author attribution with publish and update timestamps. A plain `<div>` — the custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Inspired by Reuters Graphics' Byline component.

Deviation: the canonical contract describes three separate slots (author names/links, a publish timestamp, an update timestamp), but this catalog is light-DOM-only with no named-slot mechanism, and css-style-sheet-template.css defines no `byline-authors` / `byline-published` sub-class hooks. The consumer's single children slot therefore carries all three — author markup and any `<time datetime="…">` elements together — exactly as authored, with no forced sub-structure.

- Element: `<lily-byline>`

## Usage

From the Storybook story, `components/byline.stories.ts`.

```html
<lily-byline label="Article byline"
  >By
  <a
    rel="author"
    href="/authors/jane-doe"
    >Jane Doe</a
  >
  <time datetime="2026-09-06">6 September 2026</time></lily-byline
>
```

## Attributes

- `label` — optional. Accessible name via aria-label.

## References

- `components/byline/index.md` (canonical contract)
