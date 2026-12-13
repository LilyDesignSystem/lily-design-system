# ArticleLayout

A top-level `<article>` wrapper. The canonical AGENTS.md documents CSS custom properties for content column widths as a "Key Behavior", but no real cross-catalog implementation (svelte, html) actually sets them — this catalog's own headless.md forbids inline styles beyond the two documented structural exceptions (FloatButton, ThemeProvider), so this component follows the real, unanimous cross-catalog contract: a plain labelled `<article>` with no inline style.

- Element: `<lily-article-layout>`

## Usage

From the Storybook story, `components/article-layout.stories.ts`.

```html
<lily-article-layout label="Feature story"
  ><h2>Feature story</h2>
  <p>Article content goes here.</p></lily-article-layout
>
```

## Attributes

- `label` — optional. Accessible name, via aria-label.
- `...rest` — spread onto the `<article>`.

## References

- `components/article-layout/index.md` (canonical contract)
