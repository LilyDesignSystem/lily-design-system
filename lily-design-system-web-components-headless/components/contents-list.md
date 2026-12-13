# ContentsList

A table-of-contents ordered list containing ContentsListItem components, designed to live inside a ContentsNav landmark (the nav supplies the accessible name — this component has no `label` prop of its own).

Deviation from the canonical AGENTS.md "Key Behaviors" prose (which describes this component itself rendering a `<nav aria-label>`): every actual implementation (Svelte, React, html-headless) renders a bare `<ol>` with no label prop and no nav wrapper — that landmark role belongs to the sibling ContentsNav component. Followed the real cross-catalog implementation.

- Element: `<lily-contents-list>`

## Usage

From the Storybook story, `components/contents-list.stories.ts`.

```html
<lily-contents-list
  ><li><a href="#introduction">Introduction</a></li>
  <li><a href="#usage">Usage</a></li></lily-contents-list
>
```

## Attributes

- `...rest` — spread onto the `<ol>`.

## References

- `components/contents-list/index.md` (canonical contract)
- MDN ol element: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/ol
