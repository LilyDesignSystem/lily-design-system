# DocumentList

A list of DocumentListItem components — downloadable or related documents such as PDFs, attachments, or references.

Deviation from the canonical AGENTS.md "HTML tag" metadata field (which says `<ol>`): every real implementation (Svelte, React) renders a `<ul>`. Followed the real cross-catalog implementation.

- Element: `<lily-document-list>`

## Usage

From the Storybook story, `components/document-list.stories.ts`.

```html
<lily-document-list label="Attachments"
  ><li>Report.pdf</li>
  <li>Contract.pdf</li></lily-document-list
>
```

## Attributes

- `label` — optional. Accessible name, via aria-label.
- `...rest` — spread onto the `<ul>`.

## References

- `components/document-list/index.md` (canonical contract)
- MDN ul element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ul
