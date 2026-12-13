# GrailLayoutLeftAside

A headless landmark for the left aside region of a GrailLayout composition (see AGENTS/components.md "Grail layout pattern"). Renders a native `<aside>`; no aria-label prop exists in the canonical contract (confirmed against every other framework's port — none of them declares one), so consumers wanting to distinguish multiple asides pass aria-label through as an ordinary rest attribute.

- Element: `<lily-grail-layout-left-aside>`

## Usage

From the Storybook story, `components/grail-layout-left-aside.stories.ts`.

```html
<lily-grail-layout-left-aside><nav>Filters</nav></lily-grail-layout-left-aside>
```

## Attributes

- `...rest` — spread onto the `<aside>`, including aria-label if the consumer supplies one.

## References

- `components/grail-layout-left-aside/index.md` (canonical contract)
