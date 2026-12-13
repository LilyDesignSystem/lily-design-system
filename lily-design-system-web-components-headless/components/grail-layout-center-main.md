# GrailLayoutCenterMain

The center region of the GrailLayout composition pattern (GrailLayout > TopHeader, LeftAside, CenterMain, RightAside, BottomFooter). A native `<main>` landmark holding the page's primary content.

Deviation from the canonical AGENTS.md's own "Key Behaviors" field (which says "renders a `<div>`"), which contradicts that same file's "HTML tag: `<main>`" metadata field: every real cross-catalog implementation (svelte, html) renders a `<main>`. Followed "HTML tag" per headless.md's own rule that it is the single source of truth, confirmed by the unanimous real implementations.

- Element: `<lily-grail-layout-center-main>`

## Usage

From the Storybook story, `components/grail-layout-center-main.stories.ts`.

```html
<lily-grail-layout-center-main
  ><h1>Primary content</h1>
  <p>The main content region of the page.</p></lily-grail-layout-center-main
>
```

## Attributes

- `...rest` — spread onto the `<main>`.

## References

- `components/grail-layout-center-main/index.md` (canonical contract)
