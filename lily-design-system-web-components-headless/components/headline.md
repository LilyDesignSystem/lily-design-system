# Headline

A page headline: a `<div>` containing a heading element at a configurable level (h1-h6), an optional subtitle, and an optional byline area. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). Since this catalog uses light DOM (no shadow root), "subtitle" and "byline" are light-DOM children marked `slot="subtitle"` / `slot="byline"` — the same technique feature-photo.ts uses for its caption/credit slots. Every other child (default content) moves into the generated heading element.

- Element: `<lily-headline>`

## Usage

From the Storybook story, `components/headline.stories.ts`.

```html
<lily-headline level="1"
  >Breaking: Major Policy Announcement<span slot="subtitle">Government reveals new plan</span
  ><span slot="byline">By Jane Smith</span></lily-headline
>
```

## Attributes

- `level` — "1"-"6", default "1". Heading level.

## Usage notes

- `<lily-headline level="2">` Economic Analysis `<span slot="subtitle">`Q1 results show steady growth`</span>` `<span slot="byline">`By Jane Smith`</span>`
- `</lily-headline>`

## References

- `components/headline/index.md` (canonical contract)
