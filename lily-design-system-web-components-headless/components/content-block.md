# ContentBlock

A content-width-constraint container with a named column width, inspired by the Reuters Graphics Block component. The custom element stands in for the wrapper div directly (see lib/dom-utils.applySelfClassName). No ARIA — purely presentational; the actual width constraint is the consumer's CSS, keyed off `data-width`.

- Element: `<lily-content-block>`

## Usage

From the Storybook story, `components/content-block.stories.ts`.

```html
<lily-content-block width="normal"
  ><p>Content constrained to a named column width.</p></lily-content-block
>
```

## Attributes

- `width` — "narrower" | "narrow" | "normal" | "wide" | "wider" | "wider" | "widest" | "fluid", default "normal". Exposed as data-width.

## References

- `components/content-block/index.md` (canonical contract)
