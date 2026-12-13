# SectionList

A list of SectionListItem components, enumerating a section's pages, used inside SectionNav.

Deviation from the canonical AGENTS.md "HTML tag" metadata field (which says `<ol>`): every real implementation (Svelte, React, html-headless) renders a `<ul>`. Followed the real cross-catalog implementation. The canonical AGENTS.md prop table also omits a `label` prop, but every implementation accepts one — included it to match the real contract.

- Element: `<lily-section-list>`

## Usage

From the Storybook story, `components/section-list.stories.ts`.

```html
<lily-section-list label="Chapters"
  ><li><a href="/intro">Introduction</a></li>
  <li><a href="/usage">Usage</a></li></lily-section-list
>
```

## Attributes

- `label` — optional. Accessible name, via aria-label.
- `...rest` — spread onto the `<ul>`.

## References

- `components/section-list/index.md` (canonical contract)
- MDN ul element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul
