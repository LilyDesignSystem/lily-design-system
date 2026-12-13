# ScreenReaderSpan

A visually hidden span of text intended for screen readers, providing more descriptive labels. NOTE: the canonical svelte-headless source renders a `<div>` — a real outlier against its own AGENTS.md metadata, index.md, html-headless scaffold, and every other framework port (react/vue/angular all render a real `<span>`). Followed here as the majority, doc-matching contract: a `<span>`.

- Element: `<lily-screen-reader-span>`

## Usage

From the Storybook story, `components/screen-reader-span.stories.ts`.

```html
<lily-screen-reader-span>Opens in a new tab</lily-screen-reader-span>
```

## Attributes

- `label` — optional. Accessible label, via aria-label.
- `...rest` — spread onto the `<span>`.

## References

- `components/screen-reader-span/index.md` (canonical contract)
- WebAIM: https://webaim.org/techniques/css/invisiblecontent/
