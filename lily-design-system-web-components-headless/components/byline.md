# Byline

An author attribution with publish and update timestamps. A plain `<div>` — the custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Inspired by Reuters Graphics' Byline component.

Mark the publish and update times with `slot="published"` and `slot="updated"`. When first shown, they go into `.byline-published` and `.byline-updated`, and the rest, the authors, into `.byline-authors`, as in the other catalogs.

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
  <time
    slot="published"
    datetime="2026-09-06"
    >6 September 2026</time
  ></lily-byline
>
```

## Attributes

- `label` — optional. Accessible name via aria-label.

## References

- `components/byline/index.md` (canonical contract)
