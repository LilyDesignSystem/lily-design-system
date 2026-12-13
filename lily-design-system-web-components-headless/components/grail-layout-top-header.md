# GrailLayoutTopHeader

A headless landmark for the top, full-width header region of a GrailLayout composition (see AGENTS/components.md "Grail layout pattern"). Renders a native `<header>`; no aria-label prop exists in the canonical contract (confirmed against every other framework's port — none of them declares one).

- Element: `<lily-grail-layout-top-header>`

## Usage

From the Storybook story, `components/grail-layout-top-header.stories.ts`.

```html
<lily-grail-layout-top-header><nav>Site navigation</nav></lily-grail-layout-top-header>
```

## Attributes

- `...rest` — spread onto the `<header>`, including aria-label if the consumer supplies one.

## References

- `components/grail-layout-top-header/index.md` (canonical contract)
